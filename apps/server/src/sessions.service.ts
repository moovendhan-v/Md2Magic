import crypto from "node:crypto";
import { closeSync, mkdirSync, openSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Injectable, Logger, type OnApplicationShutdown } from "@nestjs/common";
import { Config } from "./config.js";
import { GitHubService, type Grant } from "./github.service.js";
import { SESSION_COOKIE, SESSION_SECONDS, type Session, readCookie, seal, unseal } from "./session.js";

/** A token is renewed when it has less than this left. */
const RENEW_MS = 5 * 60_000;

/**
 * Sessions live here, on the server. The browser only holds a random id, so there is no token in it to steal,
 * and deleting the row ends the session at once. The file holds hashes of the ids and encrypted sessions:
 * without SESSION_SECRET a copy of it is of no use.
 */
@Injectable()
export class SessionsService implements OnApplicationShutdown {
  private readonly log = new Logger("Sessions");
  private readonly db: DatabaseSync;
  private readonly secret: string;
  private readonly renewing = new Map<string, Promise<Session | null>>();
  private readonly timer: NodeJS.Timeout;

  constructor(
    config: Config,
    private readonly github: GitHubService,
  ) {
    this.secret = `store:${config.sessionSecret}`;
    mkdirSync(config.dataDir, { recursive: true, mode: 0o700 });
    const file = path.join(config.dataDir, "sessions.db");
    // SQLite would create it readable for everyone on the machine.
    closeSync(openSync(file, "a", 0o600));
    this.db = new DatabaseSync(file);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA secure_delete = ON; CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, data TEXT NOT NULL, until INTEGER NOT NULL) STRICT");
    const sweep = () => this.db.prepare("DELETE FROM sessions WHERE until <= ?").run(Date.now());
    sweep();
    this.timer = setInterval(sweep, 60 * 60_000).unref();
  }

  /** Stores a new session and returns its id, for the cookie. */
  create(grant: Grant, user: Pick<Session, "login" | "name" | "avatar">) {
    const now = Date.now();
    const id = crypto.randomBytes(32).toString("base64url");
    this.save(hash(id), { ...grant, ...user, since: now, until: now + SESSION_SECONDS * 1000 });
    return id;
  }

  /** The session a request belongs to, with a token that is still good. */
  async find(cookieHeader: string | undefined): Promise<Session | null> {
    const id = readCookie(cookieHeader, SESSION_COOKIE);
    if (!id) return null;
    const key = hash(id);
    const session = this.load(key);
    if (!session?.refresh || !session.expires || session.expires - Date.now() > RENEW_MS) return session;
    // A refresh token works once, so requests at the same time share one renewal.
    let renewal = this.renewing.get(key);
    if (!renewal) {
      renewal = this.renew(key, session).finally(() => this.renewing.delete(key));
      this.renewing.set(key, renewal);
    }
    return renewal;
  }

  /** Ends the session here, and makes GitHub forget its token. */
  async end(cookieHeader: string | undefined) {
    const id = readCookie(cookieHeader, SESSION_COOKIE);
    if (!id) return;
    const key = hash(id);
    await this.renewing.get(key)?.catch(() => null);
    const session = this.load(key);
    this.remove(key);
    if (session) await this.github.revoke(session.token).catch((err) => this.log.warn(`Token not revoked: ${err.message}`));
  }

  onApplicationShutdown() {
    clearInterval(this.timer);
    this.db.close();
  }

  private async renew(key: string, session: Session) {
    let grant: Grant | null;
    try {
      grant = await this.github.refresh(session.refresh!);
    } catch (err) {
      // GitHub can't be reached: keep the session, a later request tries again.
      this.log.warn(`Token not renewed: ${err instanceof Error ? err.message : err}`);
      return session;
    }
    if (!grant) {
      this.remove(key);
      return null;
    }
    const next = { ...session, ...grant };
    this.save(key, next);
    return next;
  }

  private load(key: string) {
    const row = this.db.prepare("SELECT data FROM sessions WHERE id = ?").get(key) as { data: string } | undefined;
    return row ? unseal(row.data, this.secret) : null;
  }

  private save(key: string, session: Session) {
    this.db.prepare("INSERT OR REPLACE INTO sessions (id, data, until) VALUES (?, ?, ?)").run(key, seal(session, this.secret), session.until);
  }

  private remove(key: string) {
    this.db.prepare("DELETE FROM sessions WHERE id = ?").run(key);
  }
}

const hash = (id: string) => crypto.createHash("sha256").update(id).digest("hex");
