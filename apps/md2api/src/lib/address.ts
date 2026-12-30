import { useSyncExternalStore } from "react";
import { program } from "./host.ts";
import { type OnGitHub, valid } from "./github.ts";

/* What is shown is in the address, so that every endpoint and every comparison has a link. */

export type View = "docs" | "changes" | "edit";
export type Place = { from: "github"; at: OnGitHub } | { from: "url"; url: string } | { from: "link"; packed: string } | { from: "draft" } | { from: "program"; name: string };
export interface Address { place?: Place; wrong?: boolean; view: View; op?: string; model?: string; part?: string; version?: string; was?: string; /** Show only what is new since this version. "" is the last version that was different. */ since?: string }

/** As it was when md2api moved into this repository: only there, GitHub knows the earlier versions of the file. */
export const EXAMPLE: Place = { from: "github", at: { repo: "moovendhan-v/Md2Magic", file: "examples/parcels.yaml", ref: "18f9f2604285851e3561f0cd68338b372a75f5d2" } };
const VIEWS: View[] = ["docs", "changes", "edit"];
/** Only from the web, or from a server on this computer. */
export const isOpen = (url: string) => { try { const u = new URL(url); return u.protocol === "https:" || (u.protocol === "http:" && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)); } catch { return false; } };
export function addressOf(search: string, hash: string): Address {
  const q = new URLSearchParams(search);
  const view = VIEWS.find((v) => v === q.get("view")) ?? "docs";
  const more = { view, op: q.get("op") ?? undefined, model: q.get("model") ?? undefined, version: q.get("version") ?? undefined, was: q.get("was") ?? undefined, since: q.get("new") ?? undefined };
  if (q.has("repo")) {
    const at = { repo: q.get("repo")!, file: q.get("file") || "openapi.yaml", ref: q.get("ref") || "HEAD" };
    return valid(at) ? { place: { from: "github", at }, ...more } : { wrong: true, ...more };
  }
  if (q.has("url")) return isOpen(q.get("url")!) ? { place: { from: "url", url: q.get("url")! }, ...more } : { wrong: true, ...more };
  const packed = /^#api=([\w-]+)/.exec(hash)?.[1];
  if (packed) return { place: { from: "link", packed }, ...more };
  if (q.has("example")) return { place: EXAMPLE, ...more };
  if (q.has("draft")) return { place: { from: "draft" }, ...more };
  return more;
}
const part = (s: string) => encodeURIComponent(s).replace(/%2F/g, "/").replace(/%20/g, "+");
export function urlOf(a: Address): string {
  const q: string[] = [];
  const add = (k: string, v?: string) => v && q.push(`${k}=${part(v)}`);
  if (a.place?.from === "github") {
    add("repo", a.place.at.repo);
    add("file", a.place.at.file);
    if (a.place.at.ref !== "HEAD") add("ref", a.place.at.ref);
  } else if (a.place?.from === "url") add("url", a.place.url);
  else if (a.place?.from === "draft") q.push("draft");
  if (a.view !== "docs") add("view", a.view);
  add("op", a.op);
  add("model", a.model);
  add("version", a.version);
  add("was", a.was);
  if (a.since !== undefined) q.push(a.since ? `new=${part(a.since)}` : "new");
  return `/${q.length ? `?${q.join("&")}` : ""}${a.place?.from === "link" ? `#api=${a.place.packed}` : ""}`;
}

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  if (!listeners.size) addEventListener("popstate", changed);
  if (!listeners.size) addEventListener("hashchange", changed);
  listeners.add(l);
  return () => void listeners.delete(l);
};
// A page inside of a program has no address of its own, so it remembers where it was.
let been = ["/"];
export const useHref = () => useSyncExternalStore(subscribe, () => (program() ? been[0] : location.pathname + location.search + location.hash));
export const useBack = () => useSyncExternalStore(subscribe, () => program() !== undefined && been.length > 1);
export function back() {
  been = been.slice(1);
  changed();
}
export function go(a: Address, replace = false) {
  if (program()) {
    const url = urlOf(a);
    if (url !== been[0]) been = [url, ...been.slice(replace ? 1 : 0, 100)];
  } else history[replace ? "replaceState" : "pushState"](null, "", urlOf(a));
  changed();
}
