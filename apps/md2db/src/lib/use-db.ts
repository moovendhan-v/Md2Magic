import { useQuery } from "@tanstack/react-query";
import example from "../../examples/shop.md?raw";
import type { Place } from "./address.ts";
import type { Past } from "./diff.ts";
import { EXAMPLE_VERSIONS, exampleAt } from "./example.ts";
import { askText, askVersions, NOW } from "./host.ts";
import { askHub } from "./hub.ts";
import { textOf, type Version, versionsOf } from "./github.ts";
import { unpack } from "./link.ts";
import type { Problem, Schema } from "./schema.ts";
import { type Kind, kindOf, kindOfText, read } from "./source.ts";

export interface File { name: string; kind: Kind; text: string }
/** A file that can't be read as a database. The text is there, so that it can be put right. */
export class NotRead extends Error {
  constructor(readonly problems: Problem[], readonly file: File) { super(problems[0].message); }
}

const DRAFT = "md2db:draft";
export interface Draft extends File { /** The repository that it came from, and what it was there. The name is then its path. */ from?: { repo: string; base: string } }
export function draft(): Draft | undefined {
  try { return JSON.parse(localStorage.getItem(DRAFT) ?? "null") ?? undefined; } catch { return undefined; }
}
/** What is written in a file does not change where it came from. */
const withFrom = (d: Draft): Draft => { const old = draft(); return { name: d.name, kind: d.kind, text: d.text, from: d.from ?? (old?.name === d.name ? old.from : undefined) }; };
export function keepDraft(d: Draft): boolean {
  try { localStorage.setItem(DRAFT, JSON.stringify(withFrom(d))); return true; } catch { return false; }
}

export const keyOf = (p: Place) => (p.from === "github" ? `${p.at.repo}/${p.at.ref}/${p.at.file}` : p.from === "link" ? p.packed : p.from === "hub" || p.from === "program" ? `${p.from}/${p.name}` : p.from);
export const EXAMPLE: File = { name: "shop.md", kind: "md", text: example };
async function fileOf(p: Place, version?: string): Promise<File> {
  if (p.from === "github") return { name: p.at.file, kind: kindOf(p.at.file), text: await textOf(p.at, version) };
  if (p.from === "example") return { ...EXAMPLE, text: version ? exampleAt(example, version) : example };
  if (p.from === "hub") return { name: p.name, kind: kindOf(p.name), text: await askHub("text", version) };
  if (p.from === "program") return { name: p.name, kind: kindOf(p.name), text: await askText(version) };
  if (p.from === "draft") {
    const d = draft();
    if (!d) throw new Error("There is no draft in this browser.");
    return d;
  }
  const text = await unpack(p.packed).catch(() => { throw new Error("This link is not complete. Copy all of it and try again."); });
  return { name: "schema.dbml", kind: kindOfText(text), text };
}
export interface Db { file: File; schema: Schema }
export const dbQuery = (p: Place, version?: string) => ({
  queryKey: ["db", keyOf(p), version ?? ""],
  queryFn: async (): Promise<Db> => {
    const file = await fileOf(p, version);
    const got = await read(file.text, file.kind);
    if (!got.schema) throw new NotRead(got.problems, file);
    return { file, schema: got.schema };
  },
  // A version never changes. What is on a branch does.
  staleTime: version || (p.from !== "github" && p.from !== "hub") ? Infinity : 60_000,
  retry: false,
});
export const useDb = (p: Place, version?: string) => useQuery(dbQuery(p, version));

export function useVersions(p: Place) {
  return useQuery({ queryKey: ["versions", keyOf(p)], staleTime: 60_000, retry: false, queryFn: async (): Promise<Version[]> => (p.from === "github" ? versionsOf(p.at) : p.from === "example" ? EXAMPLE_VERSIONS : p.from === "hub" ? askHub("versions") : p.from === "program" ? askVersions() : []) });
}

/** So many versions are read for the history. A large file has fewer. */
const MOST = 60;
/** While somebody writes, only the newest version is read again. */
const known = new Map<string, Schema>();
/** What was in each version, the oldest first. */
export function usePast(p: Place, versions: Version[] | undefined, size: number) {
  const some = versions?.slice(0, size > 300_000 ? 12 : MOST) ?? [];
  return useQuery({
    queryKey: ["past", keyOf(p), some[0]?.id, some.length],
    enabled: some.length > 0,
    staleTime: Infinity,
    retry: false,
    queryFn: async (): Promise<Past<Version>[]> => {
      const out: (Past<Version> | undefined)[] = [];
      const left = some.map((version, i) => ({ version, i }));
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let next = left.shift(); next; next = left.shift()) {
          const { version, i } = next;
          // A version with a mistake in it is left out.
          const key = p.from === "program" && version.id !== NOW ? `${keyOf(p)} ${version.id}` : "";
          const schema = known.get(key) ?? (await fileOf(p, version.id).then((f) => read(f.text, f.kind)).catch(() => undefined))?.schema;
          if (!schema) continue;
          if (key) known.set(key, schema);
          out[i] = { version, schema };
        }
      }));
      return out.filter((x) => !!x).reverse();
    },
  });
}
