// md2docs is a static site plus a small Cloudflare Worker (products/docs/worker/index.js).
// This runs that Worker, unchanged, on plain Node.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import worker from "../products/docs/worker/index.js";

const root = path.resolve(import.meta.dirname, "../products/docs/out");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".ttf": "font/ttf", ".wasm": "application/wasm", ".mp4": "video/mp4",
};

/** The file for an address, like Cloudflare's "auto-trailing-slash"; unknown pages get the app itself. */
async function find(pathname) {
  let name;
  try {
    name = path.join(root, decodeURIComponent(pathname));
  } catch {
    return null;
  }
  if (name !== root && !name.startsWith(root + path.sep)) return null;
  for (const file of [name, `${name.replace(/\/$/, "")}.html`, path.join(name, "index.html")]) {
    const s = await stat(file).catch(() => null);
    if (s?.isFile()) return { file, size: s.size };
  }
  if (pathname.startsWith("/_next/")) return null;
  const file = path.join(root, "index.html");
  return { file, size: (await stat(file)).size };
}

async function asset(req, res, pathname) {
  const found = req.method === "GET" || req.method === "HEAD" ? await find(pathname) : null;
  if (!found) return res.writeHead(404).end("Not found");
  res.writeHead(200, {
    "content-type": TYPES[path.extname(found.file)] ?? "application/octet-stream",
    "content-length": found.size,
    "cache-control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache",
  });
  if (req.method === "HEAD") return res.end();
  await pipeline(createReadStream(found.file), res);
}

async function api(req, res, url) {
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const headers = Object.entries(req.headers).filter(([k, v]) => typeof v === "string" && k !== "connection");
  const reply = await worker.fetch(new Request(url, { method: req.method, headers, ...(hasBody ? { body: Readable.toWeb(req), duplex: "half" } : {}) }), process.env);
  res.statusCode = reply.status;
  for (const [k, v] of reply.headers) if (k !== "set-cookie") res.setHeader(k, v);
  const cookies = reply.headers.getSetCookie();
  if (cookies.length) res.setHeader("set-cookie", cookies);
  if (reply.body) await pipeline(Readable.fromWeb(reply.body), res);
  else res.end();
}

const server = http.createServer(async (req, res) => {
  try {
    // The Worker compares the Origin header with its own address, so it has to be the public one.
    const url = new URL(req.url, `${req.headers["x-forwarded-proto"] ?? "http"}://${req.headers.host}`);
    await (url.pathname.startsWith("/api/") ? api(req, res, url) : asset(req, res, url.pathname));
  } catch (err) {
    if (err?.code !== "ERR_STREAM_PREMATURE_CLOSE") console.error(err);
    if (res.headersSent) res.destroy();
    else res.writeHead(500).end("Something went wrong");
  }
});
server.listen(Number(process.env.PORT || 3101), "127.0.0.1");
