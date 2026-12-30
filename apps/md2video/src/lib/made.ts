/** The texts of the last videos that were made here. They stay in this browser. */
export interface Version { id: string; about: string; title: string }
interface Kept { at: number; title: string; md: string }
const KEY = "md2video-made";
const all = (): Kept[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((k): k is Kept => typeof k?.md === "string" && typeof k.at === "number") : [];
  } catch { return []; }
};
export function keepMade(title: string, md: string) {
  const list = [{ at: Date.now(), title, md }, ...all().filter((k) => k.md !== md)].slice(0, 12);
  // Too much for the browser: then fewer.
  for (; list.length; list.pop()) try { return localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* Again with one less. */ }
}
const when = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
export const madeVersions = (): Version[] => all().map((k) => ({ id: String(k.at), title: k.title, about: when.format(k.at) }));
export const madeText = (id: string) => all().find((k) => String(k.at) === id)?.md ?? "";
