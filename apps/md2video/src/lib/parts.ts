import { mediaIn } from "./film.ts";
import { fromDbml, fromMermaid } from "./foreign.ts";

/** What a Markdown file of any kind has that can be a scene: diagrams, slides, tables of a database, calls of an API, lists and more. */
export interface Part { kind: "diagram" | "slide" | "database" | "api" | "list" | "table" | "code" | "quote" | "picture"; name: string; /** The scene, ready for `addScene`. */ text: string }
export const PART_NAMES: Record<Part["kind"], string> = { diagram: "Diagrams", slide: "Slides", database: "Databases", api: "API calls", list: "Lists", table: "Tables", code: "Code", quote: "Quotes", picture: "Pictures" };

const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]{1,3}([^*_`]+)[*_`]{1,3}/g, "$1").replace(/\s+/g, " ").trim();
const cutAt = (s: string, most: number) => (s.length <= most ? s : `${s.slice(0, most).replace(/\s+\S*$/, "")}…`);
const fence = (language: string, text: string) => { const f = /^`{3,}/m.test(text) ? "````" : "```"; return `${f}${language}\n${text}\n${f}`; };

const nameOf = (slide: string) => plain(/^#{1,3}\s+(.+)$/m.exec(slide)?.[1] ?? "").replace(/\$\{.*?\}/g, "");
/** Slides have a line with `---` between them. */
function slidesIn(lines: string[]): string[] {
  // What they all say about themselves, such as `mode: dark`, stands above the first one.
  const own = /^---\n((?:[\w-]+:.*\n)+)---\n/.exec(lines.join("\n"))?.[0];
  if (own) return slidesIn(lines.slice(own.split("\n").length - 1)).map((s) => own + s);
  const all: string[][] = [[]];
  let inside = false;
  for (const l of lines) {
    if (/^\s*(?:```|~~~)/.test(l)) inside = !inside;
    if (!inside && /^---\s*$/.test(l)) all.push([]);
    else all.at(-1)!.push(l);
  }
  return all.map((s) => s.join("\n").trim()).filter(Boolean);
}

/** `beside`: the pictures beside the file can be read, too. They come last, so that links to the other parts stay right. */
export async function partsIn(source: string, file = "", beside = false): Promise<Part[]> {
  const text = source.replace(/\r\n?/g, "\n");
  if (/\.(ya?ml|json)$/i.test(file) || /^\s*(?:openapi|swagger)\s*:/m.test(text.slice(0, 500)) && !/^#/m.test(text)) return apiParts(text);
  if (/\.dbml$/i.test(file)) return [{ kind: "database", name: file.replace(/\.dbml$/i, ""), text: `## ${file.replace(/\.dbml$/i, "")}\n\n${fence("md2arch", fromDbml(text))}` }];
  const out: Part[] = [];
  const near: Part[] = [];
  const lines = text.replace(/^---\n[\s\S]*?\n---(?:\n|$)/, "").split("\n");
  // A deck of md2slides: slides with a line between them, and blocks with `:::`.
  const deck = /^---\n[\s\S]*?^app:[ \t]*["']?(?:md2)?slides\b[\s\S]*?\n---(?:\n|$)/m.test(text) && text.startsWith("---\n") && !lines.some((l) => /^\s*```(?:md2)?slides/.test(l)) || lines.some((l) => /^:::\s*\w/.test(l)) && !lines.some((l) => /^\s*```(?:md2)?slides/.test(l));
  if (deck) return slidesIn(lines).map((md, i): Part => { const name = nameOf(md) || `Slide ${i + 1}`; return { kind: "slide", name, text: `## ${name}\n\n${fence("md2slides", md)}` }; });
  let title = file.replace(/\.\w+$/, "") || "From your file";
  let words = "";
  /** What stands above a thing is what the voice says about it. */
  const add = (kind: Part["kind"], body: string, name = title) => {
    const said = cutAt(words, 220);
    out.push({ kind, name, text: `## ${name}\n\n${body}${said ? `\n\n@say ${said}` : ""}` });
    words = "";
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const f = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)[ \t]*(.*)$/.exec(l);
    if (f) {
      const inside: string[] = [];
      const end = new RegExp(`^ {0,3}${f[1][0]}{${f[1].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i])) inside.push(lines[i]);
      const [language, body] = [f[2].toLowerCase(), inside.join("\n")];
      if (!body.trim()) continue;
      if (/^(md2)?arch$/.test(language)) add("diagram", fence("md2arch", body));
      else if (/^(md2)?slides$/.test(language)) { const all = slidesIn(inside); for (const md of all) add("slide", fence("md2slides", md), (all.length > 1 && nameOf(md)) || title); }
      else if (language === "mermaid") { const md = fromMermaid(body); if (md) add("diagram", fence("md2arch", md)); }
      else if (language === "dbml") { if (/\bTable\s/i.test(body)) add("database", fence("md2arch", fromDbml(body))); }
      else if (language === "api") add("api", fence("api", body));
      else if (/^(openapi|ya?ml|json|swagger)$/.test(language) && /["']?(?:openapi|swagger)["']?\s*:/.test(body.slice(0, 300))) out.push(...(await apiParts(body)));
      else {
        const code = inside.slice(0, 16);
        add("code", fence([f[2] || "text", f[3].replace(/[{}"'`]/g, "").replace(/^(?:title|file(?:name)?)=/i, "").trim()].filter(Boolean).join(" "), code.join("\n")));
      }
      continue;
    }
    const head = /^#{1,6}[ \t]+(.+?)[ \t]*#*$/.exec(l);
    if (head) { title = plain(head[1]) || title; words = ""; continue; }
    const media = mediaIn(l.trim());
    if (media) { if (/^https:/i.test(media.src) && !/badge|shields\.io/i.test(media.src)) add("picture", l.trim(), media.text || title); else if (beside && /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(media.src) && !/^\w+:/.test(media.src)) near.push({ kind: "picture", name: media.text || title, text: `## ${media.text || title}\n\n${l.trim()}` }); continue; }
    const block = (is: RegExp) => { const from = i; while (i + 1 < lines.length && (is.test(lines[i + 1]) || (/^\s{2,}\S/.test(lines[i + 1])))) i++; return lines.slice(from, i + 1); };
    if (/^\s*\|.*\|\s*$/.test(l)) {
      const rows = block(/^\s*\|.*\|\s*$/);
      if (rows.length > 2) add("table", rows.slice(0, 8).join("\n"));
      continue;
    }
    if (/^\s*(?:[-*+]|\d+[.)])\s+\S/.test(l)) {
      const all = block(/^\s*(?:[-*+]|\d+[.)])\s+\S/).filter((x) => /^(?:[-*+]|\d+[.)])\s+\S/.test(x));
      if (all.length > 1) add("list", all.slice(0, 6).map((x) => { const m = /^([-*+]|\d+[.)])\s+(\[[ xX]\]\s+)?(.+)$/.exec(x)!; return `${m[1]} ${m[2] ?? ""}${cutAt(plain(m[3]), 90)}`; }).join("\n"));
      continue;
    }
    if (/^>\s?\S/.test(l)) {
      const all = block(/^>/).filter((x) => !/^>\s*\[!/.test(x));
      if (all.length) add("quote", all.slice(0, 4).join("\n"));
      continue;
    }
    if (!l.trim()) continue;
    if (!/^[<@:]|^-{3,}$/.test(l.trim())) words = `${words} ${plain(l)}`.trim();
  }
  return [...out, ...near];
}

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const METHODS = ["get", "post", "put", "patch", "delete"];
/** The calls of an API that is described with OpenAPI, each with an example. */
export async function apiParts(source: string): Promise<Part[]> {
  const { parse } = await import("yaml");
  const doc = parse(source, { maxAliasCount: 100 }) as Any;
  if (!doc || typeof doc !== "object" || !doc.paths) throw new Error("This file has no API in it. It has to be an OpenAPI file.");
  const real = (o: Any | undefined, deep = 0): Any => {
    if (!o || typeof o !== "object") return {};
    if (typeof o.$ref !== "string" || deep > 8) return o;
    return real(o.$ref.replace(/^#\//, "").split("/").reduce((x: Any | undefined, k: string) => x?.[k.replaceAll("~1", "/").replaceAll("~0", "~")], doc), deep + 1);
  };
  const sample = (schema: Any | undefined, deep = 0): unknown => {
    const s = real(schema);
    if (s.example !== undefined) return s.example;
    if (Array.isArray(s.examples)) return s.examples[0];
    if (s.const !== undefined) return s.const;
    if (s.default !== undefined) return s.default;
    if (s.enum) return s.enum[0];
    if (deep > 3) return null;
    if (s.allOf) return Object.assign({}, ...s.allOf.map((x: Any) => sample(x, deep + 1)));
    if (s.oneOf ?? s.anyOf) return sample((s.oneOf ?? s.anyOf)[0], deep + 1);
    const type = Array.isArray(s.type) ? s.type[0] : s.type;
    if (type === "object" || s.properties) return Object.fromEntries(Object.entries(s.properties ?? {}).slice(0, 6).map(([k, v]) => [k, sample(v as Any, deep + 1)]));
    if (type === "array") return [sample(s.items, deep + 1)];
    return type === "integer" || type === "number" ? (s.minimum ?? 1) : type === "boolean" ? true : s.format === "date-time" ? "2027-01-15T09:00:00Z" : s.format === "date" ? "2027-01-15" : s.format === "email" ? "ada@example.com" : s.format === "uuid" ? "7c9e6679" : "text";
  };
  const bodyOf = (holder: Any): unknown => {
    const json = Object.entries(real(holder).content ?? {}).find(([k]) => /json/.test(k))?.[1] as Any | undefined;
    if (!json) return undefined;
    if (json.example !== undefined) return json.example;
    const first = real(Object.values(json.examples ?? {})[0] as Any);
    return first.value ?? first.dataValue ?? (json.schema && sample(json.schema));
  };
  const write = (v: unknown) => {
    if (v === undefined || v === null) return "";
    const lines = JSON.stringify(v, null, 2).split("\n");
    return lines.length > 9 ? [...lines.slice(0, 8), "  …"].join("\n") : lines.join("\n");
  };
  const out: Part[] = [];
  for (const [path, item] of Object.entries(doc.paths as Any)) for (const m of METHODS) {
    const call = real(item as Any)[m];
    if (!call) continue;
    const answers = Object.entries(call.responses ?? {}) as [string, Any][];
    const [status, answer] = answers.find(([k]) => /^2/.test(k)) ?? answers[0] ?? ["200", {}];
    const name = plain(call.summary ?? call.operationId ?? `${m.toUpperCase()} ${path}`);
    const about = cutAt(plain(String(call.description ?? "").split(/\n\s*\n/)[0]), 200);
    const parts = [`${m.toUpperCase()} ${path}`, write(bodyOf(call.requestBody)), "", `${/^\d+$/.test(status) ? status : 200} ${cutAt(plain(String(real(answer).description ?? "OK")).split(/[.:;]/)[0], 34)}`, write(bodyOf(answer))];
    out.push({ kind: "api", name, text: `## ${name}\n\n${fence("api", parts.filter((p, i) => p || i === 2).join("\n"))}${about || name ? `\n\n@say ${about || `${name}.`}` : ""}` });
    if (out.length >= 80) return out;
  }
  return out;
}
