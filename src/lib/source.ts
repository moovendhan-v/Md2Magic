import { LineCounter, parseAllDocuments, parseDocument } from "yaml";
import { type Api, isApi, isObj, type Obj, type Problem, toApi } from "./api.ts";

/* From the text of a file to what is in it. The website, the command and the tests use the same. */

export type Kind = "yaml" | "json" | "md";
export const FILES = /\.(ya?ml|json|md|markdown)$/i;
export const kindOf = (name: string): Kind => (/\.json$/i.test(name) ? "json" : /\.(md|markdown)$/i.test(name) ? "md" : "yaml");
export const kindOfText = (text: string): Kind => (/^\s*[{[]/.test(text) ? "json" : /^ {0,3}(`{3,}|~{3,})[ \t]*(openapi|swagger)\b/im.test(text) ? "md" : "yaml");

export interface Read { api?: Api; problems: Problem[] }

/** The `openapi` block of a Markdown file. The lines before it are kept as empty lines, so that a mistake has the right number. */
export function fromMarkdown(text: string): { spec: string; found: boolean } {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const [, pad, fence, name] = /^( {0,3})(`{3,}|~{3,})[ \t]*([\w-]*)/.exec(lines[i]) ?? [];
    if (!fence) continue;
    const end = lines.findIndex((l, n) => n > i && new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`).test(l));
    const last = end < 0 ? lines.length : end;
    if (/^(openapi|swagger)$/i.test(name)) return { spec: `${"\n".repeat(i + 1)}${lines.slice(i + 1, last).map((l) => (pad && l.startsWith(pad) ? l.slice(pad.length) : l)).join("\n")}`, found: true };
    i = last;
  }
  return { spec: "", found: false };
}
/** The line where an endpoint or a model is written, when it is in this file. */
export function lineOf(text: string, what: { method: string; path: string } | { model: string }): number | undefined {
  const lines = text.split(/\r?\n/);
  const named = (key: string) => { const k = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return new RegExp(`^\\s+(["']?)${k}\\1\\s*:`); };
  if ("model" in what) {
    const from = lines.findIndex((l) => /^\s*["']?(schemas|definitions)["']?\s*:/.test(l));
    const i = from < 0 ? -1 : lines.findIndex((l, n) => n > from && named(what.model).test(l));
    return i < 0 ? undefined : i + 1;
  }
  const at = lines.findIndex((l) => named(what.path).test(l));
  if (at < 0) return undefined;
  const deep = /^\s*/.exec(lines[at])![0].length;
  const method = new RegExp(`^\\s+["']?${what.method}["']?\\s*:`, "i");
  for (let i = at + 1; i < lines.length; i++) {
    if (lines[i].trim() && /^\s*/.exec(lines[i])![0].length <= deep) break;
    if (method.test(lines[i])) return i + 1;
  }
  return at + 1;
}
/** The same file with another block in it. */
export function intoMarkdown(text: string, spec: string): string {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => /^ {0,3}(`{3,}|~{3,})[ \t]*(openapi|swagger)\b/i.test(l));
  if (start < 0) return text;
  const fence = /(`{3,}|~{3,})/.exec(lines[start])![1];
  const end = lines.findIndex((l, n) => n > start && new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`).test(l));
  return [...lines.slice(0, start + 1), spec.trim(), ...lines.slice(end < 0 ? lines.length : end)].join("\n");
}

/** Where JSON stops being right. Not every browser says it. */
function jsonEnd(text: string): number {
  const token = /\s*(?:("(?:[^"\\\n]|\\.)*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)|([{}[\],:]))/y;
  const open: string[] = [];
  let want: "value" | "key" | "colon" | "next" = "value";
  let last = "";
  for (;;) {
    const from = token.lastIndex;
    const m = token.exec(text);
    if (!m) return from + (/^\s*/.exec(text.slice(from))?.[0].length ?? 0);
    const at = token.lastIndex - m[0].trimStart().length;
    const [, string, value, sign] = m;
    if (string && want === "key") want = "colon";
    else if ((string || value) && want === "value") want = "next";
    else if (sign === ":" && want === "colon") want = "value";
    else if ((sign === "{" || sign === "[") && want === "value") { open.push(sign); want = sign === "{" ? "key" : "value"; }
    else if (sign === "," && want === "next" && open.length) want = open.at(-1) === "{" ? "key" : "value";
    else if ((sign === "}" || sign === "]") && open.at(-1) === (sign === "}" ? "{" : "[") && (want === "next" || last === open.at(-1))) { open.pop(); want = "next"; }
    else return at;
    last = sign ?? "";
    if (!open.length && want === "next") return token.lastIndex;
  }
}

const MOST_NODES = 100;
export function parse(text: string, strict = false): { root?: unknown; problems: Problem[] } {
  if (/^\s*[{[]/.test(text)) try { return { root: JSON.parse(text), problems: [] }; } catch (e) {
    // YAML can read it too, but other tools can't, when the file says that it is JSON.
    const at = Number(/position (\d+)/.exec((e as Error).message)?.[1] ?? jsonEnd(text));
    if (strict) return { problems: [{ message: `This is not JSON. ${(e as Error).message.replace(/ in JSON at position.*$/, "").replace(/, (?:\.\.\.)?".*$/s, "")}.`, line: text.slice(0, at).split("\n").length }] };
  }
  const lines = new LineCounter();
  // Several documents in one file: the first is the API.
  const doc = /^---\s*$/m.test(text) ? parseAllDocuments(text, { lineCounter: lines, merge: true, logLevel: "silent" })[0] : parseDocument(text, { lineCounter: lines, merge: true, logLevel: "silent" });
  if (!doc || !("errors" in doc)) return { problems: [{ message: "The file is empty.", line: 1 }] };
  if (doc.errors.length) return { problems: doc.errors.slice(0, 20).map((e) => ({ message: e.message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, ""), line: e.linePos?.[0].line ?? lines.linePos(e.pos[0]).line })) };
  try { return { root: doc.toJS({ maxAliasCount: MOST_NODES }), problems: [] }; } catch (e) { return { problems: [{ message: (e as Error).message, line: 1 }] }; }
}

/** Gives the text of another file, whose path is from the first file. */
export type Load = (path: string) => Promise<string>;
const join = (from: string, to: string) => {
  const out: string[] = from.split("/").slice(0, -1);
  for (const p of to.split("/")) if (p === "..") { if (!out.length || out.at(-1) === "..") out.push(".."); else out.pop(); } else if (p && p !== ".") out.push(p);
  return out.join("/");
};
const MOST_FILES = 200;
/** A large API is often in many files. They are put into one, under "x-files", and each `$ref` points there. */
async function together(root: Obj, load: Load | undefined): Promise<string[]> {
  const files: Obj = {};
  const wrong: string[] = [];
  const asked = new Map<string, Promise<void>>();
  const key = (path: string) => path.replaceAll("~", "~0").replaceAll("/", "~1");
  const visit = (x: unknown, here: string, seen: Set<unknown>) => {
    if (typeof x !== "object" || !x || seen.has(x)) return;
    seen.add(x);
    if (isObj(x)) {
      const map = isObj(x.mapping) && typeof x.propertyName === "string" ? x.mapping : undefined;
      for (const [o, k] of [[x, "$ref"] as const, ...(map ? Object.keys(map).map((m) => [map as Obj, m] as const) : [])]) {
        const ref = o[k];
        if (typeof ref !== "string") continue;
        const [path, pointer = ""] = ref.split("#");
        if (!path) { if (here && (!pointer || pointer.startsWith("/"))) o[k] = `#/x-files/${key(here)}${pointer}`; continue; }
        if (o !== x && !/[./]/.test(path)) continue;
        if (/^[a-z][\w+.-]*:/i.test(path) || path.startsWith("/")) { if (o === x) wrong.push(`${ref} is on another server, and is not read here.`); continue; }
        let to = path;
        try { to = decodeURIComponent(path); } catch { /* It is as it is. */ }
        const file = join(here, to);
        o[k] = `#/x-files/${key(file)}${pointer}`;
        if (!asked.has(file)) asked.set(file, (async () => {
          if (!load) return void wrong.push(`${file} belongs to this API, but it is not here. Open the API from GitHub to see all of it.`);
          if (asked.size > MOST_FILES) return void wrong.push(`This API has more than ${MOST_FILES} files. ${file} is not read.`);
          try {
            const got = parse(await load(file));
            if (got.problems.length) return void wrong.push(`${file}, line ${got.problems[0].line}: ${got.problems[0].message}`);
            files[file] = got.root;
            visit(got.root, file, new Set());
          } catch (e) { wrong.push(`${file} can't be read. ${(e as Error).message}`); }
        })());
      }
    }
    for (const [k, v] of Object.entries(x)) if (k !== "x-files") visit(v, here, seen);
  };
  visit(root, "", new Set());
  for (let n = 0; n < asked.size;) { n = asked.size; await Promise.all(asked.values()); }
  if (Object.keys(files).length) root["x-files"] = files;
  return wrong;
}

export async function read(text: string, kind: Kind, load?: Load): Promise<Read> {
  if (kind === "md") {
    const { spec, found } = fromMarkdown(text);
    if (!found) return { problems: [{ message: "There is no openapi block. Start one with ```openapi and end it with ```.", line: 1 }] };
    text = spec;
  }
  if (!text.trim()) return { problems: [{ message: "The file is empty.", line: 1 }] };
  const got = parse(text, kind === "json");
  if (got.problems.length) return { problems: got.problems };
  if (!isApi(got.root)) return { problems: [{ message: "This is not an API. The file has to say “openapi: 3.1.0” or “swagger: '2.0'” at its start.", line: 1 }] };
  const wrong = await together(got.root, load);
  const api = toApi(got.root);
  return { api: { ...api, remarks: [...wrong, ...api.remarks] }, problems: [] };
}
