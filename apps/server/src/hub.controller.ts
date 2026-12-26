import { BadRequestException, Controller, Get, HttpException, Param, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config } from "./config.js";
import { GitHubService } from "./github.service.js";
import { check } from "./products.js";
import { clearedSession } from "./session.js";
import { SessionsService } from "./sessions.service.js";

/** Names become part of an address at GitHub. */
function repoOf(owner: string, name: string) {
  if (![owner, name].every((n) => /^[\w.-]+$/.test(n) && !/^\.+$/.test(n))) throw new BadRequestException("That is not a repository");
  return `${owner}/${name}`;
}

/** A path inside a repository, as Git writes it. */
export function pathOf(path: unknown) {
  if (typeof path !== "string" || path.length > 1000 || !/\.(md|markdown|arch)$/i.test(path) || path.split("/").some((p) => !p || p === "." || p === "..")) throw new BadRequestException("That is not a file to open");
  return path;
}

@Controller()
export class HubController {
  constructor(
    private readonly config: Config,
    private readonly github: GitHubService,
    private readonly sessions: SessionsService,
  ) {}

  @Get("api/products")
  async products(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("cache-control", "no-store");
    const session = await this.sessions.find(req.headers.cookie);
    return Promise.all(this.config.products.map(async (p) => ({ id: p.id, url: p.origin, startUrl: p.origin + p.start, ...(await check(p, session, this.config)) })));
  }

  @Get("api/repos")
  repos(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.asUser(req, res, (token) => this.github.repos(token));
  }

  @Get("api/repos/:owner/:name/files")
  files(@Param("owner") owner: string, @Param("name") name: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.asUser(req, res, (token) => this.github.files(token, repoOf(owner, name)));
  }

  /** The text of a file, now or in one of its versions. */
  @Get("api/repos/:owner/:name/file")
  file(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Query("version") version: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (version !== undefined && !(typeof version === "string" && /^[0-9a-f]{40,64}$/.test(version))) throw new BadRequestException("That is not a version");
    return this.asUser(req, res, (token) => this.github.file(token, repoOf(owner, name), pathOf(path), version as string | undefined));
  }

  /** The commits that changed a file, the last one first. */
  @Get("api/repos/:owner/:name/versions")
  versions(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Query("page") page: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const at = Number(page ?? 1);
    if (!Number.isInteger(at) || at < 1 || at > 1000) throw new BadRequestException("That is not a page");
    return this.asUser(req, res, (token) => this.github.versions(token, repoOf(owner, name), pathOf(path), at));
  }

  /** A diagram's picture, to show on the dashboard. */
  @Get("api/repos/:owner/:name/pictures/:sha")
  async picture(@Param("owner") owner: string, @Param("name") name: string, @Param("sha") sha: string, @Req() req: Request, @Res() res: Response) {
    if (!/^[0-9a-f]{40,64}$/.test(sha)) throw new BadRequestException("That is not a picture");
    const svg = await this.asUser(req, res, (token) => this.github.picture(token, repoOf(owner, name), sha));
    // Someone else may have written it: it is shown as an image and never opens as a page of this site.
    res.setHeader("content-disposition", "attachment");
    // The sha names this very content, so it never changes.
    res.setHeader("cache-control", "private, max-age=3600");
    res.type("image/svg+xml").send(svg);
  }

  private async asUser<T>(req: Request, res: Response, work: (token: string) => Promise<T>): Promise<T> {
    res.setHeader("cache-control", "no-store");
    const session = await this.sessions.find(req.headers.cookie);
    if (!session) throw new UnauthorizedException("Sign in with GitHub first");
    try {
      return await work(session.token);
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
