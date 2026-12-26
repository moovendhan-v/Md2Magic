import crypto from "node:crypto";
import type { Grant } from "./github.service.js";
import type { UserSession } from "./user-session.js";
import { SESSION_COOKIE, SESSION_SECONDS, type Session, readCookie } from "./session.js";

/**
 * Sessions live on the server, each in its own Durable Object. The browser only holds a random id, so there
 * is no token in it to steal, and ending the session here ends it at once. Objects are named by a hash of the id.
 */
export class SessionsService {
  constructor(private readonly objects: DurableObjectNamespace<UserSession>) {}

  /** Stores a new session and returns its id, for the cookie. */
  async create(grant: Grant, user: Pick<Session, "id" | "login" | "name" | "avatar">) {
    const now = Date.now();
    const id = crypto.randomBytes(32).toString("base64url");
    await this.object(id).start({ ...grant, ...user, since: now, until: now + SESSION_SECONDS * 1000 });
    return id;
  }

  async find(cookieHeader: string | null | undefined): Promise<Session | null> {
    const id = idIn(cookieHeader);
    return id ? await this.object(id).read() : null;
  }

  async end(cookieHeader: string | null | undefined) {
    const id = idIn(cookieHeader);
    if (id) await this.object(id).end();
  }

  private object(id: string) {
    return this.objects.getByName(crypto.createHash("sha256").update(id).digest("hex"));
  }
}

/** Anything that can't be an id of ours never reaches a Durable Object. */
function idIn(cookieHeader: string | null | undefined) {
  const id = readCookie(cookieHeader, SESSION_COOKIE);
  return id && /^[\w-]{43}$/.test(id) ? id : null;
}
