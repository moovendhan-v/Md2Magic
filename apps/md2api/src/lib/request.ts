import { type Api, isObj, type Media, type Need, type Obj, type Operation, type Param, type Scheme, type Server } from "./api.ts";
import { asText, isJson, paramSample, samplesOf } from "./sample.ts";

/* A request from the values that somebody filled in: how each kind of parameter gets into the address, the headers and the body. */

export type Part = { name: string; value: string; type?: string } | { name: string; file: string; type?: string };
export type Payload = { as: "text"; type: string; text: string } | { as: "form"; fields: [string, string][] } | { as: "parts"; parts: Part[]; type: string } | { as: "file"; type: string; name: string };
export interface Request { method: string; url: string; headers: [string, string][]; body?: Payload }

const str = (v: unknown) => (typeof v === "string" ? v : v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
/** Leaves the signs that have a meaning in an address, and what is already encoded. */
const loose = (s: string) => encodeURI(s).replace(/%25([0-9a-f]{2})/gi, "%$1").replace(/%5B/gi, "[").replace(/%5D/gi, "]").replace(/[#]/g, "%23");

/** The pairs of a query, by the rules of OpenAPI: form, spaceDelimited, pipeDelimited and deepObject. */
export function pairs(name: string, value: unknown, p: { style?: string; explode?: boolean; reserved?: boolean; content?: string }): [string, string][] {
  const e = p.reserved ? loose : enc;
  const n = enc(name);
  if (p.content) return [[n, e(isJson(p.content) ? JSON.stringify(value) : str(value))]];
  if (Array.isArray(value)) {
    if (!value.length) return [];
    if (p.explode && p.style !== "deepObject") return value.map((v) => [n, e(str(v))]);
    if (p.style === "deepObject") return value.map((v, i) => [`${n}[${i}]`, e(str(v))]);
    return [[n, value.map((v) => e(str(v))).join(p.style === "spaceDelimited" ? "%20" : p.style === "pipeDelimited" ? "%7C" : ",")]];
  }
  if (isObj(value)) {
    if (p.style === "deepObject") {
      const deep = (path: string, v: unknown): [string, string][] => (Array.isArray(v) ? v.map((x) => [path, e(str(x))]) : isObj(v) ? Object.entries(v).flatMap(([k, x]) => deep(`${path}[${enc(k)}]`, x)) : [[path, e(str(v))]]);
      return Object.entries(value).filter(([, v]) => v !== undefined).flatMap(([k, v]) => deep(`${n}[${enc(k)}]`, v));
    }
    if (p.explode) return Object.entries(value).map(([k, v]) => [enc(k), e(str(v))]);
    return [[n, Object.entries(value).flatMap(([k, v]) => [enc(k), e(str(v))]).join(p.style === "spaceDelimited" ? "%20" : p.style === "pipeDelimited" ? "%7C" : ",")]];
  }
  return [[n, e(str(value))]];
}
/** One value in the path: simple, label or matrix. */
export function inPath(name: string, value: unknown, p: { style?: string; explode?: boolean; reserved?: boolean }): string {
  const e = p.reserved ? loose : enc;
  const [start, sep] = p.style === "label" ? [".", p.explode ? "." : ","] : p.style === "matrix" ? [";", p.explode ? ";" : ","] : ["", ","];
  const key = p.style === "matrix" ? `${name}=` : "";
  if (Array.isArray(value)) return p.style === "matrix" && p.explode ? value.map((v) => `;${name}=${e(str(v))}`).join("") : start + key + value.map((v) => e(str(v))).join(sep);
  if (isObj(value)) return p.explode ? start + Object.entries(value).map(([k, v]) => `${enc(k)}=${e(str(v))}`).join(sep) : start + key + Object.entries(value).flatMap(([k, v]) => [enc(k), e(str(v))]).join(",");
  return start + key + e(str(value));
}
/** In a header, nothing is encoded. A line break would start another header. */
function inHeader(value: unknown, explode: boolean): string {
  const s = Array.isArray(value) ? value.map(str).join(",") : isObj(value) ? Object.entries(value).map(([k, v]) => (explode ? `${k}=${str(v)}` : `${k},${str(v)}`)).join(",") : str(value);
  return s.replace(/[\r\n]+/g, " ");
}

/** The address of a server, with its variables filled in. `from` is where the file is, for an address without a host. */
export function serverUrl(s: Server, values: Record<string, string> = {}, from?: string): string {
  const url = s.url.replace(/\{([^}]+)\}/g, (_, n) => values[n] || s.variables[n]?.default || `{${n}}`);
  if (/^[a-z][\w+.-]*:\/\//i.test(url)) return url.replace(/\/+$/, "");
  if (url.startsWith("//")) return `https:${url}`.replace(/\/+$/, "");
  if (from) try { return new URL(url, from).href.replace(/\/+$/, ""); } catch { /* It stays as it is. */ }
  return url.replace(/\/+$/, "");
}

/** The keys and tokens somebody typed in, by the name of the scheme. For "basic" it is "name:password". */
export type Keys = Record<string, string>;
const base64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
export function login(schemes: Scheme[], need: Need[], keys: Keys, shown = false): { headers: [string, string][]; query: [string, string][]; cookies: [string, string][] } {
  const out = { headers: [] as [string, string][], query: [] as [string, string][], cookies: [] as [string, string][] };
  for (const { scheme } of need) {
    const s = schemes.find((x) => x.id === scheme);
    if (!s) continue;
    const key = keys[scheme];
    if (!key && !shown) continue;
    if (s.type === "apiKey" && s.name) (s.in === "query" ? out.query : s.in === "cookie" ? out.cookies : out.headers).push([s.name, key || "YOUR_KEY"]);
    else if (s.type === "http" && s.scheme === "basic") out.headers.push(["Authorization", `Basic ${key ? base64(key) : "NAME_AND_PASSWORD"}`]);
    else if (s.type === "http" && s.scheme && s.scheme !== "bearer") out.headers.push(["Authorization", `${s.scheme.charAt(0).toUpperCase()}${s.scheme.slice(1)} ${key || "YOUR_KEY"}`]);
    else if (s.type === "http" || s.type === "oauth2" || s.type === "openIdConnect") out.headers.push(["Authorization", `Bearer ${key || "YOUR_TOKEN"}`]);
  }
  return out;
}

export interface Filled { params: Map<Param, unknown>; body?: Payload; accept?: string; login?: ReturnType<typeof login>; server: string }
export function build(o: Operation, f: Filled): Request {
  let path = o.path;
  const query: [string, string][] = [];
  let whole = "";
  const headers: [string, string][] = [];
  const cookies: string[] = [];
  for (const [p, v] of f.params) {
    if (v === undefined) continue;
    if (p.in === "path") path = path.replaceAll(`{${p.name}}`, () => p.content ? enc(JSON.stringify(v)) : inPath(p.name, v, p));
    else if (p.in === "query") query.push(...pairs(p.name, v, p));
    else if (p.in === "querystring") whole = isJson(p.content ?? "") ? enc(JSON.stringify(v)) : isObj(v) ? Object.entries(v).flatMap(([k, x]) => pairs(k, x, { explode: true })).map((x) => x.join("=")).join("&") : loose(str(v));
    else if (p.in === "header") { if (!/^(content-type|accept|authorization)$/i.test(p.name)) headers.push([p.name, p.content ? JSON.stringify(v) : inHeader(v, p.explode)]); }
    // Several cookies are in one header, with "; " between them.
    else cookies.push(...pairs(p.name, v, { ...p, reserved: false }).map(([k, x]) => `${k}=${x}`));
  }
  for (const [k, v] of f.login?.query ?? []) query.push([enc(k), enc(v)]);
  for (const [k, v] of f.login?.cookies ?? []) cookies.push(`${enc(k)}=${enc(v)}`);
  const q = [whole, ...query.map(([k, v]) => `${k}=${v}`)].filter(Boolean).join("&");
  const type = f.body?.as === "text" || f.body?.as === "file" ? f.body.type : f.body?.as === "form" ? "application/x-www-form-urlencoded" : undefined;
  return {
    method: o.method, url: `${f.server}${path.startsWith("/") ? "" : "/"}${path}${q ? `${path.includes("?") ? "&" : "?"}${q}` : ""}`,
    headers: [...(f.accept ? [["Accept", f.accept] as [string, string]] : []), ...(type ? [["Content-Type", type] as [string, string]] : []), ...(f.login?.headers ?? []), ...headers, ...(cookies.length ? [["Cookie", cookies.join("; ")] as [string, string]] : [])], body: f.body,
  };
}

export const isForm = (type: string) => /x-www-form-urlencoded/i.test(type);
export const isParts = (type: string) => /^multipart\//i.test(type);
/** The body for a media type, from a value or from text. */
export function payload(root: Obj, media: Media, value: unknown, raw = false): Payload {
  if (isForm(media.type) && isObj(value)) return { as: "form", fields: Object.entries(value).flatMap(([k, v]) => { const e = media.parts[k]; return pairs(k, v, { style: e?.style ?? "form", explode: e?.explode ?? true, content: e?.type && isJson(e.type) ? e.type : undefined }).map(([a, b]) => [decodeURIComponent(a), decodeURIComponent(b)] as [string, string]); }) };
  if (isParts(media.type) && isObj(value)) return { as: "parts", type: media.type, parts: Object.entries(value).flatMap(([name, v]): Part[] => (Array.isArray(v) ? v : [v]).map((x) => (x === "(file)" ? { name, file: `${name}.bin`, type: media.parts[name]?.type } : { name, value: str(x), type: media.parts[name]?.type ?? (typeof x === "object" && x ? "application/json" : undefined) }))) };
  if (value === "(file)") return { as: "file", type: media.type, name: "file.bin" };
  return { as: "text", type: media.type, text: asText(root, media, value, raw) };
}
/** The request that is shown beside an endpoint: what is needed, with examples. */
export function shownRequest(api: Api, o: Operation, server: string, pick: { media?: Media; example?: number } = {}): Request {
  const media = pick.media ?? o.body?.media[0];
  const sample = media && samplesOf(api.root, media, "send")[pick.example ?? 0];
  const need = o.needs.find((n) => n.length) ?? [];
  const accept = o.answers.find((a) => /^2/.test(a.status))?.media[0]?.type;
  return build(o, { server, params: new Map(o.params.filter((p) => p.required || p.examples.length).map((p) => [p, paramSample(api.root, p)])), accept, login: login(api.schemes, need, {}, true), body: media && sample ? payload(api.root, media, sample.value, sample.raw) : undefined });
}
