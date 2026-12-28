import { BadRequestException, Controller, ForbiddenException, Get, HttpException, Param, PayloadTooLargeException, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config } from "./config.js";
import { GitHubService, MAX_VOICE } from "./github.service.js";
import { check } from "./products.js";
import { clearedSession } from "./session.js";
import { headOf } from "./voice-head.js";
import { SessionsService } from "./sessions.service.js";

/** Names become part of an address at GitHub. */
function repoOf(owner: string, name: string) {
  if (![owner, name].every((n) => /^[\w.-]+$/.test(n) && !/^\.+$/.test(n))) throw new BadRequestException("That is not a repository");
  return `${owner}/${name}`;
}

/** A path inside a repository, as Git writes it. */
export function pathOf(path: unknown) {
  if (typeof path !== "string" || path.length > 1000 || !/\.(md|markdown|arch|dbml|ya?ml|json)$/i.test(path) || /^\.github\/workflows\//i.test(path) || path.split("/").some((p) => !p || p === "." || p === "..")) throw new BadRequestException("That is not a file to open");
  return path;
}

/** Nothing is said with 204: most files have no voice. */
export function sendVoice(res: Response, voice: Uint8Array | null) {
  res.setHeader("cache-control", "private, no-cache");
  if (!voice) return void res.status(204).end();
  res.setHeader("content-disposition", "attachment");
  res.setHeader("x-content-type-options", "nosniff");
  res.type("application/octet-stream").send(Buffer.from(voice));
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
    const products = await Promise.all(this.config.products.map(async (p) => ({ id: p.id, url: p.origin, frames: p.frames, startUrl: p.origin + p.start, ...(await check(p, session, this.config)) })));
    const { databases, apis } = this.config;
    const sites = [{ id: "db", url: databases }, { id: "api", url: apis }].filter((s) => s.url);
    return [...products, ...sites.map((s) => ({ ...s, startUrl: `${s.url}/`, online: true, accepts: null }))];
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

  /** The voice that was saved with a file, so that it does not have to be made again. */
  @Get("api/repos/:owner/:name/voice")
  async voice(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Query("hash") hash: unknown, @Req() req: Request, @Res() res: Response) {
    const at = pathOf(path);
    sendVoice(res, await this.asUser(req, res, (token) => this.github.voice(token, repoOf(owner, name), at, typeof hash === "string" ? hash : undefined)));
  }

  @Get("api/repos/:owner/:name/voice-home")
  voiceHome(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.asUser(req, res, (token) => this.github.voiceHome(token, repoOf(owner, name), pathOf(path)));
  }

  /** Saves it, with the person's own access to the repository. */
  @Post("api/repos/:owner/:name/voice")
  async saveVoice(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Query("to") to: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
    if (to !== "main" && to !== "branch") throw new BadRequestException("Say where to save it");
    const [repo, at] = [repoOf(owner, name), pathOf(path)];
    return this.asUser(req, res, async (token) => {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        // Read to the end, or the browser would only see that the connection broke.
        if ((size += chunk.length) <= MAX_VOICE) chunks.push(chunk);
      }
      if (size > MAX_VOICE) throw new PayloadTooLargeException("This voice is too long to save");
      const voice = Buffer.concat(chunks);
      if (!headOf(voice)) throw new BadRequestException("That is not a voice");
      await this.github.saveVoice(token, repo, at, voice, to === "main").catch((err: unknown) => {
        // What GitHub says to someone who may read but not write.
        if (err instanceof HttpException && [403, 404].includes(err.getStatus())) throw new ForbiddenException("You can't save to this repository");
        throw err;
      });
      return { ok: true };
    });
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
