import type { UserSession } from "./user-session.js";

/** Bindings, variables and secrets of the Worker (wrangler.jsonc). */
export interface Env {
  ASSETS: Fetcher;
  SESSIONS: DurableObjectNamespace<UserSession>;
  // The products' own Workers.
  DOCS: Fetcher;
  SLIDES: Fetcher;
  ARCH: Fetcher;
  PUBLIC_URL?: string;
  DOCS_URL?: string;
  SLIDES_URL?: string;
  ARCH_URL?: string;
  COOKIE_DOMAIN?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
}
