import { requestUrl } from "obsidian";
import type { Message } from "./frame";

/** Sends what somebody wrote into the page of an API, when they press Send. Obsidian has no CORS, so any API answers. */
export async function send(id: unknown, request: unknown, tell: (m: Message) => void) {
  const r = request as { url: string; method: string; headers: [string, string][]; body?: Uint8Array };
  if (!/^https?:\/\//i.test(r.url)) throw new Error("Only http and https are sent.");
  const headers = Object.fromEntries(r.headers.filter(([name]) => !/^content-type$/i.test(name)));
  const res = await requestUrl({ url: r.url, method: r.method, headers, contentType: r.headers.find(([name]) => /^content-type$/i.test(name))?.[1], body: r.body && new Uint8Array(r.body).buffer, throw: false })
    .catch((e: unknown) => { throw new Error(`Nobody answers at ${new URL(r.url).host}. ${e instanceof Error ? e.message : String(e)}`); });
  tell({ type: "answer", id, value: { status: res.status, words: "", headers: Object.entries(res.headers) } });
  if (res.arrayBuffer.byteLength) tell({ type: "piece", id, data: new Uint8Array(res.arrayBuffer) });
  tell({ type: "piece", id });
}
