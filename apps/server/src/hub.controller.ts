import { Controller, Get, HttpException, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config, type Product } from "./config.js";
import { GitHubService } from "./github.service.js";
import { clearedSession } from "./session.js";
import { SessionsService } from "./sessions.service.js";

const STATUS_MS = 10_000;

@Controller()
export class HubController {
  private status?: { at: number; value: Promise<boolean[]> };

  constructor(
    private readonly config: Config,
    private readonly github: GitHubService,
    private readonly sessions: SessionsService,
  ) {}

  @Get("healthz")
  health() {
    return { ok: true };
  }

  @Get("api/products")
  async products() {
    if (!this.status || Date.now() - this.status.at > STATUS_MS) {
      this.status = { at: Date.now(), value: Promise.all(this.config.products.map(isOnline)) };
    }
    const online = await this.status.value;
    return this.config.products.map((p, i) => ({ id: p.id, url: p.origin, startUrl: p.origin + p.start, online: online[i] }));
  }

  @Get("api/repos")
  async repos(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("cache-control", "no-store");
    const session = await this.sessions.find(req.headers.cookie);
    if (!session) throw new UnauthorizedException("Sign in with GitHub first");
    try {
      return await this.github.repos(session.token);
    } catch (err) {
      // The token was revoked on GitHub, so the session is of no use to any product either.
      if (err instanceof HttpException && err.getStatus() === 401) {
        await this.sessions.end(req.headers.cookie);
        res.setHeader("set-cookie", clearedSession(this.config));
      }
      throw err;
    }
  }
}

async function isOnline(p: Product) {
  try {
    const res = await fetch(p.upstream, { signal: AbortSignal.timeout(3000), redirect: "manual" });
    await res.body?.cancel();
    return res.status < 500;
  } catch {
    return false;
  }
}
