import { DurableObject } from "cloudflare:workers";
import { Config } from "./config.js";
import type { Env } from "./env.js";
import { GitHubService, type Grant } from "./github.service.js";
import { type Session, seal, unseal } from "./session.js";

/** A token is renewed when it has less than this left. */
const RENEW_MS = 5 * 60_000;

/**
 * One signed-in browser. There is exactly one of these per session in the world, so a refresh token,
 * which works once, is never used twice. What it stores is encrypted with SESSION_SECRET.
 */
export class UserSession extends DurableObject<Env> {
  private readonly github: GitHubService;
  private readonly secret: string;
  private renewing?: Promise<Session | null>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const config = new Config(env);
    this.github = new GitHubService(config);
    this.secret = `store:${config.sessionSecret}`;
  }

  async start(session: Session) {
    await this.save(session);
    await this.ctx.storage.setAlarm(session.until);
  }

  /** The session, with a token that is still good. */
  async read(): Promise<Session | null> {
    const session = await this.load();
    if (!session?.refresh || !session.expires || session.expires - Date.now() > RENEW_MS) return session;
    this.renewing ??= this.renew(session).finally(() => (this.renewing = undefined));
    return this.renewing;
  }

  /** Ends the session here, and makes GitHub forget its token. */
  async end() {
    await this.renewing?.catch(() => null);
    const session = await this.load();
    await this.forget();
    if (session) await this.github.revoke(session.token).catch((err) => console.warn(`Token not revoked: ${err.message}`));
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }

  private async renew(session: Session) {
    let grant: Grant | null;
    try {
      grant = await this.github.refresh(session.refresh!);
    } catch (err) {
      // GitHub can't be reached: keep the session, a later request tries again.
      console.warn(`Token not renewed: ${err instanceof Error ? err.message : err}`);
      return session;
    }
    if (!grant) {
      await this.forget();
      return null;
    }
    const next = { ...session, ...grant };
    await this.save(next);
    return next;
  }

  private async load() {
    const sealed = await this.ctx.storage.get<string>("session");
    return sealed ? unseal(sealed, this.secret) : null;
  }

  private save(session: Session) {
    return this.ctx.storage.put("session", seal(session, this.secret));
  }

  private async forget() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
