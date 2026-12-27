import crypto from "node:crypto";
import { BadRequestException, Controller, Delete, ForbiddenException, Get, HttpCode, HttpException, NotFoundException, Param, PayloadTooLargeException, Post, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config, PRODUCT_IDS, type ProductId } from "./config.js";
import { GitHubService } from "./github.service.js";
import { pathOf, sendVoice } from "./hub.controller.js";
import { type Session, readCookie } from "./session.js";
import { SessionsService } from "./sessions.service.js";
import type { ShareInfo } from "./shared-file.js";
import { hashOf } from "./voice-head.js";
import { SharesService } from "./shares.service.js";

const DAY = 86_400_000;
/** What one object can store, with room for the encryption. */
const MAX_TEXT = 1_000_000;
const MAX_LINKS = 200;
const idOf = (id: string) => {
  if (!/^[\w-]{22}$/.test(id)) throw new NotFoundException("This link does not work any more");
  return id;
};

@Controller("api")
export class SharesController {
  constructor(
    private readonly config: Config,
    private readonly github: GitHubService,
    private readonly sessions: SessionsService,
    private readonly shares: SharesService,
  ) {}

  @Get("shares")
  async list(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { owner } = await this.who(req, res);
    return this.shares.list(owner).all();
  }

  /** Shares a file, or puts its newest text behind the link it has. */
  @Post("shares")
  @HttpCode(200)
  async share(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<ShareInfo> {
    this.fromHere(req);
    const { owner, session } = await this.who(req, res);
    const { repo, file, title, app, password, days } = await bodyOf(req);
    if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.split("/").some((n) => /^\.+$/.test(n))) throw new BadRequestException("That is not a repository");
    const path = pathOf(file);
    if (typeof title !== "string" || !title.trim() || title.length > 300) throw new BadRequestException("The file needs a title");
    if (!PRODUCT_IDS.includes(app as ProductId)) throw new BadRequestException("That is not an app");
    if (password !== undefined && password !== null && (typeof password !== "string" || password.length < 8 || password.length > 200)) throw new BadRequestException("The password needs at least 8 characters");
    if (days !== undefined && days !== null && !(Number.isInteger(days) && (days as number) >= 1 && (days as number) <= 365)) throw new BadRequestException("That is not a number of days");

    const list = this.shares.list(owner);
    const all = await list.all();
    const had = all.find((s) => s.repo === repo && s.file === path);
    // Never open to everyone because something was left out.
    if (!had && password === undefined) throw new BadRequestException("Choose a password, or say that there is none");
    if (!had && all.length >= MAX_LINKS) throw new BadRequestException(`You have ${MAX_LINKS} links. End one that you no longer need.`);
    // Read with the person's own access, so nobody shares what they can't open.
    const { text } = await this.github.file(session.token, repo, path);
    if (Buffer.byteLength(text) > MAX_TEXT) throw new PayloadTooLargeException("This file is too large to share: a link can hold 1 MB of text");

    // Without its voice, it can still be shared.
    const voice = await this.github.voice(session.token, repo, path, hashOf(text)).catch(() => null);

    const now = Date.now();
    const id = had?.id ?? crypto.randomBytes(16).toString("base64url");
    const info: ShareInfo = {
      id, repo, file: path, title: title.trim(), updated: now,
      password: password === undefined ? had!.password : password !== null,
      expires: days === undefined ? (had?.expires ?? null) : days === null ? null : now + (days as number) * DAY,
    };
    // First on the list: a link that is not on it could never be ended.
    await list.put(info);
    const done = await this.shares.file(id).write(id, { title: info.title, file: path.split("/").pop()!, app: app as ProductId, text, updated: now }, info.expires, password as string | null | undefined, voice && new Uint8Array(voice));
    if (!done) throw new BadRequestException("The password of this link was lost. Choose a new one.");
    return info;
  }

  @Delete("shares/:id")
  async end(@Param("id") id: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.fromHere(req);
    const { owner } = await this.who(req, res);
    const list = this.shares.list(owner);
    if (!(await list.all()).some((s) => s.id === idOf(id))) throw new NotFoundException("You have no such link");
    await this.shares.file(id).end();
    await list.remove(id);
    return { ok: true };
  }

  /** What is behind a link, for anyone who has it, and its password if it has one. */
  @Post("shared/:id")
  @HttpCode(200)
  async open(@Param("id") id: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("cache-control", "no-store");
    const { password } = await bodyOf(req);
    if (password !== undefined && (typeof password !== "string" || password.length > 200)) throw new BadRequestException("That is not a password");
    const cookie = `md2magic_share_${idOf(id)}`;
    const from = crypto.createHash("sha256").update(String(req.headers["cf-connecting-ip"] ?? "")).digest("base64url").slice(0, 16);
    const opened = await this.shares.file(id).open(password, readCookie(req.headers.cookie, cookie), from);
    if ("refused" in opened) {
      if (opened.refused === "locked") return { locked: true };
      if (opened.refused === "wrong") throw new ForbiddenException("That is not the password");
      if (opened.refused === "wait") throw new HttpException("Too many wrong passwords. Try again in 15 minutes.", 429);
      throw new NotFoundException("This link does not work any more");
    }
    // Until the browser is closed, the password is not asked for again.
    if (opened.ticket) res.setHeader("set-cookie", `${cookie}=${opened.ticket}; Path=/api/shared/${id}; HttpOnly; SameSite=Strict${this.config.secure ? "; Secure" : ""}`);
    return opened.file;
  }

  /** Its voice, once the file itself was opened. */
  @Get("shared/:id/voice")
  async voice(@Param("id") id: string, @Req() req: Request, @Res() res: Response) {
    sendVoice(res, await this.shares.file(idOf(id)).voice(readCookie(req.headers.cookie, `md2magic_share_${id}`)));
  }

  private fromHere(req: Request) {
    if (req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
  }

  private async who(req: Request, res: Response): Promise<{ session: Session; owner: string }> {
    res.setHeader("cache-control", "no-store");
    const session = await this.sessions.find(req.headers.cookie);
    if (!session) throw new UnauthorizedException("Sign in with GitHub first");
    // A login can be renamed and then belong to someone else; the number can't.
    const id = session.id ?? (await this.github.user(session.token)).id;
    return { session, owner: String(id) };
  }
}

/** The JSON of a small request. */
async function bodyOf(req: Request): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    chunks.push(chunk);
    size += chunk.length;
    if (size > 10_000) throw new PayloadTooLargeException("That is too much");
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch { /* Said below. */ }
  throw new BadRequestException("That is not JSON");
}
