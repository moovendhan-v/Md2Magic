/**
 * Reads a Markdown file as a film. `# Title` opens it, and each `## Heading` is a scene. What is in a scene says how it
 * is shown: a list, numbers, a table, code, a diagram, a slide. Lines that begin with `@say` are what the voice says.
 */
import { fromDbml, fromMermaid } from "./foreign.ts";
import { adjustOf, enterOf, extraOf, moveOf, TRANSITIONS, type Adjust, type Enter, type Extra, type Move, type Transition } from "./extras.ts";

export interface Beat {
  text: string;
  /** Where it is in the file, from 1. */
  line: number;
  /** Boxes of a diagram to look at, by name or id. An empty list is all of it. */
  show?: string[];
  /** The arrows of a diagram with these numbers. */
  step?: string;
  /** Seconds of silence before it, from `@wait`, and the lines that say so. */
  wait?: number;
  waitLines?: number[];
}
export interface Item {
  title: string;
  text: string;
  icon?: string;
  /** From `- [x]` and `- [ ]`. */
  done?: boolean;
}
/** `deck.md#3`: a part of another file, and whether it was read. */
export interface Ref { path: string; part: string; line: number; got?: boolean }
export interface Scene {
  id: number;
  title: string;
  line: number;
  /** The animation someone chose with `@use`. */
  use?: string;
  useLine?: number;
  beats: Beat[];
  /** Seconds that the scene stays longer: an `@wait` after its last line. */
  hold?: number;
  holdLines?: number[];
  text: string;
  items: Item[];
  /** Whether the items have numbers. */
  ordered: boolean;
  /** Lists below a `### Heading` each. */
  columns?: { title: string; items: Item[] }[];
  quote?: { text: string; by: string };
  number?: { value: string; text: string };
  table?: string[][];
  code?: { language: string; name?: string; lines: string[]; line: number };
  /** A picture or a video of your own: the name of a file or an address, and the second at which a video begins. */
  media?: { src: string; at: number; text: string; line: number };
  block?: { app: "arch" | "slides"; md: string; line: number };
  /** What it shows is in another file, and `lib/refs.ts` gets it from there. */
  ref?: Ref;
  /** How long it is, if someone said so. The voice is never cut off. */
  lasts?: { seconds: number; line: number };
  /** How it comes in, what the camera does, and its light and colours, with the lines that say so. */
  enter?: Enter & { line: number };
  camera?: Move & { line: number };
  adjust?: Adjust & { line: number };
  /** What lies on top of it. The last one is in front. */
  extras?: (Extra & { line: number })[];
}
export type Format = "wide" | "square" | "tall";
/** The newest rules and animations that a file can ask for with `version:`. */
export const VERSION = 1;
export interface Settings {
  version: number;
  voice: string;
  music: string;
  theme: "light" | "dark";
  format: Format;
  accent: string;
  /** How scenes come in that don't say it themselves. */
  transition: Transition;
  /** The last picture, which says what made it. */
  credit: boolean;
  /** Whether the MP4 has this file inside. */
  source: boolean;
}
export interface Film {
  title: string;
  scenes: Scene[];
  settings: Settings;
}

