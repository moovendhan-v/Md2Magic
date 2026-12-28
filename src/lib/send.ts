import { program, sendThere } from "./host.ts";
import type { Request as Asked } from "./request.ts";

/* Sends a request from the browser, straight to the API. Nothing goes through a server of ours. */

export interface Reply { status: number; words: string; ms: number; headers: [string, string][]; type: string; text?: string; blob?: Blob; size: number; cut?: boolean; from?: string }
export const MOST_SHOWN = 1_000_000;

/** What a browser never lets a page send. */
export function cannot(r: Asked): string | undefined {
  const inside = program() !== undefined;
  if (/^(TRACE|CONNECT|TRACK)$/i.test(r.method)) return `${inside ? "This" : "A browser"} does not send ${r.method}. Copy the cURL command instead.`;
  if (!/^https?:\/\//i.test(r.url)) return "This API does not say where its server is. Write its address into “Server”.";
  if (r.body && /^(GET|HEAD)$/i.test(r.method)) return `${inside ? "This" : "A browser"} does not send a body with ${r.method}. Copy the cURL command instead.`;
  if (!inside && typeof location !== "undefined" && location.protocol === "https:" && /^http:\/\//i.test(r.url) && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/?#]|$)/i.test(r.url)) return "This server has no https, and a browser does not allow that from a secure page. Copy the cURL command instead.";
  return undefined;
}
type Came = Pick<Reply, "status" | "words" | "headers" | "type" | "from"> & { body: ReadableStream<Uint8Array> | null };
async function fromBrowser(r: Asked, headers: Headers, body: BodyInit | undefined, signal: AbortSignal): Promise<Came> {
  // Without the cookies that this browser has for the server: nobody expects a page like this one to use them.
  const res = await fetch(r.url, { method: r.method, headers, body, signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
  return { status: res.status, words: res.statusText, headers: [...res.headers], type: res.headers.get("content-type") ?? "", from: res.redirected ? res.url : undefined, body: res.body };
}
/** From a program nothing is left out, also not the cookies that somebody typed. */
async function fromProgram(r: Asked, headers: Headers, body: BodyInit | undefined, signal: AbortSignal): Promise<Came> {
  const packed = body === undefined ? undefined : new Response(body, { headers: headers.has("content-type") ? { "Content-Type": headers.get("content-type")! } : {} });
  const all: [string, string][] = r.headers.filter(([k]) => !/^content-type$/i.test(k));
  // For a form with files, only this one knows how its parts are separated.
  const type = packed?.headers.get("content-type") ?? headers.get("content-type");
  if (type) all.push(["Content-Type", type]);
  const res = await sendThere({ url: r.url, method: r.method, headers: all, body: packed && new Uint8Array(await packed.arrayBuffer()) }, signal);
  return { ...res, type: res.headers.find(([k]) => /^content-type$/i.test(k))?.[1] ?? "", from: res.url };
}
export async function send(r: Asked, files: Record<string, File>, signal: AbortSignal, onPart?: (text: string) => void): Promise<Reply> {
  const headers = new Headers();
  for (const [k, v] of r.headers) {
    if (/^cookie$/i.test(k)) continue;
    try { headers.append(k, v); } catch { throw new Error(`The header ${k} has a sign in it that can't be sent.`); }
  }
  let body: BodyInit | undefined;
  if (r.body?.as === "text") body = r.body.text;
  else if (r.body?.as === "form") body = new URLSearchParams(r.body.fields).toString();
  else if (r.body?.as === "file") { body = files[""]; if (!body) throw new Error("Choose a file first."); }
  else if (r.body?.as === "parts") {
    const form = new FormData();
    for (const p of r.body.parts) {
      if ("file" in p) { if (files[p.name]) form.append(p.name, files[p.name]); }
      else form.append(p.name, p.type && p.type !== "text/plain" ? new Blob([p.value], { type: p.type }) : p.value);
    }
    body = form;
  }
  const start = performance.now();
  const reply = program() ? await fromProgram(r, headers, body, signal) : await fromBrowser(r, headers, body, signal);
  const { type } = reply;
  const { body: got, ...head } = reply;
  const done: Reply = { ...head, ms: Math.round(performance.now() - start), size: 0 };
  if (/^(text\/|application\/([\w.-]+\+)?(json|xml|yaml|x-ndjson|jsonl|problem|graphql|javascript|x-www-form-urlencoded))|event-stream/i.test(type) || !type) {
    const reader = got?.getReader();
    if (!reader) return { ...done, text: "" };
    const words = new TextDecoder();
    let text = "";
    for (;;) {
      const { done: ended, value } = await reader.read().catch((e) => { if (signal.aborted && text) return { done: true as const, value: undefined }; throw e; });
      if (ended || !value) break;
      done.size += value.length;
      text += words.decode(value, { stream: true });
      if (/event-stream|ndjson|jsonl/i.test(type)) onPart?.(text);
      if (text.length > MOST_SHOWN) { done.cut = true; void reader.cancel(); break; }
    }
    return { ...done, text };
  }
  const blob = await new Response(got, { headers: { "Content-Type": type } }).blob();
  return { ...done, blob, size: blob.size };
}
export const sizeWords = (n: number) => (n < 1000 ? `${n} bytes` : n < 1_000_000 ? `${(n / 1000).toFixed(1)} kB` : `${(n / 1_000_000).toFixed(1)} MB`);
export function pretty(text: string, type: string): string {
  if (!/json/i.test(type) && !/^\s*[{[]/.test(text)) return text;
  // Parsing would change numbers that are too long for JavaScript, so those stay as they came.
  if (/(?<![\w."])-?\d{16,}/.test(text)) return text;
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
}
