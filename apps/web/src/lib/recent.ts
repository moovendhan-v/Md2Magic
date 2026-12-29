import { useSyncExternalStore } from "react";
import type { FileEntry } from "./api";
import { productInfo } from "./products";

/** The files that were opened from here, the last one first. Only their names are kept, and only in this browser. */
export type Recent = Pick<FileEntry, "path" | "title" | "app" | "site"> & { repo: string };

const KEY = "md2magic-recent";
const MOST = 8;
const listeners = new Set<() => void>();
const NONE: Recent[] = [];
let known: { user: string; raw: string | null; list: Recent[] } | undefined;

const keyOf = (user: string) => `${KEY}:${user}`;
const isRecent = (r: Partial<Recent> | null): r is Recent => typeof r?.repo === "string" && typeof r.path === "string" && typeof r.title === "string" && !!productInfo(r.app);

function read(user: string): Recent[] {
  try {
    const raw = localStorage.getItem(keyOf(user));
    if (known?.user !== user || known.raw !== raw) {
      const list: unknown = JSON.parse(raw ?? "[]");
      known = { user, raw, list: Array.isArray(list) ? list.filter(isRecent) : [] };
    }
    return known.list;
  } catch {
    return NONE;
  }
}

function write(user: string, list: Recent[]) {
  try {
    if (list.length) localStorage.setItem(keyOf(user), JSON.stringify(list));
    else localStorage.removeItem(keyOf(user));
  } catch {} // Private windows may refuse. Then there is just no list.
  for (const tell of listeners) tell();
}

export function remember(user: string, { repo, path, title, app, site }: Recent) {
  write(user, [{ repo, path, title, app, ...(site && { site }) }, ...read(user).filter((r) => r.repo !== repo || r.path !== path)].slice(0, MOST));
}
export const forgetRecent = (user: string) => write(user, []);

function subscribe(tell: () => void) {
  listeners.add(tell);
  addEventListener("storage", tell);
  return () => {
    listeners.delete(tell);
    removeEventListener("storage", tell);
  };
}
export const useRecent = (user: string) => useSyncExternalStore(subscribe, () => read(user));
