import path from "node:path";

export const PRODUCT_IDS = ["docs", "slides", "arch"] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];

export interface Product {
  id: ProductId;
  /** Public origin, such as http://docs.md2magic.localhost:3000 */
  origin: string;
  host: string;
  /** Page of the product that a signed-in user starts on. */
  start: string;
  /** Where the gateway finds the product. */
  upstream: string;
  /** Where its /api/ lives, when that is another process (docs in development). */
  apiUpstream: string;
  /** The session cookie its own server code reads, and how that is sealed. */
  cookie: { name: string; format: "node" | "webcrypto" };
}

const PRODUCTS: Record<ProductId, Pick<Product, "start" | "cookie"> & { port: number }> = {
  docs: { port: 3101, start: "/app?github=1", cookie: { name: "md_session", format: "webcrypto" } },
  slides: { port: 3102, start: "/app", cookie: { name: "sw_session", format: "node" } },
  arch: { port: 3103, start: "/", cookie: { name: "md2arch_session", format: "node" } },
};

export class Config {
  readonly port: number;
  readonly bind: string;
  readonly origin: string;
  readonly host: string;
  readonly secure: boolean;
  /** The central session is sent to this domain and everything below it. */
  readonly cookieDomain: string;
  readonly products: Product[];
  readonly github: { clientId: string; clientSecret: string; web: string; api: string };
  readonly sessionSecret: string;
  /** Holds the session store. */
  readonly dataDir: string;
  /** Vite in development; otherwise the built files in webRoot are served. */
  readonly webUpstream: string;
  readonly webRoot: string;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    const hub = new URL(env.PUBLIC_URL || "http://md2magic.localhost:3000");
    this.port = Number(env.PORT || 3000);
    this.bind = env.HOST || "127.0.0.1";
    this.origin = hub.origin;
    this.host = hub.host;
    this.secure = hub.protocol === "https:";
    this.cookieDomain = (env.COOKIE_DOMAIN || hub.hostname).replace(/^\./, "").toLowerCase();
    this.sessionSecret = env.SESSION_SECRET || "";
    this.dataDir = path.resolve(env.DATA_DIR || path.resolve(import.meta.dirname, "../../../data"));
    this.webUpstream = env.WEB_UPSTREAM || "";
    this.webRoot = path.resolve(import.meta.dirname, "../../web/dist");
    this.github = {
      clientId: env.GITHUB_CLIENT_ID || "",
      clientSecret: env.GITHUB_CLIENT_SECRET || "",
      web: env.GITHUB_WEB || "https://github.com",
      api: env.GITHUB_API || "https://api.github.com",
    };
    this.products = PRODUCT_IDS.map((id) => {
      const { port, ...rest } = PRODUCTS[id];
      const key = id.toUpperCase();
      const url = new URL(env[`${key}_URL`] || `${hub.protocol}//${id}.${hub.host}`);
      const upstream = env[`${key}_UPSTREAM`] || `http://127.0.0.1:${port}`;
      return { id, ...rest, origin: url.origin, host: url.host, upstream, apiUpstream: env[`${key}_API_UPSTREAM`] || upstream };
    });
    this.check();
  }

  /** Settings with which signing in would fail without saying why stop the server instead. */
  private check() {
    const { clientId, clientSecret } = this.github;
    if (clientId && clientSecret && this.sessionSecret.length < 32) {
      throw new Error("SESSION_SECRET must be at least 32 characters. Make one with: openssl rand -hex 32");
    }
    const hosts = [this.host, ...this.products.map((p) => p.host)];
    if (new Set(hosts).size !== hosts.length) throw new Error(`The hub and every product need their own address, but got: ${hosts.join(", ")}`);
    for (const origin of [this.origin, ...this.products.map((p) => p.origin)]) {
      const { hostname, protocol } = new URL(origin);
      if (hostname !== this.cookieDomain && !hostname.endsWith(`.${this.cookieDomain}`)) {
        throw new Error(`${hostname} is not under COOKIE_DOMAIN (${this.cookieDomain}), so it would never see the login. Set COOKIE_DOMAIN to a domain that the hub and all products share.`);
      }
      if ((protocol === "https:") !== this.secure) throw new Error("The hub and the products must all use https, or all http.");
    }
  }

  get authConfigured() {
    return Boolean(this.github.clientId && this.github.clientSecret && this.sessionSecret);
  }

  product(id: unknown) {
    return this.products.find((p) => p.id === id);
  }

  productAt(host: string | undefined) {
    return this.products.find((p) => p.host === host?.toLowerCase());
  }
}
