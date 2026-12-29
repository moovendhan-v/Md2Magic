/**
 * What a Markdown file has that a slide can show: slides, diagrams, lists, tables, code, quotes and pictures.
 * md2video and md2image name them the same way, so a link such as `notes.md#checkout` works in all of them.
 */
export type PartKind = "slide" | "diagram" | "list" | "table" | "code" | "quote" | "picture";
export interface Part {
  kind: PartKind;
  name: string;
  /** How a slide of this app writes it. Empty for a diagram of md2arch, which is shown as the picture beside its file. */
  md: string;
}
export const PART_NAMES: Record<PartKind, string> = { slide: "Slides", diagram: "Diagrams", list: "Lists", table: "Tables", code: "Code", quote: "Quotes", picture: "Pictures" };

const plain = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]{1,3}([^*_`]+)[*_`]{1,3}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]+/gu, "").trim().replace(/\s+/g, "-");
const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)/;
const endOf = (fence: string) => new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`);
const FRONT = /^---\n[\s\S]*?\n---(?:\n|$)/;

/** The slides of a deck, without what it says about all of them. */
function slidesIn(lines: string[]): string[] {
  const text = lines.join("\n");
  const own = /^\s*---\n(?:[\w-]+:.*\n)+---(?:\n|$)/.exec(text)?.[0] ?? "";
  const all: string[][] = [[]];
  let end: RegExp | null = null;
  for (const l of text.slice(own.length).split("\n")) {
    const f = FENCE.exec(l);
    if (end) {
      if (end.test(l)) end = null;
    } else if (f) end = endOf(f[1]);
    if (!end && /^---\s*$/.test(l)) all.push([]);
    else all.at(-1)!.push(l);
  }
  return all.map((s) => s.join("\n").trim()).filter(Boolean);
}
function titleOf(md: string): string {
  let end: RegExp | null = null;
  for (const l of md.split("\n")) {
    const f = FENCE.exec(l);
    if (end) {
      if (end.test(l)) end = null;
    } else if (f) end = endOf(f[1]);
    else {
      const head = /^#{1,3}[ \t]+(.+?)[ \t]*#*$/.exec(l);
      if (head) return plain(head[1]);
    }
  }
  return "";
}

export function partsIn(source: string, file = ""): Part[] {
  const text = source.replace(/\r\n?/g, "\n");
  const lines = text.replace(FRONT, "").split("\n");
  const inside = lines.some((l) => /^\s*```(?:md2)?slides/.test(l));
  const isDeck = !inside && (/^app:[ \t]*["']?(?:md2)?slides\b/m.test(FRONT.exec(text)?.[0] ?? "") || lines.some((l) => /^:::\s*\w/.test(l)));
  if (isDeck) return slidesIn(lines).map((md, i) => ({ kind: "slide", name: titleOf(md) || `Slide ${i + 1}`, md }));

  const out: Part[] = [];
  // Those beside the file come last: other apps can't always read them, and the numbers of the rest stay the same.
  const near: Part[] = [];
  let title = file.split("/").pop()!.replace(/\.\w+$/, "") || "Part";
  const add = (kind: PartKind, md: string, name = title) => void out.push({ kind, name, md });
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const f = FENCE.exec(l);
    if (f) {
      const from = i;
      const end = endOf(f[1]);
      while (++i < lines.length && !end.test(lines[i]));
      const body = lines.slice(from + 1, i);
      if (!body.join("").trim()) continue;
      const lang = f[2].toLowerCase();
      if (/^(md2)?slides$/.test(lang)) {
        const all = slidesIn(body);
        for (const md of all) add("slide", md, (all.length > 1 && titleOf(md)) || title);
      } else if (lang === "md2arch") add("diagram", "");
      else add(/^(arch|mermaid)$/.test(lang) ? "diagram" : "code", [...lines.slice(from, i), f[1]].join("\n"));
      continue;
    }
    const head = /^#{1,6}[ \t]+(.+?)[ \t]*#*$/.exec(l);
    if (head) {
      title = plain(head[1]) || title;
      continue;
    }
    const picture = /^!\[([^\]]*)\]\(\s*<?([^)>]+?)>?\s*\)$/.exec(l.trim());
    if (picture) {
      const name = plain(picture[1]) || title;
      if (/^https:/i.test(picture[2])) {
        if (!/badge|shields\.io/i.test(picture[2])) add("picture", l.trim(), name);
      } else if (/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(picture[2])) near.push({ kind: "picture", name, md: l.trim() });
      continue;
    }
    const block = (is: RegExp) => {
      const from = i;
      while (i + 1 < lines.length && (is.test(lines[i + 1]) || /^\s{2,}\S/.test(lines[i + 1]))) i++;
      return lines.slice(from, i + 1);
    };
    if (/^\s*\|.*\|\s*$/.test(l)) {
      const rows = block(/^\s*\|.*\|\s*$/);
      if (rows.length > 2) add("table", rows.join("\n"));
    } else if (/^\s*(?:[-*+]|\d+[.)])\s+\S/.test(l)) {
      const rows = block(/^\s*(?:[-*+]|\d+[.)])\s+\S/);
      if (rows.filter((r) => /^(?:[-*+]|\d+[.)])\s+\S/.test(r)).length > 1) add("list", rows.join("\n"));
    } else if (/^>\s?\S/.test(l)) {
      const rows = block(/^>/);
      if (rows.some((r) => !/^>\s*\[!/.test(r))) add("quote", rows.join("\n"));
    }
  }
  return [...out, ...near];
}

/** `3` is the third slide, `diagram-2` the second diagram, and anything else a heading. */
export function partAt(parts: Part[], at: string): Part | undefined {
  if (!at) return parts[0];
  const slides = parts.filter((p) => p.kind === "slide");
  if (/^\d+$/.test(at)) return (slides.length ? slides : parts)[Number(at) - 1];
  const [, kind, n] = /^([a-z]+)-(\d+)$/.exec(at) ?? [];
  return parts.find((p) => slug(p.name) === at.toLowerCase()) ?? parts.filter((p) => p.kind === kind)[Number(n) - 1];
}
/** The name of a part in a link. By its heading, so that it is still right when others are put before it. */
export function addressOf(parts: Part[], part: Part): string {
  const name = slug(part.name);
  if (name && !/^\d+$/.test(name) && !/^[a-z]+-\d+$/.test(name) && parts.filter((p) => slug(p.name) === name).length === 1) return name;
  const n = parts.filter((p) => p.kind === part.kind).indexOf(part) + 1;
  return part.kind === "slide" ? String(n) : `${part.kind}-${n}`;
}
/** The picture that md2arch keeps beside a file, for the diagram below a heading. */
export const pictureName = (file: string, part: Part) => file.replace(/\.\w+$/, "") + `.${part.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.svg`;
