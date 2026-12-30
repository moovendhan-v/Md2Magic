import { randomBytes } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, readFileSync, watch } from "node:fs";
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage } from "node:http";
import { homedir, platform } from "node:os";
import { spawn, type ChildProcess } from "node:child_process";
import { basename, dirname, extname, join, normalize, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { at as versionAt, commits, Say, WEB } from "./files.ts";

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ogg": "audio/ogg", ".wasm": "application/wasm" };
/** Whether a file names another one, or names a Markdown file that does. */
function names(file: string, name: string): boolean {
  const text = readFileSync(file, "utf8");
  if (text.includes(name)) return true;
  return [...text.matchAll(/\]\(\s*<?([^()<>#\\:]+\.(?:md|markdown))/gi)].some(([, deck]) => {
    const at = deck.trim().split("/");
    if (at.some((p) => !p || p.startsWith("."))) return false;
    const folder = at.slice(0, -1).map((p) => `${p}/`).join("");
    const path = join(dirname(file), ...at);
    return name.startsWith(folder) && existsSync(path) && readFileSync(path, "utf8").includes(name.slice(folder.length));
  });
}
const OWN = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|png|jpe?g|webp|gif|avif|svg|mp4|webm|mov|m4v)$/i;
/** What a file can take a part of. It is only read. */
const PARTS = /\.(md|markdown|ya?ml|json|dbml)$/i;
export interface News { done?: boolean; error?: string; video?: number; voice?: number; of?: number; loading?: number | null; srt?: string }
/** `srt`: also the subtitles as a file beside the video. `plain`: none in the picture. */
export interface Extra { srt?: boolean; plain?: boolean }
export const srtFor = (out: string) => out.replace(/\.mp4$/i, ".srt");
const html = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Serves the app and one file, only to this computer. `out` is where a video goes. */
export async function serve(file: string, { port = 0, out, news, extra = {} }: { port?: number; out?: string; news?: (n: News) => void; extra?: Extra } = {}) {
  const token = randomBytes(24).toString("base64url");
  // The headers of the website, which also say what the page may do.
  const headers = Object.fromEntries(readFileSync(`${WEB}_headers`, "utf8").split("\n").slice(1).filter((l) => l.startsWith("  ") && !/cache/i.test(l)).map((l) => { const [k, ...v] = l.trim().split(": "); return [k, v.join(": ")]; }));
  const text = async (r: IncomingMessage) => { const all: Buffer[] = []; for await (const c of r) all.push(c as Buffer); return Buffer.concat(all).toString("utf8"); };
  const server = createServer((req, res) => void (async () => {
    const at = (server.address() as { port: number }).port;
    // Another website can point its name to this computer. It can't send this Host, and it doesn't have the token.
    if (![`localhost:${at}`, `127.0.0.1:${at}`].includes(req.headers.host ?? "")) return res.writeHead(403).end();
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname.startsWith("/_film/")) {
      if ((req.headers["x-md2video"] ?? url.searchParams.get("token")) !== token) return res.writeHead(403).end();
      const what = `${req.method} ${url.pathname.slice(7)}`;
      if (what === "GET text") return res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }).end(readFileSync(file));
      const json = { "Content-Type": "application/json", "Cache-Control": "no-store" };
      if (what === "GET versions") return res.writeHead(200, json).end(JSON.stringify(commits(file)));
      if (what === "GET version") return res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(versionAt(file, url.searchParams.get("id") ?? ""));
      if (what === "PUT text" && !out) { await writeFile(file, await text(req)); return res.writeHead(204).end(); }
      if (url.pathname === "/_film/own") {
        // Only names of sounds, pictures and videos in the folder of the film, and to read them, only what the film names.
        const name = url.searchParams.get("name") ?? "";
        const parts = name.split("/");
        if (parts.some((p) => !p || p.startsWith(".")) || /[\\\0:]/.test(name) || !(OWN.test(name) || (req.method === "GET" && PARTS.test(name)))) return res.writeHead(400).end();
        const path = join(dirname(file), ...parts);
        if (req.method === "GET") {
          if (!names(file, name) || !(await stat(path).catch(() => null))?.isFile()) return res.writeHead(404).end();
          return createReadStream(path).pipe(res.writeHead(200, { "Content-Type": "application/octet-stream", "Cache-Control": "no-store" }));
        }
        if (req.method === "PUT" && !out && parts.length === 1) {
          const part = `${path}.part`;
          try {
            await pipeline(req, createWriteStream(part));
            // The same file again is no other file.
            if (existsSync(path)) { if (!readFileSync(path).equals(readFileSync(part))) return res.writeHead(409).end(); } else await rename(part, path);
          } finally { await rm(part, { force: true }); }
          return res.writeHead(204).end();
        }
      }
      if (what === "POST news") { news?.(JSON.parse(await text(req))); return res.writeHead(204).end(); }
      if (what === "PUT video" && out) {
        // Under another name first, so that a video is never half there.
        const part = `${out}.part`;
        try { await pipeline(req, createWriteStream(part)); await rename(part, out); } catch (e) { await rm(part, { force: true }); throw e; }
        return res.writeHead(204).end();
      }
      if (what === "GET events") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" }).write(":\n\n");
        // The folder and not the file: many editors write a new file in the place of the old one.
        let timer: NodeJS.Timeout;
        const eye = watch(dirname(file), (_, name) => { if (!name || name === basename(file)) { clearTimeout(timer); timer = setTimeout(() => existsSync(file) && res.write("data: 1\n\n"), 60); } });
        return res.on("close", () => eye.close());
      }
      return res.writeHead(404).end();
    }
    const path = normalize(join(WEB, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname)));
    if (!path.startsWith(normalize(WEB).replace(/[/\\]$/, "") + sep) || !(await stat(path).catch(() => null))?.isFile()) return res.writeHead(404).end();
    res.writeHead(200, { ...headers, "Content-Type": TYPES[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    if (!path.endsWith("index.html")) return createReadStream(path).pipe(res);
    res.end(readFileSync(path, "utf8").replace("<head>", `<head><meta name="md2video-token" content="${token}" data-file="${html(basename(file))}"${out ? ' data-make="true"' : ""}${extra.srt ? ' data-srt="true"' : ""}${extra.plain ? ' data-plain="true"' : ""}>`));
  })().catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); }));
  await new Promise<void>((done, fail) => server.once("error", (e: NodeJS.ErrnoException) => fail(e.code === "EADDRINUSE" ? new Say(`Port ${port} is taken. Try --port 0`) : e)).listen(port, "127.0.0.1", done));
  return { url: `http://localhost:${(server.address() as { port: number }).port}/`, close: () => { server.closeAllConnections(); server.close(); } };
}

