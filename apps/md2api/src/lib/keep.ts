import { useSyncExternalStore } from "react";
import type { Language } from "./code.ts";
import type { Keys } from "./request.ts";

/* Small choices that all pages share. */

export function store<T>(first: T) {
  let now = first;
  const all = new Set<() => void>();
  const set = (v: T) => { now = v; all.forEach((l) => l()); };
  return { get: () => now, set, use: () => useSyncExternalStore((l) => { all.add(l); return () => void all.delete(l); }, () => now) };
}
const KEY = "md2api:language";
let kept: Language = "curl";
try { kept = (localStorage.getItem(KEY) as Language | null) ?? kept; } catch { /* The first one, then. */ }
const language = store<Language>(kept);
export const useLanguage = language.use;
export function setLanguage(l: Language) { language.set(l); try { localStorage.setItem(KEY, l); } catch { /* Only for this visit. */ } }

/** Which server, for each API. -1 answers from the examples, and -2 is an address that somebody typed. */
export interface Choice { index: number; values: Record<string, string>; own: string }
const choices = store<Record<string, Choice>>({});
const NONE: Choice = { index: 0, values: {}, own: "" };
/** These names are kept for examples, so no server is ever there. */
const isInvented = (url = "") => /^https?:\/\/([^/:]+\.)?(example(\.(com|org|net))?|test|invalid)([:/]|$)/i.test(url);
/** Where nobody can answer, the examples do, until somebody chooses a server. */
export const useServer = (place: string, first?: string): [Choice, (c: Partial<Choice>) => void] => [choices.use()[place] ?? (isInvented(first) ? { ...NONE, index: -1 } : NONE), (c) => choices.set({ ...choices.get(), [place]: { ...(choices.get()[place] ?? NONE), ...c } })];

/** Keys and tokens are only in the memory of this tab, never in the storage of the browser, and only for the host they were typed for. Another host gets none of them. */
const keys = store<Record<string, Keys>>({});
const slot = (place: string, server: string) => { let host = server; try { host = new URL(server).origin; } catch { /* No host. */ } return `${place} ${host}`; };
export const useKeys = (place: string, server: string): [Keys, (id: string, value: string) => void, () => void] => {
  const s = slot(place, server);
  return [keys.use()[s] ?? {}, (id, value) => keys.set({ ...keys.get(), [s]: { ...keys.get()[s], [id]: value } }), () => keys.set({ ...keys.get(), [s]: {} })];
};
