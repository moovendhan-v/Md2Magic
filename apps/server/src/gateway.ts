import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";
import { Injectable, Logger } from "@nestjs/common";
import express, { type NextFunction, type Request, type Response } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { Config, type Product } from "./config.js";
import { Relay } from "./relay.js";
import { clearedSession, cookiesFor } from "./session.js";
import { SessionsService } from "./sessions.service.js";

type Proxy = ReturnType<typeof createProxyMiddleware>;

/** md2docs in development: pages from Next.js, /api/ from its Worker. */
const splitInDev = (p: Product) => p.apiUpstream !== p.upstream;

/** Scripts only from the hub itself, so text that sneaks into a page can't run as one. */
const HUB_CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:",
  "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

/** Sends each request to the hub or to a product, by the host name it was made to. */
@Injectable()
export class Gateway {
  private readonly log = new Logger("Gateway");
  private readonly relay = new Relay();
  private readonly proxies = new Map<string, Proxy>();
  private readonly files: ReturnType<typeof express.static>;

  constructor(
    private readonly config: Config,
    private readonly sessions: SessionsService,
  ) {
    this.files = express.static(config.webRoot, {
      index: false,
      setHeaders: (res, file) => {
        if (file.includes("/assets/")) res.setHeader("cache-control", "public, max-age=31536000, immutable");
      },
    });
  }

  handle = (req: Request, res: Response, next: NextFunction) => {
    if (req.path === "/healthz") return next();
    const product = this.config.productAt(req.headers.host);
    if (product) return void this.toProduct(product, req, res, next).catch(next);
    if (req.headers.host?.toLowerCase() !== this.config.host) {
      // Such as http://localhost:3000, where the login's cookie would not be accepted.
      return res.redirect(this.config.origin + (req.path.startsWith("/api/") ? "/" : req.path));
    }
    if (req.path.startsWith("/api/")) return next();
    if (this.config.webUpstream) return this.proxy(this.config.webUpstream)(req, res, next);
    res.setHeader("content-security-policy", HUB_CSP);
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("referrer-policy", "strict-origin-when-cross-origin");
    this.files(req, res, (err) => {
      if (err) return next(err);
      if (req.path.startsWith("/assets/")) return res.status(404).end();
      res.sendFile("index.html", { root: this.config.webRoot, headers: { "cache-control": "no-cache" } });
    });
  };

  listen(server: Server) {
    server.on("upgrade", async (req: IncomingMessage, socket: Duplex, head: Buffer) => {
      socket.on("error", () => socket.destroy());
      const product = this.config.productAt(req.headers.host);
      if (product) {
        if (product.id === "slides" && this.relay.upgrade(req, socket, head, product.origin)) return;
        try {
          await this.prepare(product, req);
        } catch (err) {
          this.log.error(err);
          return void socket.destroy();
        }
        // The Next.js of md2docs only accepts hot reload from localhost.
        if (splitInDev(product)) req.headers.origin = "http://localhost";
        return void this.proxy(product.upstream).upgrade(req as Request, socket as never, head);
      }
      if (this.config.webUpstream && req.headers.host === this.config.host) {
        return void this.proxy(this.config.webUpstream).upgrade(req as Request, socket as never, head);
      }
      socket.destroy();
    });
  }

  private async toProduct(product: Product, req: Request, res: Response, next: NextFunction) {
    // Signing in and out is the hub's job, wherever it was asked for.
    if (req.path.startsWith("/api/auth/github/")) {
      return res.redirect(`${this.config.origin}/api/auth/github/login?next=${product.id}`);
    }
    if (req.path === "/api/auth/logout" && req.method === "POST") {
      if (req.headers.origin !== product.origin) return res.status(403).json({ error: "Wrong origin" });
      await this.sessions.end(req.headers.cookie);
      res.setHeader("set-cookie", clearedSession(this.config));
      return res.json({ ok: true });
    }
    await this.prepare(product, req);
    // md2docs is one page for every address. Its Worker knows that, its development server does not.
    if (splitInDev(product) && /^\/(?!api\/|_next\/)[\w/-]*$/.test(req.path)) req.url = "/";
    return this.proxy(req.path.startsWith("/api/") ? product.apiUpstream : product.upstream)(req, res, next);
  }

  private async prepare(product: Product, req: IncomingMessage) {
    // All apps share the login's domain, so SameSite doesn't separate them. A page of one app
    // that calls another is a stranger there: a hole in one must not reach the others.
    const { origin } = req.headers;
    const session = origin && origin !== product.origin ? null : await this.sessions.find(req.headers.cookie);
    const cookie = cookiesFor(product, req.headers.cookie, session, this.config);
    if (cookie) req.headers.cookie = cookie;
    else delete req.headers.cookie;
    req.headers["x-forwarded-host"] = product.host;
    req.headers["x-forwarded-proto"] = this.config.secure ? "https" : "http";
  }

  private proxy(target: string) {
    let proxy = this.proxies.get(target);
    if (!proxy) {
      const names = this.config.products.map((p) => `${p.cookie.name}=`);
      proxy = createProxyMiddleware({
        target,
        // The products build links and check origins with the public host.
        changeOrigin: false,
        on: {
          // Only the hub hands out sessions.
          proxyRes: (up) => {
            const kept = up.headers["set-cookie"]?.filter((c) => !names.some((n) => c.startsWith(n)));
            if (kept?.length) up.headers["set-cookie"] = kept;
            else delete up.headers["set-cookie"];
          },
          error: (err, _req, res) => {
            this.log.warn(`${target}: ${err.message}`);
            if (!("writeHead" in res)) return void res.destroy();
            if (res.headersSent) return void res.destroy();
            res.writeHead(502, { "content-type": "text/plain; charset=utf-8" }).end("This app is not running right now. Please try again in a moment.");
          },
        },
      });
      this.proxies.set(target, proxy);
    }
    return proxy;
  }
}
