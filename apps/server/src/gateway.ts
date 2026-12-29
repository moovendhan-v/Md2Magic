import type { Config, Product } from "./config.js";
import type { SessionsService } from "./sessions.service.js";
import { SESSION_COOKIE, cleared, cookiesFor, readCookie } from "./session.js";

/** Scripts only from the hub itself, so text that sneaks into a page can't run as one. */
const hubCsp = (frames: string[], within: string, connect = "'self'") => [
  // Diagrams and slides are drawn by the products themselves, in frames.
  `frame-src ${frames.join(" ")}`,
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:",
  // The voice of a tour, which comes from the frame that makes it.
  "media-src 'self' blob:",
  // A page with nothing of the visitor's in it gets public files from GitHub.
  `connect-src ${connect}`,
  "object-src 'none'", "base-uri 'none'", "form-action 'self'", `frame-ancestors ${within}`,
].join("; ");

const redirect = (location: string) => new Response(null, { status: 302, headers: { location, "cache-control": "no-store" } });

/** The website's own file, which is there at every address (run_worker_first in wrangler.jsonc). */
const SWITCHER = "/_md2magic/switcher.js";

/** The film on the landing page. */
const FILM = "https://www.youtube-nocookie.com/embed/";

/** Sends each request to the hub or to a product, by the host name it was made to. */
export class Gateway {
  constructor(
    private readonly config: Config,
    private readonly sessions: SessionsService,
    private readonly assets: Fetcher,
    /** The hub's API. */
    private readonly api: (request: Request) => Promise<Response>,
  ) {}

  async handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const product = this.config.productAt(url.host);
    if (product) return this.toProduct(product, request, url);
    if (url.host !== this.config.host && !this.config.preview) {
      // Such as the workers.dev address, where the login's cookie would not be accepted.
      return redirect(this.config.origin + (url.pathname.startsWith("/api/") ? "/" : url.pathname));
    }
    if (url.pathname.startsWith("/api/")) return this.api(request);
    return this.page(request, url);
  }

  private async page(request: Request, url: URL) {
    let found = await this.assets.fetch(request);
    // The website itself knows its pages.
    if (found.status === 404) found = await this.assets.fetch(new Request(new URL("/", url), { headers: request.headers }));
    const res = new Response(found.body, found);
    // The page for other apps to show files in. It has no login, and only shows what the app around it says.
    const view = /^\/view(\.html)?$/.test(url.pathname);
    res.headers.set("content-security-policy", hubCsp([...this.config.products.map((p) => `${p.frames}/embed`), ...[this.config.databases, this.config.apis].flatMap((site) => (site ? [`${site}/embed`] : [])), ...(view ? [] : [FILM])], view ? "*" : "'none'", view ? "'self' https://raw.githubusercontent.com" : undefined));
    res.headers.set("x-content-type-options", "nosniff");
    res.headers.set("referrer-policy", "strict-origin-when-cross-origin");
    // The repository of all apps, for the apps to have in a frame. Nobody else can.
    if (/^\/shelf(\.html)?$/.test(url.pathname)) {
      const { protocol, host } = new URL(this.config.origin);
      res.headers.set("content-security-policy", hubCsp(["'none'"], `${protocol}//*.${host}`));
    }
    if (view || url.pathname.startsWith("/s/")) {
      // A shared file is for those who got the link: not for search engines, nor for the sites it links to.
      res.headers.set("x-robots-tag", "noindex, nofollow");
      res.headers.set("referrer-policy", "no-referrer");
    }
    // Without it, a browser shows the arrows and dashes in plain text wrongly.
    const type = res.headers.get("content-type");
    if (type && /^text\/(plain|markdown)$/.test(type)) res.headers.set("content-type", `${type}; charset=utf-8`);
    return res;
  }

  private async toProduct(product: Product, request: Request, url: URL): Promise<Response> {
    // Signing in and out is the hub's job, wherever it was asked for.
    if (url.pathname.startsWith("/api/auth/github/")) {
      return redirect(`${this.config.origin}/api/auth/github/login?next=${product.id}`);
    }
    if (url.pathname === "/api/auth/logout" && request.method === "POST") {
      if (request.headers.get("origin") !== product.origin) return Response.json({ error: "Wrong origin" }, { status: 403 });
      await this.sessions.end(request.headers.get("cookie"));
      return Response.json({ ok: true }, { headers: cleared(this.config).map((c): [string, string] => ["set-cookie", c]) });
    }

    const headers = new Headers(request.headers);
    const switcher = this.wantsSwitcher(request, url);
    if (switcher) {
      // An unchanged page may still need the switcher added or taken away, so always get all of it.
      headers.delete("if-none-match");
      headers.delete("if-modified-since");
    }
    const cookie = cookiesFor(product, headers.get("cookie"), await this.sessionFor(product, request, url), this.config);
    if (cookie) headers.set("cookie", cookie);
    else headers.delete("cookie");
    let res: Response;
    try {
      res = await product.service.fetch(new Request(request, { headers }));
    } catch (err) {
      console.error(`${product.id}: ${err instanceof Error ? err.message : err}`);
      return new Response("This app is not running right now. Please try again in a moment.", { status: 502 });
    }
    res = this.withoutSessions(res);
    return switcher && res.headers.get("content-type")?.startsWith("text/html") ? this.withSwitcher(product, url, res) : res;
  }

  /** Whole pages, for people who are signed in. Not what is embedded elsewhere, nor md2slides' remote control on a phone. */
  private wantsSwitcher(request: Request, url: URL) {
    return (
      request.method === "GET" &&
      request.headers.get("sec-fetch-dest") === "document" &&
      !url.pathname.startsWith("/remote") &&
      Boolean(readCookie(request.headers.get("cookie"), SESSION_COOKIE))
    );
  }

  private withSwitcher(product: Product, url: URL, res: Response) {
    // Back to the repository that this page was opened from.
    const repo = url.searchParams.get("repo");
    const back = repo ? `?${new URLSearchParams({ repo })}` : "";
    const apps = { hub: `${this.config.origin}/dashboard${back}`, ...Object.fromEntries(this.config.products.map((p) => [p.id, p.origin + p.start])) };
    const data = JSON.stringify({ apps, current: product.id }).replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    const page = new HTMLRewriter()
      .on("head", { element: (head) => void head.append(`<script defer src="${SWITCHER}" data-md2magic="${data}"></script>`, { html: true }) })
      .transform(res);
    page.headers.delete("etag");
    page.headers.delete("last-modified");
    page.headers.set("cache-control", "private, no-store");
    return page;
  }

  private async sessionFor(product: Product, request: Request, url: URL) {
    // The products only look at the session in their API. Pages and files don't wait for it.
    if (!url.pathname.startsWith("/api/")) return null;
    // All apps share the login's domain, so SameSite doesn't separate them. A page of one app
    // that calls another is a stranger there: a hole in one must not reach the others.
    const origin = request.headers.get("origin");
    if (origin && origin !== product.origin) return null;
    return this.sessions.find(request.headers.get("cookie"));
  }

  /** Only the hub hands out sessions. */
  private withoutSessions(res: Response) {
    const all = res.headers.getSetCookie();
    const kept = all.filter((c) => !this.config.products.some((p) => c.startsWith(`${p.cookie.name}=`)));
    if (kept.length === all.length) return res;
    const clean = new Response(res.body, res);
    clean.headers.delete("set-cookie");
    for (const c of kept) clean.headers.append("set-cookie", c);
    return clean;
  }
}