export function show(url: string) {
  const [cmd, args] = platform() === "darwin" ? ["open", [url]] : platform() === "win32" ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  spawn(cmd, args as string[], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

function chrome(): string {
  const mine = process.env.MD2VIDEO_CHROME;
  if (mine) return mine;
  const { PROGRAMFILES: a, "PROGRAMFILES(X86)": b, LOCALAPPDATA: c, PATH = "" } = process.env;
  const all = platform() === "darwin"
    ? ["Google Chrome", "Microsoft Edge", "Chromium", "Brave Browser"].flatMap((n) => ["/Applications", `${homedir()}/Applications`].map((d) => `${d}/${n}.app/Contents/MacOS/${n}`))
    : platform() === "win32" ? [a, b, c].filter(Boolean).flatMap((d) => [`${d}\\Google\\Chrome\\Application\\chrome.exe`, `${d}\\Microsoft\\Edge\\Application\\msedge.exe`])
    : ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"].flatMap((n) => PATH.split(":").map((d) => join(d, n)));
  const found = all.find((p) => existsSync(p));
  if (!found) throw new Say("Making a video needs Chrome or Edge on this computer. If it is in another place, put its path into MD2VIDEO_CHROME.");
  return found;
}

/** Makes the MP4 with a browser that has no window. It is the same page that people use, so it is the same film. */
export async function make(file: string, out: string, say: (n: News) => void, signal?: AbortSignal, extra: Extra = {}): Promise<void> {
  const cmd = chrome();
  // The voice stays here, so that its 90 MB are loaded only once.
  const home = join(platform() === "win32" ? process.env.LOCALAPPDATA ?? homedir() : platform() === "darwin" ? join(homedir(), "Library/Caches") : process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "md2video", "browser");
  await mkdir(home, { recursive: true });
  let browser: ChildProcess | undefined;
  let quiet: NodeJS.Timeout | undefined;
  let site: Awaited<ReturnType<typeof serve>> | undefined;
  try {
    await new Promise<void>((done, fail) => {
      const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => fail(new Say("Nothing has happened for four minutes, so it was stopped. Are you online? The voice, diagrams and slides need it.")), 240_000); };
      alive();
      signal?.addEventListener("abort", () => fail(new Say("Stopped.")), { once: true });
      serve(file, { out, extra, news: (n) => { alive(); if (n.error) fail(new Say(n.error)); else if (n.srt !== undefined) writeFile(srtFor(out), n.srt).catch(fail); else if (n.done) done(); else say(n); } }).then((s) => {
        site = s;
        browser = spawn(cmd, ["--headless=new", `--user-data-dir=${home}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--window-size=1280,900", s.url], { stdio: "ignore" });
        browser.on("error", () => fail(new Say(`The browser did not start: ${cmd}`)));
        browser.on("exit", () => fail(new Say("The browser closed before the video was done. If another film is being made, wait for it.")));
      }, fail);
    });
  } finally {
    clearTimeout(quiet);
    browser?.kill();
    site?.close();
  }
}
