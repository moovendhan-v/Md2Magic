import { BadRequestException, ConflictException, Controller, ForbiddenException, Get, HttpException, Param, PayloadTooLargeException, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config } from "./config.js";
import { GitHubService, MAX_SAVED, MAX_VOICE } from "./github.service.js";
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

const PICTURES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", svg: "image/svg+xml" };
/** A picture in a repository, and what kind it is. */
export function imagePathOf(path: unknown): [path: string, type: string] {
  const type = typeof path === "string" && PICTURES[/[^/]\.(\w+)$/.exec(path)?.[1].toLowerCase() ?? ""];
  if (typeof path !== "string" || !type || path.length > 1000 || /[\\\x00-\x1f]/.test(path) || path.split("/").some((p) => !p || p === "." || p === "..")) throw new BadRequestException("That is not a picture");
  return [path, type];
}

/** Where an app may save: what the apps write, and nothing that GitHub or another tool would run by itself. */
export function savePathOf(path: unknown) {
  if (typeof path !== "string" || path.length > 500 || /[\\\x00-\x1f]/.test(path) || !/[^/]\.(md|markdown|dbml|sql|ya?ml|json|png|jpe?g|webp|pdf)$/i.test(path) || path.split("/").some((p) => !p || p.startsWith("."))) throw new BadRequestException("That is not a place to save a file");
  return path;
}

async function readAll(req: Request, most: number, tooMuch: string) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    // Read to the end, or the browser would only see that the connection broke.
    if ((size += chunk.length) <= most) chunks.push(chunk);
  }
  if (size > most) throw new PayloadTooLargeException(tooMuch);
  return Buffer.concat(chunks);
}

/** Nothing is said with 204: most files have no voice. */
export function sendVoice(res: Response, voice: Uint8Array | null) {
  res.setHeader("cache-control", "private, no-cache");
  if (!voice) return void res.status(204).end();
  res.setHeader("content-disposition", "attachment");
  res.setHeader("x-content-type-options", "nosniff");
  res.type("application/octet-stream").send(Buffer.from(voice));
}

/** What GitHub says to someone who may read but not write. */
function noPush(err: unknown): never {
  if (err instanceof HttpException && [403, 404].includes(err.getStatus())) throw new ForbiddenException("You can't save to this repository");
  throw err;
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
      const voice = await readAll(req, MAX_VOICE, "This voice is too long to save");
      if (!headOf(voice)) throw new BadRequestException("That is not a voice");
      await this.github.saveVoice(token, repo, at, voice, to === "main").catch(noPush);
      return { ok: true };
    });
  }

  /** The content of a file that is to be saved. It is only seen after `save`. */
  @Post("api/repos/:owner/:name/blob")
  async blob(@Param("owner") owner: string, @Param("name") name: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
    const repo = repoOf(owner, name);
    return this.asUser(req, res, async (token) => {
      const content = await readAll(req, MAX_SAVED, "This file is too large to save on GitHub");
      const { sha } = await this.github.saveBlob(token, repo, content).catch((err: unknown) => {
        if (err instanceof HttpException && err.getStatus() === 409) throw new ConflictException("This repository is empty. Add a first file on GitHub, such as a README, and save again.");
        return noPush(err);
      });
      return { sha };
    });
  }

  /** Saves files on the main branch, with one commit and the person's own access. */
  @Post("api/repos/:owner/:name/save")
  async save(@Param("owner") owner: string, @Param("name") name: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
    const repo = repoOf(owner, name);
    return this.asUser(req, res, async (token) => {
      let what: { message?: unknown; replace?: unknown; files?: { path?: unknown; sha?: unknown }[] };
      try { what = JSON.parse((await readAll(req, 100_000, "That is too much at once")).toString("utf8")); } catch (err) { throw err instanceof HttpException ? err : new BadRequestException("That is not JSON"); }
      const message = typeof what?.message === "string" ? what.message.trim() : "";
      if (!message || message.length > 2000) throw new BadRequestException("Say what this commit is");
      if (!Array.isArray(what.files) || !what.files.length || what.files.length > 100) throw new BadRequestException("Say which files to save");
      const files = what.files.map((f) => {
        if (typeof f?.sha !== "string" || !/^[0-9a-f]{40,64}$/.test(f.sha)) throw new BadRequestException("That is not a file");
        return { path: savePathOf(f.path), sha: f.sha };
      });
      if (new Set(files.map((f) => f.path)).size !== files.length) throw new BadRequestException("Two files have the same name");
      return this.github.saveFiles(token, repo, message, files, what.replace === true).catch(noPush);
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

  /** A picture that a file of the repository shows. */
  @Get("api/repos/:owner/:name/image")
  async image(@Param("owner") owner: string, @Param("name") name: string, @Query("path") path: unknown, @Req() req: Request, @Res() res: Response) {
    const [at, type] = imagePathOf(path);
    const image = await this.asUser(req, res, (token) => this.github.image(token, repoOf(owner, name), at));
    // As above: never a page of this site, and not for others to put on theirs.
    res.setHeader("content-disposition", "attachment");
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("cross-origin-resource-policy", "same-origin");
    res.type(type).send(image);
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
