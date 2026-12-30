import { randomBytes } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, readFileSync, watch } from "node:fs";
import { mkdir, mkdtemp, rename, rm, stat, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage } from "node:http";
import { homedir, platform, tmpdir } from "node:os";
import { spawn, type ChildProcess } from "node:child_process";
import { basename, dirname, extname, join, normalize, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { Say, WEB } from "./files.ts";

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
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
const OWN = /\.(png|jpe?g|webp|gif|avif|svg)$/i;
/** What a file can take a part of. It is only read. */
const PARTS = /\.(md|markdown|dbml)$/i;
export interface News { done?: boolean; error?: string }
const html = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Serves the app and one file, only to this computer. `out` is the folder where the images go. */
export async function serve(file: string, { port = 0, out, news, made }: { port?: number; out?: string; news?: (n: News) => void; made?: (path: string) => void } = {}) {
  const token = randomBytes(24).toString("base64url");
  // The headers of the website, which also say what the page may do.
  const headers = Object.fromEntries(readFileSync(`${WEB}_headers`, "utf8").split("\n").slice(1).filter((l) => l.startsWith("  ") && !/cache/i.test(l)).map((l) => { const [k, ...v] = l.trim().split(": "); return [k, v.join(": ")]; }));
  const text = async (r: IncomingMessage) => { const all: Buffer[] = []; for await (const c of r) all.push(c as Buffer); return Buffer.concat(all).toString("utf8"); };
  const server = createServer((req, res) => void (async () => {
    const at = (server.address() as { port: number }).port;
    // Another website can point its name to this computer. It can't send this Host, and it doesn't have the token.
    if (![`localhost:${at}`, `127.0.0.1:${at}`].includes(req.headers.host ?? "")) return res.writeHead(403).end();
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname.startsWith("/_doc/")) {
      if ((req.headers["x-md2image"] ?? url.searchParams.get("token")) !== token) return res.writeHead(403).end();
      const what = `${req.method} ${url.pathname.slice(6)}`;
      if (what === "GET text") return res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }).end(readFileSync(file));
      if (what === "PUT text" && !out) { await writeFile(file, await text(req)); return res.writeHead(204).end(); }
      if (url.pathname === "/_doc/own") {
        // Only names of pictures in the folder of the file, and to read them, only what the file names.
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
      if (what === "PUT image" && out) {
        const name = url.searchParams.get("name") ?? "";
        if (!/^[\p{L}\p{N}-]+\.(png|jpg|webp|pdf)$/u.test(name)) return res.writeHead(400).end();
        // Under another name first, so that an image is never half there.
        const path = join(out, name);
        const part = `${path}.part`;
        try { await pipeline(req, createWriteStream(part)); await rename(part, path); } catch (e) { await rm(part, { force: true }); throw e; }
        made?.(path);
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
    res.end(readFileSync(path, "utf8").replace("<head>", `<head><meta name="md2image-token" content="${token}" data-file="${html(basename(file))}"${out ? ' data-make="true"' : ""}>`));
  })().catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); }));
  await new Promise<void>((done, fail) => server.once("error", (e: NodeJS.ErrnoException) => fail(e.code === "EADDRINUSE" ? new Say(`Port ${port} is taken. Try --port 0`) : e)).listen(port, "127.0.0.1", done));
  return { url: `http://localhost:${(server.address() as { port: number }).port}/`, close: () => { server.closeAllConnections(); server.close(); } };
}

export function show(url: string) {
  const [cmd, args] = platform() === "darwin" ? ["open", [url]] : platform() === "win32" ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  spawn(cmd, args as string[], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

function chrome(): string {
  const mine = process.env.MD2IMAGE_CHROME;
  if (mine) return mine;
  const { PROGRAMFILES: a, "PROGRAMFILES(X86)": b, LOCALAPPDATA: c, PATH = "" } = process.env;
  const all = platform() === "darwin"
    ? ["Google Chrome", "Microsoft Edge", "Chromium", "Brave Browser"].flatMap((n) => ["/Applications", `${homedir()}/Applications`].map((d) => `${d}/${n}.app/Contents/MacOS/${n}`))
    : platform() === "win32" ? [a, b, c].filter(Boolean).flatMap((d) => [`${d}\\Google\\Chrome\\Application\\chrome.exe`, `${d}\\Microsoft\\Edge\\Application\\msedge.exe`])
    : ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"].flatMap((n) => PATH.split(":").map((d) => join(d, n)));
  const found = all.find((p) => existsSync(p));
  if (!found) throw new Say("Making images needs Chrome or Edge on this computer. If it is in another place, put its path into MD2IMAGE_CHROME.");
  return found;
}

export const folderFor = (file: string) => file.replace(/\.[^./\\]+$/, "") + "-images";
/** Makes the images with a browser that has no window. It is the same page that people use, so they are the same images. */
export async function make(file: string, folder: string, signal?: AbortSignal): Promise<string[]> {
  const cmd = chrome();
  const out = resolve(folder);
  await mkdir(out, { recursive: true });
  // Its own place each time, so that two can run beside each other.
  const home = await mkdtemp(join(tmpdir(), "md2image-"));
  const all: string[] = [];
  let browser: ChildProcess | undefined;
  let quiet: NodeJS.Timeout | undefined;
  let site: Awaited<ReturnType<typeof serve>> | undefined;
  try {
    await new Promise<void>((done, fail) => {
      const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => fail(new Say("Nothing has happened for two minutes, so it was stopped. Are you online? Diagrams and slides need it.")), 120_000); };
      alive();
      signal?.addEventListener("abort", () => fail(new Say("Stopped.")), { once: true });
      serve(file, { out, made: (path) => { alive(); all.push(path); }, news: (n) => { if (n.error) fail(new Say(n.error)); else if (n.done) done(); } }).then((s) => {
        site = s;
        browser = spawn(cmd, ["--headless=new", `--user-data-dir=${home}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--window-size=1280,900", s.url], { stdio: "ignore" });
        browser.on("error", () => fail(new Say(`The browser did not start: ${cmd}`)));
        browser.on("exit", () => fail(new Say("The browser closed before the images were done.")));
      }, fail);
    });
    return all;
  } finally {
    clearTimeout(quiet);
    if (browser && browser.exitCode === null) await new Promise((gone) => { browser!.once("exit", gone); browser!.kill(); setTimeout(gone, 3000).unref(); });
    site?.close();
    await rm(home, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  }
}
