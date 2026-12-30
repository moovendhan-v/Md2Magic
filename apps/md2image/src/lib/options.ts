import ARCH_ICONS from "./arch-icons.json" with { type: "json" };
import { ACCENT, frontOf, imagesIn, mediaIn, readDoc, sizesOf, WORDS, type Sheet } from "./doc.ts";
import { setSetting } from "./setting.ts";
import { pixels, SIZES } from "./sizes.ts";

/** What else can stand in a place of the text. The text itself says where that is, so a click on it opens a menu. */
export interface Option { value: string; name?: string; about?: string; group?: string }
export interface Menu {
  title: string;
  /** How it is shown. `layout`: the image in each layout. `look`: the diagram in each style. `own`: a picture of your own. `slides`: another slide of md2slides. `many`: more than one can be chosen. */
  kind: "list" | "many" | "own" | "slides" | "icon" | "arch-icon" | "look" | "color" | "layout";
  value: string;
  options: Option[];
  /** The text after a choice. */
  pick(value: string): string;
  /** It adds something, so the menu has done its work after one choice. */
  once?: boolean;
  sheet?: number;
  /** The text of the diagram. */
  block?: string;
}
export interface Spot { /** From 1. */ line: number; /** Columns. */ from: number; to: number; menu(): Menu }

