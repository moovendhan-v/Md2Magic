import crypto from "node:crypto";
import { DurableObject } from "cloudflare:workers";
import { Config } from "./config.js";
import type { Env } from "./env.js";
import type { ProductId } from "./config.js";
import { openBytes, openSealed, seal, sealBytes } from "./session.js";

/** What a link shows: a copy of the file, from when it was shared or last updated. */
export interface SharedText {
  title: string;
  file: string;
  app: ProductId;
  text: string;
  updated: number;
  /** Of a page that an AI tool made, without a login: when it ends. */
  until?: number;
}
interface Shared extends SharedText {
  /** The object's own name, which its tickets are made for. */
  id: string;
  expires: number | null;
  password: { salt: string; hash: string } | null;
}
export interface ShareInfo {
  id: string;
  repo: string;
  file: string;
  title: string;
  password: boolean;
  updated: number;
  expires: number | null;
}
export type Opened = { file: SharedText; ticket?: string } | { refused: "gone" | "locked" | "wrong" | "wait" };

/** Wrong passwords: this many from one address, and from all together, in this time. */
const TRIES = { each: 10, all: 100, ms: 15 * 60_000 };

/** What one value of the storage can hold, with room for the encryption. */
const PIECE = 1_500_000;

const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const hashOf = (password: string, salt: string) => crypto.scryptSync(password.normalize("NFKC"), salt, 32, { N: 16384, r: 8, p: 1 }).toString("base64url");

/** One shared file. Everything it stores is encrypted with SESSION_SECRET, and of a password only a slow hash is kept. */
export class SharedFile extends DurableObject<Env> {
  private readonly secret: string;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.secret = `share:${new Config(env).sessionSecret}`;
  }

  /** Without `password`, the one it has stays; null takes it away. False: there is nothing here whose password could stay. */
  async write(id: string, file: SharedText, expires: number | null, password?: string | null, voice?: Uint8Array | null) {
    const old = await this.load();
    if (!old && password === undefined) return false;
    const salt = crypto.randomBytes(16).toString("base64url");
    const kept = password === undefined ? (old?.password ?? null) : password === null ? null : { salt, hash: hashOf(password, salt) };
    await this.ctx.storage.put("shared", seal({ ...file, id, expires, password: kept } satisfies Shared, this.secret));
    await this.ctx.storage.delete([...(await this.ctx.storage.list({ prefix: "voice:" })).keys()]);
    for (let i = 0; voice && i * PIECE < voice.length; i++) await this.ctx.storage.put(`voice:${String(i).padStart(3, "0")}`, sealBytes(voice.subarray(i * PIECE, (i + 1) * PIECE), this.secret));
    if (password !== undefined) await this.ctx.storage.delete("tries");
    if (expires) await this.ctx.storage.setAlarm(expires);
    else await this.ctx.storage.deleteAlarm();
    return true;
  }

  /** `from` tells people apart who try passwords. `ticket` is what the last right password gave. */
  async open(password: string | undefined, ticket: string | undefined, from: string): Promise<Opened> {
    const shared = await this.load();
    if (!shared) return { refused: "gone" };
    const { id: _id, expires: _expires, password: lock, ...file } = shared;
    if (!lock) return { file };
    const good = this.ticketFor(shared, lock.salt);
    if (ticket && same(ticket, good)) return { file };
    if (password === undefined) return { refused: "locked" };
    // Counted before it is checked, so that many at once don't get more tries.
    if (!(await this.mayTry(from))) return { refused: "wait" };
    if (!same(hashOf(password, lock.salt), lock.hash)) return { refused: "wrong" };
    await this.giveBack(from);
    return { file, ticket: good };
  }

  /** The voice saved with the file, for who may open it. Null when there is none. */
  async voice(ticket: string | undefined): Promise<Uint8Array | null> {
    const shared = await this.load();
    if (!shared || (shared.password && !(ticket && same(ticket, this.ticketFor(shared, shared.password.salt))))) return null;
    const pieces = [...(await this.ctx.storage.list<Uint8Array>({ prefix: "voice:" })).values()].map((p) => openBytes(p, this.secret));
    return pieces.length && pieces.every((p) => p !== null) ? new Uint8Array(Buffer.concat(pieces)) : null;
  }

  async end() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }

  /** Changes with the password, as the salt does. */
  private ticketFor(shared: Shared, salt: string) {
    return crypto.createHmac("sha256", this.secret).update(`${shared.id}:${salt}`).digest("base64url");
  }

  private async tries() {
    const t = await this.ctx.storage.get<{ since: number; all: number; by: Record<string, number> }>("tries");
    return t && Date.now() - t.since < TRIES.ms ? t : { since: Date.now(), all: 0, by: {} };
  }

  private async mayTry(from: string) {
    const t = await this.tries();
    if (t.all >= TRIES.all || (t.by[from] ?? 0) >= TRIES.each) return false;
    t.all++;
    t.by[from] = (t.by[from] ?? 0) + 1;
    await this.ctx.storage.put("tries", t);
    return true;
  }

  /** A right password is no wrong try. */
  private async giveBack(from: string) {
    const t = await this.tries();
    if (!t.by[from]) return;
    t.all--;
    t.by[from]--;
    await this.ctx.storage.put("tries", t);
  }

  private async load() {
    const sealed = await this.ctx.storage.get<string>("shared");
    const shared = sealed ? openSealed<Shared>(sealed, this.secret) : null;
    return shared && (!shared.expires || shared.expires > Date.now()) ? shared : null;
  }
}

/** The links of one person, so that they can find and end them. */
export class ShareList extends DurableObject<Env> {
  async all(): Promise<ShareInfo[]> {
    const all = [...(await this.ctx.storage.list<ShareInfo>()).values()];
    const over = all.filter((s) => s.expires && s.expires <= Date.now());
    for (const s of over) await this.ctx.storage.delete(s.id);
    return all.filter((s) => !over.includes(s)).sort((a, b) => b.updated - a.updated);
  }

  async put(info: ShareInfo) {
    await this.ctx.storage.put(info.id, info);
  }

  /** Whether it was there, which only its owner's list says. */
  async remove(id: string) {
    return this.ctx.storage.delete(id);
  }
}
