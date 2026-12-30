import { createServer, type IncomingMessage } from "node:http";
import { type Api, isObj, type Operation } from "../src/lib/api.ts";
import { fromInput } from "../src/lib/fill.ts";
import { misfits } from "../src/lib/fits.ts";
import { asText, isJson, isStream, samplesOf } from "../src/lib/sample.ts";

/* Answers like the API would, from the examples in the file. It keeps nothing and calls nobody. */

/** The endpoint for a path. A path without values in it comes before one with values. */
export function route(api: Api, method: string, path: string): { op: Operation; values: Record<string, string> } | { others: string[] } {
  const bases = [...new Set(["", ...api.servers.map((s) => { try { return new URL(s.url.replace(/\{[^}]+\}/g, "x"), "http://x").pathname.replace(/\/$/, ""); } catch { return ""; } })])].sort((a, b) => b.length - a.length);
  const others = new Set<string>();
  const plain = [...api.operations].filter((o) => o.kind === "endpoint").sort((a, b) => a.path.split("{").length - b.path.split("{").length);
  for (const base of bases) {
    if (base && !path.startsWith(`${base}/`)) continue;
    const rest = path.slice(base.length) || "/";
    for (const op of plain) {
      const names: string[] = [];
      const rule = new RegExp(`^${op.path.split(/(\{[^}]+\})/).map((p, i) => (i % 2 ? (names.push(p.slice(1, -1)), "([^/]+)") : p.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"))).join("")}/?$`);
      const m = rule.exec(rest);
      if (!m) continue;
      if (op.method !== method) { others.add(op.method); continue; }
      return { op, values: Object.fromEntries(names.map((n, i) => { try { return [n, decodeURIComponent(m[i + 1])]; } catch { return [n, m[i + 1]]; } })) };
    }
  }
  return { others: [...others] };
}
/** What is wrong with a request, as far as it can be seen for sure. */
export function wrongWith(api: Api, op: Operation, values: Record<string, string>, query: URLSearchParams, headers: Record<string, unknown>, body: string): string[] {
  const out: string[] = [];
  for (const p of op.params) {
    const [text, plain] = p.in === "path" ? [values[p.name], p.style === "simple"] : p.in === "query" ? [query.get(p.name) ?? undefined, true] : p.in === "header" ? [headers[p.name.toLowerCase()] as string | undefined, true] : [undefined, false];
    if (p.in === "cookie" || p.in === "querystring" || !plain || p.content) continue;
    // Lists and objects can be written in many ways.
    const spread = p.in === "query" && [...query.keys()].some((k) => k.startsWith(`${p.name}[`));
    if (text === undefined) { if (p.required && !spread && !/^(accept|content-type|authorization)$/i.test(p.name)) out.push(`${p.name} is missing (${p.in})`); continue; }
    const got = fromInput(api.root, p.schema, p.in === "query" && query.getAll(p.name).length > 1 ? JSON.stringify(query.getAll(p.name)) : text);
    if (got && "error" in got) out.push(`${p.name}: ${got.error}`);
    else if (got && typeof got.value !== "object") out.push(...misfits(api.root, p.schema, got.value, "send", p.name));
  }
  if (op.body?.required && !body && headers["transfer-encoding"] === undefined) out.push("The body is missing");
  const type = String(headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
  const media = op.body?.media.find((m) => m.type.split(";")[0].toLowerCase() === type) ?? op.body?.media.find((m) => m.type.includes("*"));
  if (body && op.body) {
    if (!media) out.push(`The Content-Type is ${type || "missing"}, and should be ${op.body.media.map((m) => m.type).join(" or ")}`);
    else if (isJson(type) && !isStream(type)) try { out.push(...misfits(api.root, media.schema, JSON.parse(body), "send")); } catch { out.push("The body is not JSON"); }
  }
  return out;
}
const MOST = 20_000_000;
async function bodyOf(req: IncomingMessage): Promise<string> {
  let [text, size] = ["", 0];
  for await (const chunk of req) { size += (chunk as Buffer).length; if (size > MOST) throw new Error("The body is too large."); text += (chunk as Buffer).toString("latin1"); }
  return Buffer.from(text, "latin1").toString("utf8");
}
export function mock(get: () => Promise<Api>, port: number, host: string, log: (line: string) => void) {
  const server = createServer((req, res) => {
    const start = Date.now();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": String(req.headers["access-control-request-headers"] ?? "*"), "access-control-allow-methods": String(req.headers["access-control-request-method"] ?? "*"), "access-control-expose-headers": "*", "access-control-allow-private-network": "true" };
    const end = (status: number, type: string | undefined, body: string | Buffer, more: Record<string, string> = {}, note = "") => {
      log(`${status} ${req.method} ${req.url} ${Date.now() - start} ms${note ? `\n    ${note}` : ""}`);
      res.writeHead(status, { ...cors, ...(type && { "content-type": type }), ...more });
      res.end(req.method === "HEAD" ? undefined : body);
    };
    const problem = (status: number, title: string, errors?: string[]) => end(status, "application/problem+json", JSON.stringify({ title, status, ...(errors && { errors }), from: "md2api mock" }, null, 2), {}, [title, ...(errors ?? [])].join("; "));
    void (async () => {
      if (req.method === "OPTIONS" && req.headers["access-control-request-method"]) { res.writeHead(204, cors); return res.end(); }
      const api = await get();
      const url = new URL(req.url ?? "/", "http://x");
      const found = route(api, req.method === "HEAD" ? "GET" : (req.method ?? "GET"), url.pathname);
      const body = await bodyOf(req);
      if (!("op" in found)) return found.others.length ? problem(405, `The file has this path only for ${found.others.join(", ")}.`) : problem(404, "The file has no such path.");
      const { op } = found;
      // "Prefer" is the header that HTTP has for this: code=404, or example=name.
      const prefer = Object.fromEntries([...String(req.headers.prefer ?? "").matchAll(/(code|example)=("[^"]*"|[^\s,;]+)/g)].map((m) => [m[1], m[2].replace(/^"|"$/g, "")]));
      const wrong = prefer.code ? [] : wrongWith(api, op, found.values, url.searchParams, req.headers, body);
      if (wrong.length) return problem(400, "This request does not fit the file.", wrong);
      const answer = prefer.code ? (op.answers.find((a) => a.status === prefer.code) ?? op.answers.find((a) => a.status.toUpperCase() === `${prefer.code[0]}XX`) ?? op.answers.find((a) => a.status === "default")) : (op.answers.find((a) => /^2/.test(a.status)) ?? op.answers.find((a) => a.status === "default") ?? op.answers[0]);
      if (!answer) return problem(501, prefer.code ? `The file has no answer ${prefer.code} here.` : "The file has no answer here.");
      const wants = String(req.headers.accept ?? "*/*");
      const media = answer.media.find((m) => wants.split(",").some((w) => w.trim().split(";")[0] === m.type)) ?? answer.media[0];
      const status = Number(prefer.code && /^\d{3}$/.test(prefer.code) ? prefer.code : answer.status.replace(/x/gi, "0")) || 200;
      const more = Object.fromEntries(answer.headers.filter((h) => !/^content-(type|length)$/i.test(h.name)).map((h) => [h.name, h.examples[0]?.value]).filter(([, v]) => typeof v === "string" || typeof v === "number").map(([k, v]) => [k, String(v).replace(/[^\t\x20-\x7e]/g, "")]));
      if (!media || status === 204 || status === 304) return end(status, undefined, "", more);
      const all = samplesOf(api.root, media, "answer");
      const one = all.find((e) => e.name === prefer.example) ?? all[0];
      let value = one?.value;
      // An example that shows another id than the one that was asked for is confusing.
      if (isObj(value) && !one?.raw && !isStream(media.type)) {
        const own = { ...value };
        for (const [k, v] of Object.entries(found.values)) {
          const key = k in own ? k : /(^|_)id$|Id$/.test(k) && "id" in own ? "id" : undefined;
          if (key && typeof own[key] !== "object") own[key] = typeof own[key] === "number" && Number.isFinite(Number(v)) ? Number(v) : v;
        }
        value = own;
      }
      const type = media.type.includes("*") ? "application/octet-stream" : media.type;
      if (value === "(file)" || value === undefined) return end(status, type, Buffer.from(value ? "This stands for a file.\n" : ""), more);
      end(status, type, asText(api.root, media, value, one?.raw), more);
    })().catch((e: Error) => { if (!res.headersSent) problem(500, e.message); });
  });
  server.listen(port, host);
  return server;
}
