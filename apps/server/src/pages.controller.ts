import crypto from "node:crypto";
import { BadRequestException, Controller, Delete, ForbiddenException, Get, HttpCode, HttpException, NotFoundException, Param, PayloadTooLargeException, Post, Query, Req, Res, ServiceUnavailableException } from "@nestjs/common";
import type { Request, Response } from "express";
import { Config } from "./config.js";
import { FIND, findTools, type HttpTool, noTool, requestOf, USE } from "./find-tool.js";
import { SharesService } from "./shares.service.js";

const DAYS = 30;
const MAX_TEXT = 200_000;
/** What goes around the text: JSON writes some characters as six. */
const MAX_BODY = MAX_TEXT * 2;

/** What an AI tool needs that the website has: its text about the file format, and how often someone may make a page. */
export abstract class Tools {
  abstract format(): Promise<string>;
  /** What is in /utcp.json: the tools of the products that work over HTTP, without a login. */
  abstract manual(): Promise<HttpTool[]>;
  /** Asks the product that a tool belongs to. */
  abstract ask(request: globalThis.Request): Promise<globalThis.Response>;
  /** Null where nothing counts the requests. Then no pages are made. */
  abstract readonly limit: { limit(of: { key: string }): Promise<{ success: boolean }> } | null;
}

interface Made {
  url: string;
  title: string;
  /** When the page is deleted. */
  expires: string;
  /** With DELETE, it is deleted at once. */
  remove: string;
}

