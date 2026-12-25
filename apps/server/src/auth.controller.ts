import crypto from "node:crypto";
import { Controller, ForbiddenException, Get, HttpCode, Logger, Post, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config } from "./config.js";
import { GitHubService } from "./github.service.js";
import { STATE_COOKIE, SESSION_SECONDS, clearedSession, readCookie, readSession, seal, sessionCookie, stateCookie } from "./session.js";

const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

@Controller("api/auth")
export class AuthController {
  private readonly log = new Logger("Auth");

  constructor(
    private readonly config: Config,
    private readonly github: GitHubService,
  ) {}

  @Get("me")
  me(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("cache-control", "no-store");
    const s = readSession(req.headers.cookie, this.config);
    return { configured: this.config.authConfigured, user: s ? { login: s.login, name: s.name, avatar: s.avatar } : null };
  }

  /** `next` is a product id. Anything else ends on the dashboard, so this can't redirect to other sites. */
  @Get("github/login")
  login(@Query("next") next: unknown, @Res() res: Response) {
    const product = this.config.product(next);
    if (!this.config.authConfigured) return this.failed(res, "GitHub sign-in is not set up on this server yet.", product?.id);
    const state = `${crypto.randomBytes(16).toString("hex")}.${product?.id ?? ""}`;
    res.setHeader("set-cookie", stateCookie(this.config, state));
    res.redirect(this.github.authorizeUrl(state));
  }

  @Get("github/callback")
  async callback(@Req() req: Request, @Query() query: Record<string, unknown>, @Res() res: Response) {
    const expected = readCookie(req.headers.cookie, STATE_COOKIE);
    const next = expected?.split(".")[1];
    const { state, code } = query;
    if (!expected || typeof state !== "string" || !same(state, expected)) return this.failed(res, "The sign-in expired. Please try again.", next);
    if (typeof code !== "string" || !code) return this.failed(res, "The sign-in was cancelled.", next);
    try {
      const grant = await this.github.exchange(code);
      if (!grant) return this.failed(res, "GitHub did not accept the sign-in. Please try again.", next);
      const user = await this.github.user(grant.token);
      const now = Date.now();
      const session = { ...grant, ...user, since: now, until: now + SESSION_SECONDS * 1000 };
      res.setHeader("set-cookie", [sessionCookie(this.config, seal(session, this.config.sessionSecret)), stateCookie(this.config, "", 0)]);
      const product = this.config.product(next);
      res.redirect(product ? product.origin + product.start : "/dashboard");
    } catch (err) {
      this.log.error(err);
      this.failed(res, "GitHub could not be reached. Please try again.", next);
    }
  }

  @Post("logout")
  @HttpCode(200)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
    res.setHeader("set-cookie", clearedSession(this.config));
    return { ok: true };
  }

  private failed(res: Response, error: string, next?: string) {
    res.appendHeader("set-cookie", stateCookie(this.config, "", 0));
    res.redirect(`/login?${new URLSearchParams({ error, ...(next ? { next } : {}) })}`);
  }
}