const plain = (...of: string[]): Option[] => of.map((value) => ({ value }));
const YES: Option[] = [{ value: "true", name: "Yes" }, { value: "false", name: "No" }];
/** The choice that asks for a file. */
export const OWN = "+";
const BACKGROUNDS: Option[] = [
  { value: "plain", name: "Plain", about: "Black or white" }, { value: "field", name: "Your colour", about: "All of it" }, { value: "gradient", name: "Gradient", about: "Your colour, getting darker" }, { value: "glow", name: "Glow", about: "Your colour shines from two corners" },
  { value: "grid", name: "Grid", about: "Fine lines" }, { value: "dots", name: "Dots", about: "Small points" }, { value: "corner", name: "Corner", about: "A round shape in a corner" }, { value: "paper", name: "Paper", about: "Warm, like a book" }, { value: OWN, name: "A picture of your own", about: "Made darker, so that words can be read" },
];
const FONTS: Option[] = [{ value: "bold", name: "Bold", about: "Wide and loud" }, { value: "narrow", name: "Narrow", about: "High letters, for thumbnails" }, { value: "clean", name: "Clean", about: "Calm and modern" }, { value: "serif", name: "Serif", about: "Like a newspaper" }, { value: "mono", name: "Mono", about: "Like code" }];
const ALIGN: Option[] = [{ value: "left", name: "Left" }, { value: "center", name: "Centre" }];
const FRAMES: Option[] = [{ value: "none", name: "No frame" }, { value: "browser", name: "Browser", about: "Around a screenshot of a website" }, { value: "phone", name: "Phone", about: "Around a screenshot of an app" }];
export const SIZE_OPTIONS: Option[] = SIZES.map((s) => ({ value: s.id, name: s.name, about: `${pixels(s)}. ${s.about}` }));
interface Setting { title: string; about: string; options: Option[]; usual: string; kind?: Menu["kind"]; free?: boolean }
export const SETTINGS: Record<string, Setting> = {
  sizes: { title: "Where will you post it?", about: "Posts, stories, thumbnails and more", options: SIZE_OPTIONS, usual: "linkedin", kind: "many" },
  theme: { title: "Theme", about: "Light or dark", options: [{ value: "light", name: "Light" }, { value: "dark", name: "Dark" }], usual: "dark" },
  accent: { title: "Your colour", about: "The main colour", options: [], usual: `"${ACCENT}"`, kind: "color" },
  background: { title: "Background", about: "What lies behind the words", options: BACKGROUNDS, usual: "glow" },
  font: { title: "Letters of the headings", about: "Bold, narrow, clean, serif or mono", options: FONTS, usual: "bold" },
  align: { title: "Where the words stand", about: "Left or centre", options: ALIGN, usual: "center" },
  frame: { title: "Frame of a screenshot", about: "A browser or a phone around pictures", options: FRAMES, usual: "browser" },
  brand: { title: "Your name", about: "Stands at the bottom of each image", options: [], usual: "Your name", free: true },
  handle: { title: "Your handle", about: "Such as @yourname, or your website", options: [], usual: "\"@yourname\"", free: true },
  logo: { title: "Your logo", about: "Or a photo of you", options: [], usual: "", kind: "own" },
  numbers: { title: "Page numbers, if there are several images", about: "Such as 2/5, with an arrow", options: YES, usual: "true" },
  source: { title: "Put this text into a PNG, to open it again", about: "Whether a PNG has this text inside", options: YES, usual: "true" },
};
const LANGUAGES: Option[] = [
  { value: "console", about: "A terminal. Lines with `$` are commands" }, { value: "diff", about: "What changed, with `+` and `-`" },
  ...plain("ts", "js", "tsx", "python", "go", "rust", "java", "csharp", "php", "ruby", "sql", "json", "yaml", "http", "bash", "html", "css", "dockerfile"),
];
/** The ten styles of md2arch, and what each is for. */
export const LOOKS: Option[] = ([
  ["", "Plain", "The usual look of md2arch"], ["client-clean", "Client Clean", "Proposals and solution designs"], ["aws-frames", "AWS Frames", "Cloud architecture, for engineers"],
  ["dark-glow", "Dark Glow", "Talks, videos and developer pages"], ["hand-sketch", "Hand Sketch", "Blog posts, workshops and first ideas"], ["colour-bands", "Colour Bands", "An overview for managers"],
  ["mono-line", "Mono Line", "Papers, books and print"], ["blueprint", "Blueprint", "Networks and infrastructure"], ["pastel-flow", "Pastel Flow", "Onboarding and journeys"],
  ["swim-lanes", "Swim Lanes", "A process that several teams share"], ["icon-story", "Icon Story", "Social posts and lessons"],
] as const).map(([value, name, about]) => ({ value, name, about }));
const SHAPES: Option[] = [{ value: "box", about: "The usual one" }, { value: "pill", about: "A beginning or an end" }, { value: "diamond", about: "A decision" }, { value: "cylinder", about: "Something that stores" }, { value: "text", about: "Only text, without a box" }];
const ARROWS: Option[] = [{ value: "->", about: "A request" }, { value: "-->", about: "Dashed: an answer, or later" }, { value: "<->", about: "In both directions" }];
const KINDS: Option[] = [{ value: "architecture", about: "Systems and what they are made of" }, { value: "flowchart", about: "Steps and decisions" }, { value: "sequence", about: "Messages, one after the other" }];
/** The variants of the blocks of md2slides. */
const VARIANTS: Record<string, string[]> = {
  cards: ["grid", "glass", "outline", "numbered", "iconLeft", "accent", "quote", "quoteLines"], stats: ["boxed", "plain", "bar", "big"], list: ["dot", "check", "number", "boxed"],
  flow: ["pipeline", "steps", "stack", "hub", "cycle", "funnel", "pyramid"], chart: ["column", "bar", "line", "donut", "pie", "rings"], gallery: ["grid", "strip", "circles", "mosaic"],
  timeline: ["h", "v"], terminal: ["chrome", "bare"], csv: ["table", "bar", "line", "column"], counter: ["up", "flip"],
};
const SLIDE: Record<string, string[]> = { theme: ["zinc", "slate", "stone", "night"], mode: ["light", "dark"], font: ["geist", "grotesk", "plex", "editorial", "mono"], bg: ["solid", "gradient", "mesh", "grid", "dots", "spotlight"] };
const NEW = { icon: "server", shape: "pill", color: "#2563eb" };

