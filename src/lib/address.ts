import { useSyncExternalStore } from "react";
import { program } from "./host.ts";
import { type OnGitHub, valid } from "./github.ts";

/* What is shown is in the address, so that every table and every comparison has a link. */

export type View = "wiki" | "diagram" | "changes" | "edit";
export type Place = { from: "github"; at: OnGitHub } | { from: "example" } | { from: "link"; packed: string } | { from: "draft" } | { from: "hub"; name: string } | { from: "program"; name: string };
export interface Address { place?: Place; wrong?: boolean; view: View; table?: string; version?: string; was?: string; /** Goes through the tables in the diagram. */ tour?: boolean }

const VIEWS: View[] = ["wiki", "diagram", "changes", "edit"];
export function addressOf(search: string, hash: string): Address {
  const q = new URLSearchParams(search);
  const view = VIEWS.find((v) => v === q.get("view")) ?? "wiki";
  const more = { view, table: q.get("table") ?? undefined, version: q.get("version") ?? undefined, was: q.get("was") ?? undefined, tour: view === "diagram" && q.has("tour") };
  if (q.has("repo")) {
    const at = { repo: q.get("repo")!, file: q.get("file") || "schema.dbml", ref: q.get("ref") || "HEAD" };
    return valid(at) ? { place: { from: "github", at }, ...more } : { wrong: true, ...more };
  }
  const packed = /^#db=([\w-]+)/.exec(hash)?.[1];
  if (packed) return { place: { from: "link", packed }, ...more };
  if (q.has("example")) return { place: { from: "example" }, ...more };
  if (q.has("hub")) return { place: { from: "hub", name: q.get("hub")! }, ...more };
  if (q.has("draft")) return { place: { from: "draft" }, ...more };
  return more;
}
const part = (s: string) => encodeURIComponent(s).replaceAll("%2F", "/");
export function urlOf(a: Address): string {
  const q: string[] = [];
  const add = (k: string, v?: string) => v && q.push(`${k}=${part(v)}`);
  if (a.place?.from === "github") {
    add("repo", a.place.at.repo);
    add("file", a.place.at.file);
    if (a.place.at.ref !== "HEAD") add("ref", a.place.at.ref);
  } else if (a.place?.from === "hub") add("hub", a.place.name);
  else if (a.place && a.place.from !== "link" && a.place.from !== "program") q.push(a.place.from);
  if (a.view !== "wiki") add("view", a.view);
  add("table", a.table);
  add("version", a.version);
  add("was", a.was);
  if (a.tour && a.view === "diagram") q.push("tour");
  return `/${a.place?.from === "hub" ? "embed" : ""}${q.length ? `?${q.join("&")}` : ""}${a.place?.from === "link" ? `#db=${a.place.packed}` : ""}`;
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
