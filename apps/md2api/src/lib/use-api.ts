import { useQuery } from "@tanstack/react-query";
import type { Place } from "./address.ts";
import type { Api, Problem } from "./api.ts";
import type { Past } from "./diff.ts";
import { beside, MOST, textOf, type Version, versionsOf } from "./github.ts";
import { askText, askVersions, NOW } from "./host.ts";
import { store } from "./keep.ts";
import { unpack } from "./link.ts";
import { FILES, type Kind, kindOf, kindOfText, type Load, read } from "./source.ts";

export interface File { name: string; kind: Kind; text: string }
/** A file that can't be read as an API. The text is there, so that it can be put right. */
export class NotRead extends Error {
  constructor(readonly problems: Problem[], readonly file: File) { super(problems[0].message); }
}

/** The older file that somebody chose, to see what is new in one that has no versions. It is only kept until the page is closed. */
const olds = store<Record<string, { name: string; api: Api }>>({});
export const useOld = (p: Place) => olds.use()[keyOf(p)];
export async function chooseOld(p: Place, file: globalThis.File): Promise<string | undefined> {
  if (!FILES.test(file.name)) return "Choose a .yaml, .json or .md file.";
  if (file.size > MOST) return "This file is too large to show.";
  const got = await read(await file.text(), kindOf(file.name)).catch((e: Error) => ({ api: undefined, problems: [{ message: e.message }] }));
  if (!got.api) return `${file.name} can't be read: ${got.problems[0]?.message}`;
  olds.set({ ...olds.get(), [keyOf(p)]: { name: file.name, api: got.api } });
}

const DRAFT = "md2api:draft";
export interface Draft extends File { /** The repository that it came from, and what it was there. The name is then its path. */ from?: { repo: string; base: string } }
// A file that is too large for the storage of the browser is still there until the page is closed.
let now: Draft | undefined;
export function draft(): Draft | undefined {
  if (now) return now;
  try { return JSON.parse(localStorage.getItem(DRAFT) ?? "null") ?? undefined; } catch { return undefined; }
}
export function keepDraft(d: Draft): boolean {
  // What is written in a file does not change where it came from.
  const old = draft();
  now = { name: d.name, kind: d.kind, text: d.text, from: d.from ?? (old?.name === d.name ? old.from : undefined) };
  try { localStorage.setItem(DRAFT, JSON.stringify(now)); return true; } catch { return false; }
}

async function fromWeb(url: string): Promise<string> {
  const res = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", headers: { Accept: "application/json, application/yaml, text/yaml, */*" } }).catch(() => { throw new Error("The browser can't read this address. The server is not there, or it does not allow other websites to read it (CORS). Save the file, and open it from your computer."); });
  if (!res.ok) throw new Error(`The server answered ${res.status}.`);
  const text = await res.text();
  if (text.length > MOST) throw new Error("This file is too large to show.");
  if (/^\s*<(!doctype|html)/i.test(text)) throw new Error("This is a web page, not the file. Look on it for a link to openapi.json or swagger.json.");
  return text;
}
export const keyOf = (p: Place) => (p.from === "github" ? `${p.at.repo}/${p.at.ref}/${p.at.file}` : p.from === "link" ? p.packed : p.from === "url" ? p.url : p.from === "program" ? `program/${p.name}` : p.from);
async function fileOf(p: Place, version?: string): Promise<{ file: File; load?: Load }> {
  if (p.from === "github") return { file: { name: p.at.file, kind: kindOf(p.at.file), text: await textOf(p.at, version) }, load: beside(p.at, version) };
  if (p.from === "url") {
    const text = await fromWeb(p.url);
    const name = new URL(p.url).pathname.split("/").at(-1) || "openapi";
    return { file: { name: FILES.test(name) ? name : `${name}.${kindOfText(text) === "json" ? "json" : "yaml"}`, kind: kindOfText(text), text }, load: (path) => fromWeb(new URL(path, p.url).href) };
  }
  if (p.from === "program") return { file: { name: p.name, kind: kindOf(p.name), text: await askText(version) }, load: (path) => askText(version, path) };
  if (p.from === "draft") {
    const d = draft();
    if (!d) throw new Error("There is no draft in this browser.");
    return { file: d };
  }
  const text = await unpack(p.packed).catch(() => { throw new Error("This link is not complete. Copy all of it and try again."); });
  return { file: { name: kindOfText(text) === "json" ? "openapi.json" : "openapi.yaml", kind: kindOfText(text), text } };
}
export interface Got { file: File; api: Api }
export function useApi(p: Place, version?: string) {
  return useQuery({
    queryKey: ["api", keyOf(p), version ?? ""],
    queryFn: async (): Promise<Got> => {
      const { file, load } = await fileOf(p, version);
      const got = await read(file.text, file.kind, load);
      if (!got.api) throw new NotRead(got.problems, file);
      return { file, api: got.api };
    },
    // A version never changes. What is on a branch does.
    staleTime: version || p.from === "link" || p.from === "program" ? Infinity : 60_000,
    retry: false,
    // It has schemas that contain themselves, which can't be compared piece by piece.
    structuralSharing: false,
  });
}
export function useVersions(p: Place) {
  return useQuery({ queryKey: ["versions", keyOf(p)], staleTime: 60_000, retry: false, queryFn: async (): Promise<Version[]> => (p.from === "github" ? versionsOf(p.at) : p.from === "program" ? askVersions() : []) });
}
/** While somebody writes, only the newest version is read again. */
const known = new Map<string, Api>();
/** What was in each version, the oldest first. A large file has fewer, because each one is read whole. */
export function usePast(p: Place, versions: Version[] | undefined, got: Got | undefined) {
  const size = got?.file.text.length ?? 0;
  const some = got ? versions?.slice(0, size > 5_000_000 ? 2 : size > 1_000_000 ? 4 : size > 200_000 || got.api.root["x-files"] ? 10 : 40) ?? [] : [];
  return useQuery({
    queryKey: ["past", keyOf(p), some[0]?.id, some.length],
    enabled: some.length > 0,
    staleTime: Infinity,
    retry: false,
    structuralSharing: false,
    queryFn: async (): Promise<Past<Version>[]> => {
      const out: (Past<Version> | undefined)[] = [];
      const left = some.map((version, i) => ({ version, i }));
      await Promise.all(Array.from({ length: 5 }, async () => {
        for (let next = left.shift(); next; next = left.shift()) {
          const { version, i } = next;
          // A version with a mistake in it is left out.
          const key = p.from === "program" && version.id !== NOW ? `${keyOf(p)} ${version.id}` : "";
          const api = known.get(key) ?? (await fileOf(p, version.id).then((f) => read(f.file.text, f.file.kind, f.load)).catch(() => undefined))?.api;
          if (!api) continue;
          if (key) known.set(key, api);
          out[i] = { version, api };
        }
      }));
      return out.filter((x) => !!x).reverse();
    },
  });
}
