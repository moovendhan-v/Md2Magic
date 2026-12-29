import crypto from "node:crypto";
import type { Config, Product } from "./config.js";

/** Signed-in user and GitHub token. Stays on the server: see sessions.service.ts. */
export interface Session {
  token: string;
  /** The number of the person at GitHub. Sessions from before it was kept have none. */
  id?: number;
  login: string;
  name: string;
  avatar: string;
  scope: string;
  since: number;
  /** Expiry, in ms. Checked here and by md2docs. */
  until: number;
  /** Only with tokens that GitHub lets expire: when, in ms, and what renews them. */
  expires?: number;
  refresh?: string;
}

export const SESSION_COOKIE = "md2magic_session";
export const STATE_COOKIE = "md2magic_oauth_state";
export const SESSION_SECONDS = 60 * 60 * 24 * 14;

const keyOf = (secret: string) => crypto.createHash("sha256").update(secret).digest();

function encryptBytes(data: Uint8Array, secret: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", keyOf(secret), iv);
  const body = Buffer.concat([c.update(data), c.final()]);
  return { iv, body, tag: c.getAuthTag() };
}

const encrypt = (data: unknown, secret: string) => encryptBytes(Buffer.from(JSON.stringify(data), "utf8"), secret);

/** Bytes as `seal` does it, without making them longer: iv + tag + body. */
export function sealBytes(data: Uint8Array, secret: string): Uint8Array {
  const { iv, tag, body } = encryptBytes(data, secret);
  return new Uint8Array(Buffer.concat([iv, tag, body]));
}
function decrypt(raw: Buffer, secret: string) {
  const d = crypto.createDecipheriv("aes-256-gcm", keyOf(secret), raw.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]);
}
export function openBytes(sealed: Uint8Array, secret: string): Uint8Array | null {
  try {
    return new Uint8Array(decrypt(Buffer.from(sealed), secret));
  } catch {
    return null;
  }
}

/** The format of md2slides and md2arch: base64url(iv + tag + body). Also used for the session store. */
export function seal(data: unknown, secret: string) {
  const { iv, tag, body } = encrypt(data, secret);
  return Buffer.concat([iv, tag, body]).toString("base64url");
}

/** The format of md2docs (WebCrypto): base64(iv).base64(body + tag). */
export function sealWebCrypto(data: unknown, secret: string) {
  const { iv, tag, body } = encrypt(data, secret);
  return `${iv.toString("base64")}.${Buffer.concat([body, tag]).toString("base64")}`;
}

export function unseal(value: string | undefined, secret: string): Session | null {
  const s = openSealed<Session>(value, secret);
  return s?.token && s.until > Date.now() ? s : null;
}

/** What `seal` made of something, or null when it isn't from here. */
export function openSealed<T>(value: string | undefined, secret: string): T | null {
  if (!value || !secret) return null;
  try {
    return JSON.parse(decrypt(Buffer.from(value, "base64url"), secret).toString("utf8")) as T;
  } catch {
    return null;
  }
}

const parse = (header: string | null | undefined) => (header || "").split(/;\s*/).filter(Boolean);

export const readCookie = (header: string | null | undefined, name: string) =>
  parse(header).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

/**
 * The Cookie header a product gets: the central session in the form its own code reads.
 * Session cookies the browser sent for the product itself (from before the hub) are dropped,
 * so they can't hide the central login or outlive a central sign-out.
 */
export function cookiesFor(product: Product, header: string | null | undefined, session: Session | null, config: Config) {
  const own = [SESSION_COOKIE, STATE_COOKIE, ...config.products.map((p) => p.cookie.name)];
  const rest = parse(header).filter((c) => !own.includes(c.split("=", 1)[0]));
  if (session) {
    // The hub does the renewing, so products never get what it takes.
    const { refresh: _refresh, expires: _expires, ...handed } = session;
    const write = product.cookie.format === "node" ? seal : sealWebCrypto;
    rest.push(`${product.cookie.name}=${write(handed, config.sessionSecret)}`);
  }
  return rest.join("; ");
}

export function sessionCookie(config: Config, value: string, maxAge = SESSION_SECONDS) {
  return `${SESSION_COOKIE}=${value}; Domain=${config.cookieDomain}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${config.secure ? "; Secure" : ""}`;
}

export const clearedSession = (config: Config) => sessionCookie(config, "", 0);

/** The repository that all apps work in: only its name, which their pages read (apps/web/src/lib/chosen.ts). It goes with the login. */
const clearedRepo = (config: Config) => `md2magic_repo=; Domain=${config.host.replace(/:\d+$/, "")}; Path=/; SameSite=Lax; Max-Age=0${config.secure ? "; Secure" : ""}`;
export const cleared = (config: Config) => [clearedSession(config), clearedRepo(config)];

/** Only the hub needs this one, so it stays on the hub's own host. */
export function stateCookie(config: Config, value: string, maxAge = 600) {
  return `${STATE_COOKIE}=${value}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${config.secure ? "; Secure" : ""}`;
}
