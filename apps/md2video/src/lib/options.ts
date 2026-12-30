import ARCH_ICONS from "./arch-icons.json" with { type: "json" };
import { setWait } from "./edit.ts";
import { MOVES, TRANSITIONS } from "./extras.ts";
import { ACCENT, imagesIn, isOwnMusic, mediaIn, PLACES, readFilm, type Scene } from "./film.ts";
import { BEST, FAST, FORMATS, MUSIC, THEMES, type Named } from "./names.ts";
import { setSetting } from "./setting.ts";

/** What else can stand in a place of the text. The text itself says where that is, so a click on it opens a menu. */
export interface Option { value: string; name?: string; about?: string; group?: string }
export interface Menu {
  title: string;
  /** How it is shown. `animation`: the scene in each animation. `look`: the diagram in each style. `own`: a picture or a video of your own. `slides`: another slide of md2slides. `many`: more than one can be chosen. */
  kind: "list" | "many" | "own" | "slides" | "icon" | "arch-icon" | "look" | "color" | "number" | "animation";
  value: string;
  options: Option[];
  /** The text after a choice. */
  pick(value: string, /** Seconds, of a video. */ length?: number): string;
  /** It adds something, so the menu has done its work after one choice. */
  once?: boolean;
  scene?: number;
  /** The text of the diagram. */
  block?: string;
}
export interface Spot { /** From 1. */ line: number; /** Columns. */ from: number; to: number; menu(): Menu }