const LATEST = "2025-06-18";
const VERSIONS = [LATEST, "2025-03-26", "2024-11-05"];
const TOOLS = [
  {
    name: "get_file_format",
    title: "Read how to write a page",
    description: "How to write one Markdown file that holds an explanation, its diagrams and its slides, with a complete example. Read this before make_page.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "make_page",
    title: "Make a page with a link",
    description: `Puts a Markdown file on the web as a page with diagrams, slides and a spoken tour, and returns its link. Use it when someone wants to learn or understand something, or asks for a document, an architecture or a talk. Everyone who has the link can read the page, so leave out secrets and private data, or ask first. It is deleted after ${DAYS} days.`,
    inputSchema: { type: "object", properties: { markdown: { type: "string", description: "The complete file, as get_file_format describes it" } }, required: ["markdown"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

/** These two are tools of their own here. */
const OWN = ["get_file_format", "make_page"];
const MORE = [
  { ...FIND, description: "Finds a tool of md2docs, md2slides or md2arch, and says what it needs: the syntax of documents, slides and diagrams, ready-made slides, names of icons, and checking slides. Then call it with use_tool." },
  { ...USE, description: "Uses a tool that find_tool named. All of them only read and check: nothing is stored.", annotations: { readOnlyHint: true, openWorldHint: false } },
];

/** Pages for people who asked an AI to explain something. They need no login, so they are small, few at a time, and end by themselves. */
@Controller("api")
export class PagesController {
  constructor(
    private readonly config: Config,
    private readonly shares: SharesService,
    private readonly tools: Tools,
  ) {}

  /** The file itself, or JSON with `markdown`. */
  @Post("pages")
  @HttpCode(201)
  async create(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<Made> {
    res.setHeader("cache-control", "no-store");
    this.notFromElsewhere(req);
    const body = await textOf(req);
    return this.make(req.headers["content-type"]?.includes("json") ? parse(body)?.markdown : body, req);
  }

  @Delete("pages/:id")
  async end(@Param("id") id: string, @Query("key") key: unknown, @Req() req: Request) {
    this.notFromElsewhere(req);
    const good = Buffer.from(this.keyOf(id));
    const given = Buffer.from(String(key));
    if (good.length !== given.length || !crypto.timingSafeEqual(good, given)) throw new NotFoundException("There is no such page");
    await this.shares.file(id).end();
    return { ok: true };
  }

  /** The same for clients of the Model Context Protocol. Nothing is kept between requests. */
  @Post("mcp")
  @HttpCode(200)
  async mcp(@Req() req: Request, @Res() res: Response) {
    res.setHeader("cache-control", "no-store");
    this.notFromElsewhere(req);
    const ask = parse(await textOf(req));
    const id = ask?.id;
    const answer = (more: object) => res.json({ jsonrpc: "2.0", id: id ?? null, ...more });
    if (ask?.jsonrpc !== "2.0" || typeof ask.method !== "string") return answer({ error: { code: -32600, message: "That is not a request" } });
    // Something it only wants to tell.
    if (id === undefined) return res.status(202).end();
    const params = (ask.params ?? {}) as Record<string, unknown>;
    switch (ask.method) {
      case "initialize":
        return answer({ result: {
          protocolVersion: VERSIONS.includes(params.protocolVersion as string) ? params.protocolVersion : LATEST,
          capabilities: { tools: {} },
          serverInfo: { name: "md2magic", title: "Md2Magic", version: "1.0.0" },
          instructions: "When someone wants to understand something, write it as one Md2Magic file and give them the link of the page: get_file_format first, then make_page. For all other tools of Md2Magic, ask find_tool, then call use_tool.",
        } });
      case "ping":
        return answer({ result: {} });
      case "tools/list":
        return answer({ result: { tools: [...TOOLS, ...MORE] } });
      case "tools/call": {
        const said = (text: string, isError = false) => answer({ result: { content: [{ type: "text", text }], isError } });
        if (params.name === "get_file_format") return said(await this.tools.format());
        const given = (params.arguments ?? {}) as Record<string, unknown>;
        if (params.name === "find_tool" || params.name === "use_tool") {
          const tools = (await this.tools.manual()).filter((t) => !OWN.includes(t.name));
          if (params.name === "find_tool") return said(findTools(tools, given.query));
          const tool = tools.find((t) => t.name === given.name);
          if (!tool) return said(noTool(tools, given.name), true);
          const { arguments: args = {} } = given;
          if (typeof args !== "object" || args === null || Array.isArray(args)) return said("`arguments` has to be an object", true);
          try {
            const got = await this.tools.ask(requestOf(tool, args as Record<string, unknown>));
            return said(await got.text(), !got.ok);
          } catch {
            return said("That product is not answering right now. Try again in a minute.", true);
          }
        }
        if (params.name !== "make_page") return answer({ error: { code: -32602, message: "There is no such tool" } });
        try {
          const made = await this.make((params.arguments as { markdown?: unknown } | undefined)?.markdown, req);
          return said(`${made.url}\n\n"${made.title}" can be read there by everyone who has the link, until ${made.expires.slice(0, 10)}.`);
        } catch (err) {
          if (err instanceof HttpException) return said(err.message, true);
          throw err;
        }
      }
      default:
        return answer({ error: { code: -32601, message: "There is no such method" } });
    }
  }

  /** It never sends anything on its own, which clients find out by asking. */
  @Get("mcp")
  @HttpCode(405)
  none(@Res({ passthrough: true }) res: Response) {
    res.setHeader("allow", "POST");
    return { message: "This is the MCP server of Md2Magic, not a page. Add this address to your AI tool as a connector: https://md2magic.cybertechmind.com/docs/ai-tools" };
  }

  private async make(markdown: unknown, req: Request): Promise<Made> {
    if (typeof markdown !== "string" || !markdown.trim()) throw new BadRequestException("Send the Markdown of the page");
    if (Buffer.byteLength(markdown) > MAX_TEXT) throw new PayloadTooLargeException(`This is too long for a page: it can hold ${MAX_TEXT / 1000} KB of text`);
    const heading = /^ {0,3}#{1,2}[ \t]+(.+)$/m.exec(markdown)?.[1];
    if (!heading) throw new BadRequestException("The file needs a title, such as: # How DNS works");
    if (!this.tools.limit) throw new ServiceUnavailableException("Pages can't be made here");
    const { success } = await this.tools.limit.limit({ key: String(req.headers["cf-connecting-ip"] ?? "") });
    if (!success) throw new HttpException("Those were many pages in a short time. Try again in a minute.", 429);

    const id = crypto.randomBytes(16).toString("base64url");
    const now = Date.now();
    const expires = now + DAYS * 86_400_000;
    const title = heading.replace(/[*`]/g, "").trim().slice(0, 200);
    const app = /^\uFEFF?---\r?\n(?:(?!---).*\r?\n)*?app:[ \t]*["']?md2slides/.test(markdown) ? "slides" : "docs";
    await this.shares.file(id).write(id, { title, file: "page.md", app, text: markdown, updated: now, until: expires }, expires, null);
    return { url: `${this.config.origin}/s/${id}`, title, expires: new Date(expires).toISOString(), remove: `${this.config.origin}/api/pages/${id}?key=${this.keyOf(id)}` };
  }

  /** Only whoever made a page gets this, and nothing has to be stored for it. */
  private keyOf(id: string) {
    return crypto.createHmac("sha256", `page:${this.config.sessionSecret}`).update(id).digest("base64url").slice(0, 32);
  }

  /** Programs send no origin. A website of someone else may not make pages with the browsers of its visitors. */
  private notFromElsewhere(req: Request) {
    if (req.headers.origin && req.headers.origin !== this.config.origin) throw new ForbiddenException("Wrong origin");
  }
}

function parse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function textOf(req: Request) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    chunks.push(chunk);
    size += chunk.length;
    if (size > MAX_BODY) throw new PayloadTooLargeException("That is too much");
  }
  return Buffer.concat(chunks).toString("utf8");
}