export const ACCENT = "#e11d48";
const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|`)/g, "").replace(/\s+/g, " ").trim();
const names = (s: string) => s.split(",").map((n) => n.trim()).filter(Boolean);

export function frontOf(md: string): [Record<string, string>, string] {
  const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(md);
  if (!m) return [{}, md];
  const all = m[1].split("\n").flatMap((l) => {
    const kv = /^([\w-]+):[ \t]*(.*?)[ \t]*$/.exec(l);
    return kv ? [[kv[1].toLowerCase(), kv[2].replace(/^(["'])(.*)\1$/, "$2")]] : [];
  });
  return [Object.fromEntries(all), md.slice(m[0].length)];
}

/** The parts of a picture that `@show` knows. */
export const PLACES: Record<string, [number, number]> = { left: [0.25, 0.5], right: [0.75, 0.5], top: [0.5, 0.25], bottom: [0.5, 0.75], middle: [0.5, 0.5], "top left": [0.25, 0.25], "top right": [0.75, 0.25], "bottom left": [0.25, 0.75], "bottom right": [0.75, 0.75] };
/** Music of your own: the name of a file, or an address. */
export const isMusicFile = (id: string) => /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i.test(id) && !/[\\/]/.test(id);
export const isOwnMusic = (id = "") => /^https:\/\/\S+$/i.test(id) || isMusicFile(id);

const one = <T extends string>(v: string | undefined, of: readonly T[], or: T) => (of.includes(v as T) ? (v as T) : or);
export const CHOICES = { music: ["none", "calm", "focus", "bright"], theme: ["light", "dark"], format: ["wide", "square", "tall"], transition: TRANSITIONS, voice: ["af_heart", "am_michael", "bf_emma", "bm_george", "eleanor", "otis", "edith", "frank", "none"] } as const;
const settingsOf = (f: Record<string, string>): Settings => ({
  version: Math.max(1, Math.trunc(Number(f.version)) || 1),
  voice: one(f.voice, CHOICES.voice, "af_heart"),
  music: isOwnMusic(f.music) ? f.music : one(f.music, CHOICES.music, "calm"),
  theme: one(f.theme, CHOICES.theme, "light"),
  format: one(f.format, CHOICES.format, "wide"),
  accent: /^#[0-9a-f]{6}$/i.test(f.accent ?? "") ? f.accent : ACCENT,
  transition: one(f.transition, CHOICES.transition, "sheet"),
  credit: f.credit !== "false",
  source: f.source !== "false",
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

/** `@say text`, `@show api, db: text`, `@step 2: text`, `@all: text`. */
function beatOf(line: string): Omit<Beat, "line"> | null {
  const m = /^@(say|all|show|step)\b[ \t]*(.*)$/i.exec(line);
  if (!m) return null;
  const [what, rest] = [m[1].toLowerCase(), m[2]];
  if (what === "say") return { text: plain(rest.replace(/^:\s*/, "")) };
  const at = rest.indexOf(":");
  const [about, text] = at < 0 ? [rest, ""] : [rest.slice(0, at), plain(rest.slice(at + 1))];
  if (what === "all") return { text: text || plain(about), show: [] };
  return what === "step" ? { text, step: about.trim() } : { text, show: names(about) };
}

/** `![What it is](photo.jpg)`, alone on its line. `clip.mp4#t=5` begins at the fifth second. */
export function mediaIn(line: string): { src: string; at: number; text: string } | null {
  const m = /^!\[([^\]]*)\]\(\s*<?(.+?)>?\s*\)$/.exec(line.trim());
  if (!m) return null;
  const at = /#t=(\d+(?:\.\d+)?)$/.exec(m[2]);
  return { text: plain(m[1]), src: at ? m[2].slice(0, at.index) : m[2], at: Number(at?.[1] ?? 0) };
}
export function refOf(src: string): Pick<Ref, "path" | "part"> | null {
  const m = /^([^#?]+\.(?:md|markdown|ya?ml|json|dbml))(?:#([^\s#]*))?$/i.exec(src.trim());
  if (!m) return null;
  let part = m[2] ?? "";
  try { part = decodeURIComponent(part); } catch { /* It stays as it is. */ }
  return { path: m[1], part };
}
/** The pictures in a slide of md2slides, where they stand in its text: images, rows of a gallery, and the image of a layout. */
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
const isEmpty = (s: Scene) => !s.text && !s.items.length && !s.beats.length && !s.block && !s.code && !s.table && !s.quote && !s.number && !s.columns && !s.media && !s.ref && !s.use && !s.hold && !s.extras && !s.enter && !s.camera && !s.adjust && !s.lasts;

const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => plain(c.replace(/\\\|/g, "|")));

export function readFilm(source: string): Film {
  const [front, body] = frontOf(source.replace(/\r\n?/g, "\n"));
  const film: Film = { title: front.title ?? "", scenes: [], settings: settingsOf(front) };
  let scene: Scene | undefined;
  const lines = body.split("\n");
  /** The lines of the settings, which are above the text. */
  const above = source.replace(/\r\n?/g, "\n").split("\n").length - lines.length;
  let column: { title: string; items: Item[] } | undefined;
  /** A scene that a line with `---` opened, until there is something in it. */
  let bare: Scene | undefined;
  const open = (title: string, line: number) => {
    if (bare && isEmpty(bare)) film.scenes.pop();
    bare = undefined;
    column = undefined;
    scene = { id: film.scenes.length, title, line, beats: [], text: "", items: [], ordered: false };
    film.scenes.push(scene);
    return scene;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const at = above + i + 1;
    const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)[ \t]*(.*)$/.exec(line);
    if (fence) {
      const inside: string[] = [];
      const end = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i])) inside.push(lines[i]);
      const s = scene ?? open(film.title, at);
      const language = fence[2].toLowerCase();
      if (language === "md2arch" || language === "arch") s.block = { app: "arch", md: `\`\`\`md2arch\n${inside.join("\n")}\n\`\`\`\n`, line: at };
      else if (language === "md2slides" || language === "slides") s.block = { app: "slides", md: inside.join("\n"), line: at };
      else if (language === "dbml") s.block = { app: "arch", md: `\`\`\`md2arch\n${fromDbml(inside.join("\n"))}\n\`\`\`\n`, line: at };
      else if (language === "mermaid" && fromMermaid(inside.join("\n"))) s.block = { app: "arch", md: `\`\`\`md2arch\n${fromMermaid(inside.join("\n"))}\n\`\`\`\n`, line: at };
      else s.code = { language, lines: inside, line: at, ...(fence[3] && { name: plain(fence[3]) }) };
      continue;
    }
    const head = /^(#{1,2})[ \t]+(.+?)[ \t]*#*$/.exec(line);
    if (head) {
      open(plain(head[2]), at);
      if (head[1] === "#" && !film.title) film.title = plain(head[2]);
      continue;
    }
    const text = line.trim();
    if (/^-{3,}$/.test(text)) {
      bare = open("", at);
      continue;
    }
    if (!text || /^<!--.*-->$/.test(text)) continue;
    const s = scene ?? open(film.title, at);
    const sub = /^###+[ \t]+(.+?)[ \t]*#*$/.exec(text);
    if (sub) {
      (s.columns ??= []).push((column = { title: plain(sub[1]), items: [] }));
      continue;
    }
    const media = mediaIn(text);
    if (media) {
      const ref = refOf(/^!\[[^\]]*\]\(\s*<?(.+?)>?\s*\)$/.exec(text)?.[1] ?? "");
      if (ref) s.ref = { ...ref, line: at };
      else s.media = { ...media, line: at };
      continue;
    }
    const said = beatOf(text);
    const quote = /^>[ \t]?(.*)$/.exec(text);
    const use = /^@use[ \t]+:?[ \t]*([\w-]+)$/i.exec(text);
    const wait = /^@wait[ \t]*:?[ \t]*(\d+(?:\.\d+)?)[ \t]*s?$/i.exec(text);
    const more = /^@(enter|camera|adjust|add)\b[ \t]*:?[ \t]*(.*)$/i.exec(text);
    if (more) {
      const [what, rest] = [more[1].toLowerCase(), more[2]];
      const extra = what === "add" && extraOf(rest);
      const enter = what === "enter" && enterOf(rest);
      const camera = what === "camera" && moveOf(rest);
      const adjust = what === "adjust" && adjustOf(rest);
      if (extra) (s.extras ??= []).push({ ...extra, line: at });
      if (enter) s.enter = { ...enter, line: at };
      if (camera) s.camera = { ...camera, line: at };
      if (adjust) s.adjust = { ...adjust, line: at };
      // What can't be read is said by `check`, and never shown as text.
    } else if (/^@length\b/i.test(text)) {
      const long = /^@length[ \t]*:?[ \t]*(\d+(?:\.\d+)?)[ \t]*s?$/i.exec(text);
      if (long) s.lasts = { seconds: Math.min(600, Math.max(0.5, Number(long[1]))), line: at };
    } else if (wait) {
      s.hold = Math.min(60, (s.hold ?? 0) + Number(wait[1]));
      (s.holdLines ??= []).push(at);
    } else if (use) Object.assign(s, { use: use[1].toLowerCase(), useLine: at });
    else if (said) {
      // What waited at the end of the scene until now waits before this line.
      s.beats.push({ ...said, line: at, ...(s.hold !== undefined && { wait: s.hold, waitLines: s.holdLines }) });
      delete s.hold;
      delete s.holdLines;
    }
    else if (quote) {
      const by = /^(?:—|--|-)[ \t]*(.+)$/.exec(quote[1]);
      s.quote ??= { text: "", by: "" };
      if (by) s.quote.by = plain(by[1]);
      else s.quote.text += (s.quote.text && quote[1] ? " " : "") + plain(quote[1]);
    }
    else if (/^\|.*\|$/.test(text)) {
      if (!/^\|[\s:|-]+\|$/.test(text)) (s.table ??= []).push(cells(text));
    } else {
      const item = /^(?:([-*+])|(\d+)[.)])[ \t]+(.+)$/.exec(text);
      const number = /^\*\*([^*]*\d[^*]*)\*\*[:.]?\s*(.*)$/.exec(text);
      if (item) {
        (column ?? s).items.push(itemOf(item[3]));
        s.ordered ||= !!item[2];
      } else if (number && !s.number) s.number = { value: plain(number[1]), text: plain(number[2]) };
      else s.text += (s.text ? " " : "") + plain(text);
    }
  }
  if (bare && isEmpty(bare)) film.scenes.pop();
  if (!film.title) film.title = film.scenes[0]?.title || "A film";
  return film;
}
/** The icons that a film needs. */
export const iconNames = (film: Film) => [...new Set(film.scenes.flatMap((s) => [...(s.extras?.flatMap((e) => (e.kind === "icon" ? [{ icon: e.what }] : [])) ?? []), ...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])].flatMap((i) => i.icon ?? [])))];
