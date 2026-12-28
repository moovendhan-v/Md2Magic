import type { ShareList, SharedFile } from "./shared-file.js";
import type { UserSession } from "./user-session.js";

/** Bindings, variables and secrets of the Worker (wrangler.jsonc). */
export interface Env {
  ASSETS: Fetcher;
  SESSIONS: DurableObjectNamespace<UserSession>;
  SHARED: DurableObjectNamespace<SharedFile>;
  SHARE_LISTS: DurableObjectNamespace<ShareList>;
  /** Counts how many pages someone makes (pages.controller.ts). */
  PAGES_LIMIT?: RateLimit;
  // The products' own Workers.
  DOCS: Fetcher;
  SLIDES: Fetcher;
  ARCH: Fetcher;
  PUBLIC_URL?: string;
  /** Set in branch previews, which have an address of their own. */
  PREVIEW?: string;
  DOCS_URL?: string;
  SLIDES_URL?: string;
  ARCH_URL?: string;
  /** Where the frames with slides and diagrams come from, if not from the addresses above. */
  DOCS_FRAMES?: string;
  SLIDES_FRAMES?: string;
  ARCH_FRAMES?: string;
  /** Where md2db is, which draws databases. Empty: it is not used. */
  DB_FRAMES?: string;
  /** The same for md2api, which shows OpenAPI files. */
  API_FRAMES?: string;
  COOKIE_DOMAIN?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
}
