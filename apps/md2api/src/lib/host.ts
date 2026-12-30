import type { Version } from "./github.ts";

/* The page can be inside of a program, such as VS Code. That one reads the file and its versions, and does what a page may not. */

export type FromPage =
  | { type: "ready" }
  /** `path`: another file, seen from this one. */
  | { type: "ask"; id: number; what: "text"; version?: string; path?: string }
  | { type: "ask"; id: number; what: "versions" }
  | { type: "ask"; id: number; what: "send"; request: Sent }
  /** Nobody waits for that answer any more. */
  | { type: "stop"; id: number }
  | { type: "edit"; line?: number }
  | { type: "save"; name: string; data: Uint8Array }
  | { type: "open"; url: string }
  | { type: "copy"; text: string }
  /** A key with Ctrl or Cmd, which the page has no use for. */
  | { type: "key"; key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }
  /** How high a page is that is only a part of another one. */
  | { type: "size"; height: number }
  /** What the page shows now, for the tests. */
  | { type: "shown"; title: string; error?: string };
export type ToPage =
  | { type: "answer"; id: number; value: unknown }
  | { type: "answer"; id: number; error: string }
  /** A piece of the answer of a server. The last one is empty. */
  | { type: "piece"; id: number; data?: Uint8Array; error?: string }
  /** Somebody writes in the file. */
  | { type: "text" }
  /** There is another commit. */
  | { type: "versions" }
  | { type: "dark"; dark: boolean };
export interface Sent { url: string; method: string; headers: [string, string][]; body?: Uint8Array }
export interface Head { status: number; words: string; headers: [string, string][]; url?: string }
/** What the page is told when it is made. */
export interface Start {
  program: string; file: string; logo: string; dark: boolean;
  /** A website is around this page, not a program: this page sends, saves and copies by itself. */
  web?: boolean;
  /** Only the drawing, as a part of another page. */
  still?: boolean;
  /** The part that reads and writes SQL is large, and not everywhere. */
  noSql?: boolean;
}

/** The version that is not in a commit yet. */
export const NOW = "now";
let post: ((m: FromPage) => void) | undefined;
let start: Start | undefined;
let last = 0;
const open = new Map<number, { ok: (v: never) => void; no: (e: Error) => void }>();
const pieces = new Map<number, ReadableStreamDefaultController<Uint8Array>>();
const DEAD = "That took too long. Try again.";

export const hasSql = () => !start?.noSql;
export const program = () => start?.program;
/** The program that does what a page may not. */
export const helper = () => (start?.web ? undefined : start?.program);
export const logo = () => start?.logo ?? "/logo.svg";
export function connect(s: Start, send: (m: FromPage) => void) { start = s; post = send; }
export const tell = (m: FromPage) => post?.(m);
/** Takes what the page waits for. The rest is for whoever calls this. */
export function hear(m: ToPage): boolean {
  if (m.type === "answer") {
    const wait = open.get(m.id);
    open.delete(m.id);
    if ("error" in m) { pieces.delete(m.id); wait?.no(new Error(m.error)); } else wait?.ok(m.value as never);
    return true;
  }
  if (m.type !== "piece") return false;
  const to = pieces.get(m.id);
  if (m.data && !m.error) to?.enqueue(m.data);
  else {
    pieces.delete(m.id);
    if (m.error) to?.error(new Error(m.error)); else to?.close();
  }
  return true;
}
function ask<T>(m: { what: "text"; version?: string; path?: string } | { what: "versions" } | { what: "send"; request: Sent }, id = ++last, patience = 30_000): Promise<T> {
  return new Promise((ok, no) => {
    open.set(id, { ok, no });
    if (patience) setTimeout(() => { if (open.delete(id)) no(new Error(DEAD)); }, patience);
    tell({ type: "ask", id, ...m });
  });
}
export const askText = (version?: string, path?: string) => ask<string>({ what: "text", version, path });
export const askVersions = () => ask<Version[]>({ what: "versions" });
/** Sends a request from the program, where the rules of a browser do not matter. */
export async function sendThere(request: Sent, signal: AbortSignal): Promise<Head & { body: ReadableStream<Uint8Array> }> {
  const id = ++last;
  const end = () => { tell({ type: "stop", id }); const to = pieces.get(id); pieces.delete(id); to?.error(new DOMException("Stopped", "AbortError")); open.get(id)?.no(new DOMException("Stopped", "AbortError")); open.delete(id); };
  const body = new ReadableStream<Uint8Array>({ start: (c) => void pieces.set(id, c), cancel: () => { pieces.delete(id); tell({ type: "stop", id }); } });
  signal.addEventListener("abort", end, { once: true });
  return { ...(await ask<Head>({ what: "send", request }, id, 0)), body };
}