const named = (of: Named, group?: string): Option[] => of.map(([value, name]) => ({ value, name, group }));
const plain = (...of: string[]): Option[] => of.map((value) => ({ value }));
const YES: Option[] = [{ value: "true", name: "Yes" }, { value: "false", name: "No" }];
const SETTINGS: Record<string, { title: string; about: string; options: Option[]; usual: string }> = {
  format: { title: "Format", about: "Wide, square or tall", options: named(FORMATS), usual: "wide" },
  theme: { title: "Theme", about: "Light or dark", options: named(THEMES), usual: "light" },
  voice: { title: "Voice", about: "Who speaks", options: [...named(FAST, "Fast: plays almost at once"), ...named(BEST, "Most natural: takes longer"), { value: "none", name: "No voice", group: "Silent" }], usual: "af_heart" },
  music: { title: "Music", about: "What plays in the background", options: named(MUSIC), usual: "calm" },
  transition: { title: "How scenes come in", about: "Unless a scene says it itself with `@enter`", options: plain(...TRANSITIONS), usual: "sheet" },
  accent: { title: "The colour of the film", about: "The main colour", options: [], usual: `"${ACCENT}"` },
  credit: { title: "The last picture, which says what made it", about: "Whether the last picture says what made it", options: YES, usual: "true" },
  source: { title: "Put this text into the MP4, to open it again", about: "Whether the MP4 has this text inside", options: YES, usual: "true" },
};
const LANGUAGES: Option[] = [
  { value: "console", about: "A terminal. Lines with `$` are typed" }, { value: "diff", about: "What changed, with `+` and `-`" },
  { value: "api", about: "A call to an API and its answer" }, { value: "dbml", about: "Tables of a database" }, { value: "mermaid", about: "A diagram from another place" },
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
  const film = readFilm(source);
  const spots: Spot[] = [];
  const all = (l: string[]) => l.join("\n");
  const put = (line: number, from: number, to: number, text: string) => all(lines.map((l, i) => (i === line - 1 ? l.slice(0, from) + text + l.slice(to) : l)));
  const add = (line: number, from: number, to: number, menu: Omit<Menu, "value" | "pick"> & Partial<Menu>) => {
    if (from < 0) return;
    const value = lines[line - 1].slice(from, to);
    spots.push({ line, from, to, menu: () => ({ value, pick: (v) => put(line, from, to, v), ...menu }) });
  };
  const color = (line: number, from: number, to: number, title: string, quoted = false) =>
    add(line, from, to, { title, kind: "color", options: [], value: lines[line - 1].slice(from, to).replace(/"/g, ""), pick: (v) => put(line, from, to, quoted ? `"${v}"` : v) });

  /** A diagram: the lines `a` to `b`, from 0. */
  const arch = (a: number, b: number, scene?: Scene) => {
    const block = lines.slice(a, b);
    const styleAt = block.findIndex((l) => /^\s*style(\s*:|\s)/.test(l) && !l.includes('"'));
    const kindAt = block.findIndex((l) => /^\s*diagram\s/.test(l));
    const kind = /^\s*diagram\s+(\w+)/.exec(block[kindAt] ?? "")?.[1] ?? "architecture";
    const look: Omit<Menu, "value" | "pick"> & Partial<Menu> = {
      title: "The look of this diagram", kind: "look", options: LOOKS, block: block.join("\n"), scene: scene?.id,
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
      add(line, src ? x : Math.max(0, l.lastIndexOf("![", x), l.lastIndexOf("image:", x)), src ? y : l.slice(0, y).trimEnd().length + (l[y] === ")" ? 1 : 0), { title: "Picture or video", kind: "own", options: [], value: src, pick: (v) => put(line, x, y, l.startsWith("-->", y) ? `${v} ` : v) });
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

  let i = 0;
  if (/^---[ \t]*$/.test(lines[0]) && lines.findIndex((l, k) => k > 0 && /^---[ \t]*$/.test(l)) > 0) {
    const front = lines.findIndex((l, k) => k > 0 && /^---[ \t]*$/.test(l));
    const has = new Set<string>();
    for (i = 1; i < front; i++) {
      const m = /^(([\w-]+):[ \t]*)(.*?)[ \t]*$/.exec(lines[i]);
      const name = m?.[2].toLowerCase() ?? "";
      const s = SETTINGS[name];
      if (!m || !s) continue;
      has.add(name);
      if (name === "accent") color(i + 1, m[1].length, m[0].trimEnd().length, s.title, true);
      else add(i + 1, m[1].length, Math.max(m[1].length, m[0].trimEnd().length), { title: s.title, kind: "list", options: name === "music" && isOwnMusic(m[3]) ? [...s.options, { value: m[3], name: m[3].split("/").pop(), about: "Your own" }] : s.options, value: m[3].replace(/["']/g, "") });
    }
    const more = Object.entries(SETTINGS).filter(([name]) => !has.has(name));
    if (more.length) for (const line of [1, front + 1]) add(line, 0, 3, { title: "Add a setting", kind: "list", once: true, value: "", options: more.map(([value, { about }]) => ({ value, about })), pick: (v) => setSetting(source, v, SETTINGS[v].usual) });
    i = front + 1;
  }
  const sceneAt = (line: number) => film.scenes.findLast((s) => s.line <= line);
  for (; i < lines.length; i++) {
    const l = lines[i];
    const n = i + 1;
    const fence = /^( {0,3}(`{3,}|~{3,})[ \t]*)([\w+#-]*)/.exec(l);
    const scene = sceneAt(n);
    if (fence) {
      const from = i + 1;
      const end = new RegExp(`^ {0,3}${fence[2][0]}{${fence[2].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i]));
      if (/^(md2)?arch$/i.test(fence[3])) arch(from, i, scene);
      else if (/^(md2)?slides$/i.test(fence[3])) {
        add(n, fence[1].length, fence[0].length, { title: "Another slide", kind: "slides", options: [], scene: scene?.id });
        slides(from, i);
      }
      else add(n, fence[1].length, fence[0].length, { title: "Language", kind: "list", options: LANGUAGES });
      continue;
    }
    const at = /^(\s*)@(say|all|show|step|use|wait)\b([ \t]*:?[ \t]*)(.*?)[ \t]*$/i.exec(l);
    if (at && scene) {
      const word = at[2].toLowerCase();
      const start = at[1].length;
      const value = start + 1 + at[2].length + at[3].length;
      const end = l.trimEnd().length;
      if (word === "enter") {
        const m = /^(\s*@enter[ \t]*:?[ \t]*)([a-z]*)/i.exec(lines[n - 1]);
        if (m) add(n, m[1].length, m[0].length, { title: "How this scene comes in", kind: "list", options: plain(...TRANSITIONS) });
        continue;
      }
      if (word === "camera") { add(n, value, Math.max(value, end), { title: "What the camera does", kind: "list", options: plain(...Object.keys(MOVES)) }); continue; }
      if (word === "use") { add(n, value, Math.max(value, end), { title: "Show this scene as", kind: "animation", options: [], scene: scene.id }); continue; }
      if (word === "wait") { add(n, value, Math.max(value, end), { title: "Seconds without a voice", kind: "number", options: [], value: at[4].replace(/\s*s$/, "") }); continue; }
      const parts = scene.block?.app === "arch" ? partsOf(scene.block.md) : scene.media ? { boxes: plain(...Object.keys(PLACES)), steps: [] } : null;
      const beat = scene.beats.findIndex((b) => b.line === n);
      const colon = word === "say" ? -1 : at[4].indexOf(":");
      const text = word === "say" ? at[4] : colon < 0 ? (word === "all" ? at[4] : "") : at[4].slice(colon + 1).trim();
      const to = (v: string) => (v === "say" ? `@say ${text}` : v === "all" ? `@all: ${text}` : v === "show" ? `@show ${parts!.boxes[0].value}: ${text}` : `@step ${parts!.steps[0].value}: ${text}`);
      add(n, start, start + 1 + at[2].length, {
        title: "This line", kind: "list", value: word,
        options: [
          { value: "say", about: "The voice says it" },
          ...(parts ? [{ value: "all", about: "And the camera shows all of it" }] : []),
          ...(parts?.boxes.length ? [{ value: "show", about: scene.media ? "And the camera goes closer to a part" : "And the camera goes to a box" }] : []),
          ...(parts?.steps.length ? [{ value: "step", about: "And the camera follows an arrow" }] : []),
          { value: "wait", name: "Add a pause before it", about: "One second" },
        ],
        pick: (v) => (v === word ? source : v === "wait" ? setWait(source, scene.id, beat, (scene.beats[beat]?.wait ?? 0) + 1) : put(n, start, end, to(v))),
      });
      const till = colon < 0 ? end : value + colon;
      if (word === "step" && parts?.steps.length) add(n, value, till, { title: "Follow which arrow?", kind: "list", options: parts.steps });
      if (word === "show" && scene.media) add(n, value, till, { title: "Go closer to which part?", kind: "list", options: parts!.boxes });
      else if (word === "show" && parts?.boxes.length) {
        const chosen = l.slice(value, till).split(",").map((x) => x.trim()).filter(Boolean);
        const is = (o: Option, x: string) => [o.value, o.about].some((k) => k?.toLowerCase() === x.toLowerCase());
        add(n, value, till, {
          title: "Look at which boxes?", kind: "many", options: parts.boxes, value: parts.boxes.filter((o) => chosen.some((x) => is(o, x))).map((o) => o.value).join(","),
          pick: (v) => {
            const o = parts.boxes.find((x) => x.value === v)!;
            const next = chosen.some((x) => is(o, x)) ? chosen.filter((x) => !is(o, x)) : [...chosen, v];
            return next.length ? put(n, value, till, next.join(", ")) : source;
          },
        });
      }
      continue;
    }
    const own = mediaIn(l);
    if (own) {
      const from = l.lastIndexOf(own.src);
      add(n, from, from + own.src.length, { title: "Picture or video", kind: "own", options: [], scene: scene?.id });
      const begin = /#t=([\d.]+)/.exec(l);
      if (begin) add(n, begin.index + 3, begin.index + begin[0].length, { title: "The video begins at this second", kind: "number", options: [] });
      continue;
    }
    const icon = /^(\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?):([a-z0-9-]+):/.exec(l);
    if (icon) add(n, icon[1].length + 1, icon[0].length - 1, { title: "Icon", kind: "icon", options: [] });
    const box = /^(\s*[-*+]\s+\[)([ xX])\]\s/.exec(l);
    if (box) add(n, box[1].length - 1, box[1].length + 2, { title: "Is it done?", kind: "list", value: box[2] === " " ? "[ ]" : "[x]", options: [{ value: "[x]", name: "Done" }, { value: "[ ]", name: "Open" }] });
  }
  return spots.sort((a, b) => a.line - b.line || a.from - b.from);
}
