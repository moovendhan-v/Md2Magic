/**
 * Reads a Markdown file as images. Each heading, and each line with `---`, begins the next image. What is in it decides
 * how it looks: a list, a number, a table, code, a diagram, a picture. Lines that begin with `@` say more about it.
 */
import { type Adjust, adjustOf, type Extra, extraOf } from "./extras.ts";
import { sizeOf, type Size } from "./sizes.ts";

export interface Item { title: string; text: string; icon?: string; /** From `- [x]` and `- [ ]`. */ done?: boolean }
/** `deck.md#3`: a part of another file, and whether it was read. */
export interface Ref { path: string; part: string; line: number; got?: boolean }
export interface Sheet {
  id: number;
  /** Without marks. In `rich`, what is important is between `HOT` and `COLD`, and `\n` begins a new line. */
  title: string;
  rich: string;
  line: number;
  use?: string;
  useLine?: number;
  label?: string;
  button?: string;
  text: string;
  items: Item[];
  ordered: boolean;
  /** Lists below a `### Heading` each. */
  columns?: { title: string; items: Item[] }[];
  quote?: { text: string; by: string };
  number?: { value: string; text: string };
  table?: string[][];
  code?: { language: string; name?: string; lines: string[]; line: number };
  /** A picture of your own: the name of a file, or an address. */
  media?: { src: string; text: string; line: number };
  block?: { app: "arch" | "slides"; md: string; line: number };
  /** What it shows is in another file, and `lib/refs.ts` gets it from there. */
  ref?: Ref;
  /** What lies on top, in the order in which it is drawn. */
  extras?: (Extra & { line: number })[];
  /** Light and colours of the picture. */
  adjust?: Adjust & { line: number };
  /** The lines that its words come from, so that they can be changed in the image. */
  at: { text: number[]; items: number[]; quote: number[]; by?: number; number?: number; label?: number; button?: number; columns: { line: number; items: number[] }[] };
  /** What is different from the settings in this image. */
  own: Partial<Pick<Settings, "theme" | "accent" | "background" | "align" | "frame" | "sizes">>;
}
/** The newest rules and layouts that a file can ask for with `version:`. */
export const VERSION = 1;
export interface Settings {
  version: number;
  sizes: Size[];
  theme: "light" | "dark";
  accent: string;
  /** One of `CHOICES.background`, or a picture of your own. */
  background: string;
  font: (typeof CHOICES.font)[number];
  align: "left" | "center";
  frame: "none" | "browser" | "phone";
  brand: string;
  handle: string;
  logo: string;
  /** The number of the page, if there is more than one. */
  numbers: boolean;
  /** Whether a PNG has this file inside. */
  source: boolean;
}
export interface Doc { title: string; sheets: Sheet[]; settings: Settings; /** The text beside the images, from a block marked `caption`. */ caption: string }

export const ACCENT = "#c026d3";
export const HOT = "\u0002";
export const COLD = "\u0003";
export const CHOICES = {
  theme: ["light", "dark"], background: ["plain", "field", "gradient", "glow", "grid", "dots", "corner", "paper"],
  font: ["bold", "narrow", "clean", "serif", "mono"], align: ["left", "center"], frame: ["none", "browser", "phone"], numbers: ["true", "false"], source: ["true", "false"],
} as const;
const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|==|`)/g, "").replace(/\s*<br\s*\/?>\s*/gi, " ").replace(/\s+/g, " ").trim();
const rich = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|==)(.+?)\1/g, `${HOT}$2${COLD}`).replace(/(\*\*|__|==|`)/g, "").replace(/\s+/g, " ").replace(/\s*<br\s*\/?>\s*/gi, "\n").trim();
export const names = (s: string) => s.split(",").map((n) => n.trim()).filter(Boolean);

