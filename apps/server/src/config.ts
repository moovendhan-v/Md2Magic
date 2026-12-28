import type { Env } from "./env.js";

export const PRODUCT_IDS = ["docs", "slides", "arch"] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];

/** What a file is for. Databases and APIs are drawn by md2db and md2api, which are only websites: no login goes there. */
export const FILE_APPS = [...PRODUCT_IDS, "db", "api"] as const;
export type FileApp = (typeof FILE_APPS)[number];

export interface Product {
  id: ProductId;
  /** Public origin, such as https://docs.md2magic.example.com */
  origin: string;
  host: string;
  /** Where its /embed is loaded from. It needs no login, so this can be another site. */
  frames: string;
  /** Page of the product that a signed-in user starts on. */
  start: string;
  /** Its Worker. */
  service: Fetcher;
  /** The session cookie its own server code reads, and how that is sealed. */
  cookie: { name: string; format: "node" | "webcrypto" };
}

const PRODUCTS: Record<ProductId, Pick<Product, "start" | "cookie"> & { binding: "DOCS" | "SLIDES" | "ARCH" }> = {
  docs: { binding: "DOCS", start: "/app?github=1", cookie: { name: "md_session", format: "webcrypto" } },
  slides: { binding: "SLIDES", start: "/app", cookie: { name: "sw_session", format: "node" } },
  arch: { binding: "ARCH", start: "/app", cookie: { name: "md2arch_session", format: "node" } },
};

export class Config {
  readonly origin: string;
  readonly host: string;
  readonly secure: boolean;
  /** Serve the website at any address, not only its own. */
  readonly preview: boolean;
  /** The central session is sent to this domain and everything below it. */
  readonly cookieDomain: string;
  readonly products: Product[];
  readonly github: { clientId: string; clientSecret: string };
  readonly sessionSecret: string;
  /** Where md2db is. Without it, databases are shown as text. */
  readonly databases: string | null;
  /** Where md2api is. Without it, OpenAPI files are shown as text. */
  readonly apis: string | null;

  constructor(env: Env) {
    const hub = new URL(env.PUBLIC_URL || "http://md2magic.localhost:3000");
    this.origin = hub.origin;
    this.host = hub.host;
    this.preview = Boolean(env.PREVIEW);
    this.secure = hub.protocol === "https:";
    this.cookieDomain = (env.COOKIE_DOMAIN || hub.hostname).replace(/^\./, "").toLowerCase();
    this.sessionSecret = env.SESSION_SECRET || "";
    this.github = { clientId: env.GITHUB_CLIENT_ID || "", clientSecret: env.GITHUB_CLIENT_SECRET || "" };
    this.products = PRODUCT_IDS.map((id) => {
      const { binding, ...rest } = PRODUCTS[id];
      const url = new URL(env[`${binding}_URL`] || `${hub.protocol}//${id}.${hub.host}`);
      return { id, ...rest, origin: url.origin, host: url.host, frames: new URL(env[`${binding}_FRAMES`] || url).origin, service: env[binding] };
    });
    this.databases = env.DB_FRAMES ? new URL(env.DB_FRAMES).origin : null;
    this.apis = env.API_FRAMES ? new URL(env.API_FRAMES).origin : null;
    this.check();
  }

  /** Addresses with which signing in would fail without saying why are refused. */
  private check() {
    const hosts = [this.host, ...this.products.map((p) => p.host)];
    if (new Set(hosts).size !== hosts.length) throw new Error(`The hub and every product need their own address, but got: ${hosts.join(", ")}`);
    for (const origin of [this.origin, ...this.products.map((p) => p.origin)]) {
      const { hostname, protocol } = new URL(origin);
      if (hostname !== this.cookieDomain && !hostname.endsWith(`.${this.cookieDomain}`)) {
        throw new Error(`${hostname} is not under COOKIE_DOMAIN (${this.cookieDomain}), so it would never see the login. Set COOKIE_DOMAIN to a domain that the hub and all products share.`);
      }
      if ((protocol === "https:") !== this.secure) throw new Error("The hub and the products must all use https, or all http.");
    }
    if (this.sessionSecret && this.sessionSecret.length < 32) {
      console.error("Sign-in is off: SESSION_SECRET must be at least 32 characters. Make one with: openssl rand -hex 32");
    }
  }

  get authConfigured() {
    return Boolean(this.github.clientId && this.github.clientSecret && this.sessionSecret.length >= 32);
  }

  product(id: unknown) {
    return this.products.find((p) => p.id === id);
  }

  productAt(host: string) {
    return this.products.find((p) => p.host === host);
  }
}
