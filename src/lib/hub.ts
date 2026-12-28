import type { Version } from "./github.ts";

/* In Md2Magic, md2db is in a frame. Md2Magic has the login, reads the file, and answers here. No token ever comes here. */

let hub: string | undefined;
let last = 0;
const open = new Map<number, { ok: (v: never) => void; no: (e: Error) => void }>();
const tell = (m: object) => { if (hub) parent.postMessage(m, hub); };

/** Only the page around this one is heard, and only the first origin that writes. It can be any page: it gives the text itself. */
export function listen(hear: (m: { type: string } & Record<string, unknown>) => void): () => void {
  const on = (e: MessageEvent) => {
    if (e.source !== parent || parent === window || typeof e.data?.type !== "string") return;
    hub ??= e.origin;
    if (e.origin !== hub) return;
    if (e.data.type !== "md2db:answer") return hear(e.data);
    const wait = open.get(e.data.id);
    open.delete(e.data.id);
    if (typeof e.data.error === "string") wait?.no(new Error(e.data.error));
    else wait?.ok(e.data.value as never);
  };
  addEventListener("message", on);
  // Nothing is in it, so everyone may hear it.
  parent.postMessage({ type: "md2magic:ready" }, "*");
  return () => removeEventListener("message", on);
}
export const say = tell;
export const closeHub = () => tell({ type: "md2magic:close" });
export function askHub(what: "text", version?: string): Promise<string>;
export function askHub(what: "versions"): Promise<Version[]>;
export function askHub(what: string, version?: string): Promise<unknown> {
  if (!hub) return Promise.reject(new Error("This page only works inside Md2Magic."));
  return new Promise((ok, no) => {
    const id = ++last;
    open.set(id, { ok, no });
    setTimeout(() => { if (open.delete(id)) no(new Error("Md2Magic did not answer. Try again.")); }, 30_000);
    tell({ type: "md2db:ask", id, what, version });
  });
}