/** The boxes and groups of a diagram, and its arrows with a number. */
export function partsOf(md: string) {
  const boxes: Option[] = [];
  const steps: Option[] = [];
  const nameOf = new Map<string, string>();
  for (const line of md.split("\n")) {
    const l = line.trim();
    if (/^(```|~~~|diagram\s|direction\s|title\s|style\s*:)/.test(l)) continue;
    const step = /^(\d+[a-z]?)[.)]\s+(.*?)(?:\s*\[[^\]]*\])?$/.exec(l);
    if (step) steps.push({ value: step[1], about: step[2] });
    if (/<?--?>/.test(l.replace(/"[^"]*"/g, ""))) {
      for (const id of l.replace(/^\d+[a-z]?[.)]\s*/, "").replace(/\s*\[[^\]]*\]\s*$/, "").replace(/\s*:.*$/, "").split(/\s*(?:<->|-->|->)\s*/)) if (/^[\w.-]+$/.test(id) && !nameOf.has(id)) nameOf.set(id, "");
      continue;
    }
    const box = /^(?:(?:group|entity)\s+)?([A-Za-z_][\w.-]*)(?:\s+"([^"]*)")?/.exec(l);
    if (box) nameOf.set(box[1], box[2]?.split("|")[0].trim() ?? "");
  }
  for (const [value, name] of nameOf) boxes.push({ value, about: name });
  return { boxes, steps };
}

export function spotsOf(source: string): Spot[] {
  // Places are counted in the text as it is shown. A text field has no other ends of lines.
  const lines = source.split("\n");
  const doc = readDoc(source);
  const spots: Spot[] = [];
  const all = (l: string[]) => l.join("\n");
  const put = (line: number, from: number, to: number, text: string) => all(lines.map((l, i) => (i === line - 1 ? l.slice(0, from) + text + l.slice(to) : l)));
  const add = (line: number, from: number, to: number, menu: Omit<Menu, "value" | "pick"> & Partial<Menu>) => {
    if (from < 0) return;
    const now = lines[line - 1].slice(from, to);
    spots.push({ line, from, to, menu: () => ({ value: now, pick: (v) => put(line, from, to, v), ...menu }) });
  };
  const color = (line: number, from: number, to: number, title: string, quoted = false) =>
    add(line, from, to, { title, kind: "color", options: [], value: lines[line - 1].slice(from, to).replace(/"/g, ""), pick: (v) => put(line, from, to, quoted ? `"${v}"` : v) });

  /** A diagram: the lines `a` to `b`, from 0. */
  const arch = (a: number, b: number, sheet?: Sheet) => {
    const block = lines.slice(a, b);
    const styleAt = block.findIndex((l) => /^\s*style(\s*:|\s)/.test(l) && !l.includes('"'));
    const kindAt = block.findIndex((l) => /^\s*diagram\s/.test(l));
    const kind = /^\s*diagram\s+(\w+)/.exec(block[kindAt] ?? "")?.[1] ?? "architecture";
    const look: Omit<Menu, "value" | "pick"> & Partial<Menu> = {
      title: "The look of this diagram", kind: "look", options: LOOKS, block: block.join("\n"), sheet: sheet?.id,
      value: styleAt < 0 ? "" : block[styleAt].replace(/^\s*style\s*:?\s*/, "").replace(/"/g, "").trim(),
      pick: (v) => {
        const now = [...block];
        if (styleAt >= 0) now.splice(styleAt, 1, ...(v ? [`style: ${v}`] : []));
        else if (v) now.splice(kindAt + 1, 0, `style: ${v}`);
        return all([...lines.slice(0, a), ...now, ...lines.slice(b)]);
      },
    };
    const styled = kind === "architecture" || kind === "flowchart";
    const fence = /^(\s*(?:`{3,}|~{3,})[ \t]*)([\w-]+)/.exec(lines[a - 1] ?? "");
    if (fence && styled) add(a, fence[1].length, fence[0].length, look);
    let table = false;
    block.forEach((l, i) => {
      const n = a + i + 1;
      if (table) { if (l.trim() === "}") table = false; return; }
      const word = /^(\s*(diagram|direction|style)\s*:?\s*)("?[\w -]*"?)\s*$/.exec(l);
      if (word && !/<?--?>/.test(l)) {
        const [from, to] = [word[1].length, word[1].length + word[3].trimEnd().length];
        if (word[2] === "style") return add(n, from, to, look);
        if (word[2] === "direction") return add(n, from, to, { title: "Direction", kind: "list", options: [{ value: "right", about: "From left to right" }, { value: "down", about: "From top to bottom" }] });
        if (styled) add(n, l.indexOf("diagram"), l.indexOf("diagram") + 7, look);
        return kind === "erd" ? undefined : add(n, from, to, { title: "Kind of diagram", kind: "list", options: KINDS });
      }
      const bare = l.replace(/"[^"]*"/g, (m) => "_".repeat(m.length));
      const bracket = /\[([^\]]*)\]/.exec(bare);
      const edge = /<->|-->|->/.test(bare);
      const own = /^(\s*(?:(group|entity)\s+)?)([A-Za-z_][\w.-]*)(\s+_+)?\s*(\[[^\]]*\])?\s*\{?\s*$/.exec(bare);
      if (own && !edge && !/^(title|diagram|direction|style)$/.test(own[3])) {
        const has = bracket?.[1] ?? "";
        const more = ([["icon", "A picture in the box"], ["shape", "Box, pill, diamond, cylinder"], ["color", "Its own colour"]] as const).filter(([k]) => !new RegExp(`\\b${k}\\s*:`).test(has) && !(own[2] && k === "shape"));
        const end = (own[1] + own[3] + (own[4] ?? "")).length;
        if (more.length) add(n, own[1].length, own[1].length + own[3].length, {
          title: own[2] ? "Add to this group" : "Add to this box", kind: "list", once: true, value: "", options: more.map(([value, about]) => ({ value, about })),
          pick: (v) => (bracket ? put(n, bracket.index + bracket[0].length - 1, bracket.index + bracket[0].length - 1, `${has.trim() ? ", " : ""}${v}: ${NEW[v as keyof typeof NEW]}`) : put(n, end, end, ` [${v}: ${NEW[v as keyof typeof NEW]}]`)),
        });
        if (own[2] === "entity") table = true;
      }
      if (edge) for (const m of bare.replace(/:\s.*$/, "").matchAll(/<->|-->|->/g)) add(n, m.index, m.index + m[0].length, { title: "Kind of arrow", kind: "list", options: ARROWS });
      if (bracket) for (const m of bracket[1].matchAll(/\b(icon|shape|color)(\s*:\s*)([^,]*?)(?=\s*(?:,|$))/g)) {
        const from = bracket.index + 1 + m.index + m[1].length + m[2].length;
        const to = from + m[3].length;
        if (m[1] === "color") color(n, from, to, "Colour");
        else if (m[1] === "shape") add(n, from, to, { title: "Shape", kind: "list", options: SHAPES });
        else add(n, from, to, { title: "Icon", kind: "arch-icon", options: plain(...ARCH_ICONS.split(" ")) });
      }
    });
  };
  const slides = (a: number, b: number) => {
    const text = lines.slice(a, b).join("\n");
    for (const { src, from, to } of imagesIn(text)) {
      const line = a + text.slice(0, from).split("\n").length;
      const start = text.lastIndexOf("\n", from - 1) + 1;
      const [x, y] = [from - start, to - start];
      // A place without a picture yet is clicked by its name.
      const l = lines[line - 1];
      add(line, src ? x : Math.max(0, l.lastIndexOf("![", x), l.lastIndexOf("image:", x)), src ? y : l.slice(0, y).trimEnd().length + (l[y] === ")" ? 1 : 0), { title: "Picture", kind: "own", options: [], value: src, pick: (v) => put(line, x, y, l.startsWith("-->", y) ? `${v} ` : v) });
    }
    let front = /^---\s*$/.test(lines[a] ?? "");
    for (let i = a; i < b; i++) {
      const l = lines[i];
      const n = i + 1;
      if (front && i > a && /^---\s*$/.test(l)) front = false;
      const set = front && /^(\w+)(:\s*)(\S+)\s*$/.exec(l);
      if (set && SLIDE[set[1]]) add(n, set[1].length + set[2].length, l.trimEnd().length, { title: `The ${set[1]} of the slide`, kind: "list", options: plain(...SLIDE[set[1]]) });
      if (set && set[1] === "accent") color(n, set[1].length + set[2].length, l.trimEnd().length, "The colour of the slide", set[3].startsWith('"'));
      const block = /^(\s*:::\s*)(\w+)/.exec(l);
      if (block && VARIANTS[block[2]]) {
        const style = /\bstyle=([\w-]*)/.exec(l);
        const options = plain(...VARIANTS[block[2]]);
        const end = block[0].length;
        const menu = { title: `The look of these ${block[2]}`, kind: "list" as const, options, value: style?.[1] || VARIANTS[block[2]][0], pick: (v: string) => (style ? put(n, style.index + 6, style.index + style[0].length, v) : put(n, end, end, ` style=${v}`)) };
        add(n, block[1].length, end, menu);
        if (style) add(n, style.index + 6, style.index + style[0].length, menu);
        const cols = /\bcols=(\d)/.exec(l);
        if (cols) add(n, cols.index + 5, cols.index + 6, { title: "How many side by side", kind: "list", options: plain("1", "2", "3", "4") });
      }
      const note = /^\s*>\s*\[!(\w+)\]/.exec(l);
      if (note) add(n, l.indexOf("!") + 1, l.indexOf("]"), { title: "Kind of note", kind: "list", options: plain("NOTE", "TIP", "WARNING", "DANGER", "SUCCESS") });
      const layout = /<!--\s*layout:\s*(left|center|statement)\b/.exec(l);
      if (layout) add(n, layout.index + layout[0].length - layout[1].length, layout.index + layout[0].length, { title: "Layout of the slide", kind: "list", options: plain("left", "center", "statement") });
    }
  };

  /** The place of a value, in the settings or behind `@`. */
  const value = (n: number, from: number, to: number, name: string, sheet?: Sheet) => {
    const s = SETTINGS[name];
    if (!s || s.free) return;
    const now = lines[n - 1].slice(from, to).replace(/["']/g, "");
    if (name === "accent") return color(n, from, to, s.title, true);
    if (name === "sizes") {
      const chosen = sizesOf(now).map((z) => z.id);
      return add(n, from, to, { title: sheet ? "Only in these sizes" : s.title, kind: "many", options: s.options, value: chosen.join(","), pick: (v) => {
        const next = chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v];
        return next.length ? put(n, from, to, next.join(", ")) : source;
      } });
    }
    add(n, from, to, { title: s.title, kind: s.kind ?? "list", options: s.options, value: now, sheet: sheet?.id });
  };

  let i = 0;
  if (frontOf(source)[1] !== source) {
    const front = lines.findIndex((l, k) => k > 0 && /^---[ \t]*$/.test(l));
    const has = new Set<string>();
    for (i = 1; i < front; i++) {
      const m = /^(([\w-]+):[ \t]*)(.*?)[ \t]*$/.exec(lines[i]);
      const name = (m?.[2].toLowerCase() ?? "").replace(/^size$/, "sizes");
      if (!m || !SETTINGS[name]) continue;
      has.add(name);
      value(i + 1, m[1].length, Math.max(m[1].length, m[0].trimEnd().length), name);
    }
    const more = Object.entries(SETTINGS).filter(([name]) => !has.has(name));
    if (more.length) for (const line of [1, front + 1]) add(line, 0, 3, { title: "Add a setting", kind: "list", once: true, value: "", options: more.map(([v, { about }]) => ({ value: v, about })), pick: (v) => setSetting(source, v, SETTINGS[v].usual) });
    i = front + 1;
  }
  const sheetAt = (line: number) => doc.sheets.findLast((s) => s.line <= line);
  for (; i < lines.length; i++) {
    const l = lines[i];
    const n = i + 1;
    const fence = /^( {0,3}(`{3,}|~{3,})[ \t]*)([\w+#-]*)/.exec(l);
    const sheet = sheetAt(n);
    if (fence) {
      const from = i + 1;
      const end = new RegExp(`^ {0,3}${fence[2][0]}{${fence[2].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i]));
      if (/^(md2)?arch$/i.test(fence[3])) arch(from, i, sheet);
      else if (/^(md2)?slides$/i.test(fence[3])) {
        add(n, fence[1].length, fence[0].length, { title: "Another slide", kind: "slides", options: [], sheet: sheet?.id });
        slides(from, i);
      }
      else add(n, fence[1].length, fence[0].length, { title: "Language", kind: "list", options: LANGUAGES });
      continue;
    }
    const at = /^(\s*@([a-z]+)[ \t]*:?[ \t]*)(.*?)[ \t]*$/i.exec(l);
    const word = at?.[2].toLowerCase() ?? "";
    if (at && sheet && (WORDS as readonly string[]).includes(word)) {
      const end = Math.max(at[1].length, l.trimEnd().length);
      if (word === "use") add(n, at[1].length, end, { title: "Show this image as", kind: "layout", options: [], sheet: sheet.id });
      else value(n, at[1].length, end, word, sheet);
      continue;
    }
    const own = mediaIn(l);
    if (own) {
      const from = l.lastIndexOf(own.src);
      add(n, from, from + own.src.length, { title: "Picture", kind: "own", options: [], sheet: sheet?.id });
      continue;
    }
    const icon = /^(\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?):([a-z0-9-]+):/.exec(l);
    if (icon) add(n, icon[1].length + 1, icon[0].length - 1, { title: "Icon", kind: "icon", options: [] });
    const box = /^(\s*[-*+]\s+\[)([ xX])\]\s/.exec(l);
    if (box) add(n, box[1].length - 1, box[1].length + 2, { title: "Is it done?", kind: "list", value: box[2] === " " ? "[ ]" : "[x]", options: [{ value: "[x]", name: "Done" }, { value: "[ ]", name: "Open" }] });
  }
  return spots.sort((a, b) => a.line - b.line || a.from - b.from);
}