export function frontOf(md: string): [Record<string, string>, string] {
  const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(md);
  // A file can also begin with a line of `---` that opens an image.
  if (!m || !m[1].split("\n").every((l) => !l.trim() || /^([\w-]+:|#)/.test(l))) return [{}, md];
  const all = m[1].split("\n").flatMap((l) => {
    const kv = /^([\w-]+):[ \t]*(.*?)[ \t]*$/.exec(l);
    return kv ? [[kv[1].toLowerCase(), kv[2].replace(/^(["'])(.*)\1$/, "$2")]] : [];
  });
  return [Object.fromEntries(all), md.slice(m[0].length)];
}
export const isPictureFile = (id: string) => /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(id) && !/[\\]/.test(id);
export const isPicture = (id = "") => /^https:\/\/\S+$/i.test(id) || isPictureFile(id);
export const isColor = (v = "") => /^#[0-9a-f]{6}$/i.test(v);
const one = <T extends string>(v: string | undefined, of: readonly T[], or: T) => (of.includes(v as T) ? (v as T) : or);
export const sizesOf = (v = "") => names(v).flatMap((n) => sizeOf(n) ?? []).filter((s, i, all) => all.findIndex((x) => x.id === s.id) === i);
const settingsOf = (f: Record<string, string>): Settings => ({
  version: Math.max(1, Math.trunc(Number(f.version)) || 1),
  sizes: sizesOf(f.sizes ?? f.size).length ? sizesOf(f.sizes ?? f.size) : [sizeOf("linkedin")!],
  theme: one(f.theme, CHOICES.theme, "dark"),
  accent: isColor(f.accent) ? f.accent : ACCENT,
  background: isPicture(f.background) ? f.background : one(f.background, CHOICES.background, "plain"),
  font: one(f.font, CHOICES.font, "bold"),
  align: one(f.align, CHOICES.align, "left"),
  frame: one(f.frame, CHOICES.frame, "none"),
  brand: f.brand ?? "", handle: f.handle ?? "", logo: isPicture(f.logo) ? f.logo : "",
  numbers: f.numbers !== "false", source: f.source !== "false",
});

function itemOf(all: string): Item {
  const box = /^\[([ xX])\]\s+/.exec(all);
  const s = box ? all.slice(box[0].length) : all;
  const icon = /^:([a-z0-9-]+):\s*/.exec(s);
  const rest = icon ? s.slice(icon[0].length) : s;
  // `**Title** text`, `Title: text`, or only a title.
  const m = /^\*\*(.+?)\*\*[:.]?\s*(.*)$/.exec(rest) ?? /^(\d{1,2}:\d{2}|[^:`]{1,48}):\s+(.+)$/.exec(rest);
  return { title: plain(m?.[1] ?? rest).replace(/:$/, ""), text: plain(m?.[2] ?? ""), ...(icon && { icon: icon[1] }), ...(box && { done: box[1] !== " " }) };
}
/** `![What it is](photo.jpg)`, alone on its line. */
export function mediaIn(line: string): { src: string; text: string } | null {
  const m = /^!\[([^\]]*)\]\(\s*<?(.+?)>?\s*\)$/.exec(line.trim());
  return m && { text: plain(m[1]), src: m[2] };
}
export function refOf(src: string): Pick<Ref, "path" | "part"> | null {
  const m = /^([^#?]+\.(?:md|markdown|dbml))(?:#([^\s#]*))?$/i.exec(src.trim());
  if (!m) return null;
  let part = m[2] ?? "";
  try { part = decodeURIComponent(part); } catch { /* It stays as it is. */ }
  return { path: m[1], part };
}
/** The pictures in a slide of md2slides, where they stand in its text. */
export function imagesIn(md: string): { src: string; from: number; to: number }[] {
  const out: { src: string; from: number; to: number }[] = [];
  let gallery = false;
  let from = 0;
  for (const line of md.split("\n")) {
    if (/^\s*:::/.test(line)) gallery = /^\s*:::\s*gallery\b/.test(line);
    for (const m of line.matchAll(gallery ? /^(\s*-\s+)([^|]*?)(?=\s*(?:\||$))/g : /(!\[[^\]]*\]\(\s*|<!--.*?\bimage:[ \t]*)([^);]*?)(?=\s*(?:\)|;|-->))/g)) out.push({ src: m[2], from: from + m.index + m[1].length, to: from + m.index + m[1].length + m[2].length });
    from += line.length + 1;
  }
  return out;
}
export const isEmpty = (s: Sheet) => !s.text && !s.items.length && !s.block && !s.code && !s.table && !s.quote && !s.number && !s.columns && !s.media && !s.ref && !s.label && !s.button && !s.extras;
/** The words that can begin a line with `@`. */
export const WORDS = ["use", "label", "button", "sizes", "theme", "accent", "background", "align", "frame", "adjust", "add"] as const;
const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => plain(c.replace(/\\\|/g, "|")));

export function readDoc(source: string): Doc {
  const flat = source.replace(/\r\n?/g, "\n");
  const [front, body] = frontOf(flat);
  const doc: Doc = { title: front.title ?? "", sheets: [], settings: settingsOf(front), caption: "" };
  const lines = body.split("\n");
  /** The lines of the settings, which are above the text. */
  const above = flat.split("\n").length - lines.length;
  let sheet: Sheet | undefined;
  let column: { title: string; items: Item[] } | undefined;
  /** An image that a line with `---` opened, until there is something in it. */
  let bare: Sheet | undefined;
  const drop = () => { if (bare && isEmpty(bare) && !bare.use) doc.sheets.pop(); bare = undefined; };
  const open = (title: string, line: number) => {
    drop();
    column = undefined;
    sheet = { id: doc.sheets.length, title: plain(title), rich: rich(title), line, text: "", items: [], ordered: false, own: {}, at: { text: [], items: [], quote: [], columns: [] } };
    doc.sheets.push(sheet);
    return sheet;
  };
  for (let i = 0; i < lines.length; i++) {
    const at = above + i + 1;
    const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)[ \t]*(.*)$/.exec(lines[i]);
    if (fence) {
      const inside: string[] = [];
      const end = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i])) inside.push(lines[i]);
      const language = fence[2].toLowerCase();
      if (language === "caption") { doc.caption = [doc.caption, inside.join("\n").trim()].filter(Boolean).join("\n\n"); continue; }
      const s = sheet ?? open("", at);
      if (language === "md2arch" || language === "arch") s.block = { app: "arch", md: `\`\`\`md2arch\n${inside.join("\n")}\n\`\`\`\n`, line: at };
      else if (language === "md2slides" || language === "slides") s.block = { app: "slides", md: inside.join("\n"), line: at };
      else s.code = { language, lines: inside, line: at, ...(fence[3] && { name: plain(fence[3]) }) };
      continue;
    }
    const head = /^(#{1,2})[ \t]+(.+?)[ \t]*#*$/.exec(lines[i]);
    // A heading right below `---` belongs to it.
    if (head) { open(head[2], at); continue; }
    const text = lines[i].trim();
    if (/^-{3,}$/.test(text)) { bare = open("", at); continue; }
    if (!text || /^<!--.*-->$/.test(text)) continue;
    const s = sheet ?? open("", at);
    const sub = /^###+[ \t]+(.+?)[ \t]*#*$/.exec(text);
    if (sub) { (s.columns ??= []).push((column = { title: plain(sub[1]), items: [] })); s.at.columns.push({ line: at, items: [] }); continue; }
    const media = mediaIn(text);
    if (media) {
      const ref = refOf(/^!\[[^\]]*\]\(\s*<?(.+?)>?\s*\)$/.exec(text)?.[1] ?? "");
      if (ref) s.ref = { ...ref, line: at };
      else s.media = { ...media, line: at };
      continue;
    }
    const word = /^@([a-z]+)\b[ \t]*:?[ \t]*(.*)$/i.exec(text);
    if (word && (WORDS as readonly string[]).includes(word[1].toLowerCase())) {
      const [what, v] = [word[1].toLowerCase(), word[2].trim().replace(/^(["'])(.*)\1$/, "$2")];
      if (what === "use") Object.assign(s, { use: v.toLowerCase(), useLine: at });
      else if (what === "label" || what === "button") { s[what] = plain(v); s.at[what] = at; }
      else if (what === "add") { const e = extraOf(v); if (e) (s.extras ??= []).push({ ...e, line: at }); }
      else if (what === "adjust") { const a = adjustOf(v); if (a) s.adjust = { ...a, line: at }; }
      else if (what === "sizes") { if (sizesOf(v).length) s.own.sizes = sizesOf(v); }
      else if (what === "accent") { if (isColor(v)) s.own.accent = v; }
      else if (what === "background" ? isPicture(v) || (CHOICES.background as readonly string[]).includes(v) : (CHOICES[what as "theme"] as readonly string[]).includes(v)) Object.assign(s.own, { [what]: v });
      continue;
    }
    const quote = /^>[ \t]?(.*)$/.exec(text);
    if (quote) {
      const by = /^(?:—|--|-)[ \t]*(.+)$/.exec(quote[1]);
      s.quote ??= { text: "", by: "" };
      if (by) { s.quote.by = plain(by[1]); s.at.by = at; }
      else { if (quote[1]) s.at.quote.push(at); s.quote.text += (s.quote.text && quote[1] ? " " : "") + plain(quote[1]); }
    } else if (/^\|.*\|$/.test(text)) {
      if (!/^\|[\s:|-]+\|$/.test(text)) (s.table ??= []).push(cells(text));
    } else {
      const item = /^(?:([-*+])|(\d+)[.)])[ \t]+(.+)$/.exec(text);
      const number = /^\*\*([^*]*\d[^*]*)\*\*[:.]?\s*(.*)$/.exec(text);
      if (item) {
        (column ?? s).items.push(itemOf(item[3]));
        (column ? s.at.columns.at(-1)! : s.at).items.push(at);
        s.ordered ||= !!item[2];
      } else if (number && !s.number && numberIn(number[1])) { s.number = { value: plain(number[1]), text: plain(number[2]) }; s.at.number = at; }
      else { s.text += (s.text ? " " : "") + plain(text); s.at.text.push(at); }
    }
  }
  drop();
  if (!doc.title) doc.title = doc.sheets.find((s) => s.title)?.title || "Image";
  return doc;
}
/** The settings of one image: those of the file, with its own. */
export const lookOf = (doc: Doc, sheet: Sheet): Settings => ({ ...doc.settings, ...sheet.own });
/** Whether it is short enough to be shown as one large number. */
export const numberIn = (s: string) => /\d/.test(s) && s.length < 14;
/** The icons that a file needs. */
export const iconNames = (doc: Doc) => [...new Set(doc.sheets.flatMap((s) => [...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])].flatMap((i) => i.icon ?? []).concat(s.extras?.flatMap((e) => (e.kind === "icon" ? e.what : [])) ?? [])))];
/** All images that are made: each one in each of its sizes. A long image has all of them inside, so it is only one. */
export const shotsOf = (doc: Doc) => {
  const long = new Set<string>();
  return doc.sheets.flatMap((sheet) => lookOf(doc, sheet).sizes.flatMap((size) => (size.long && long.has(size.id) ? [] : (size.long && long.add(size.id), [{ sheet, size }]))));
};
/** What an image is called, for people. */
export const nameOf = (s: Sheet) => s.title || s.text || s.quote?.text || s.number?.value || s.media?.text || s.extras?.find((e) => e.kind === "text" || e.kind === "label")?.what.replaceAll("\\n", " ") || (s.block?.app === "slides" ? /^#{1,3}[ \t]+(.+)$/m.exec(s.block.md)?.[1].replace(/[*`=]/g, "") : "") || `Image ${s.id + 1}`;
