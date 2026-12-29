/**
 * Reads a Markdown file as a film. `# Title` opens it, and each `## Heading` is a scene. What is in a scene says how it
 * is shown: a list, numbers, a table, code, a diagram, a slide. Lines that begin with `@say` are what the voice says.
 */
export interface Beat {
  text: string;
  /** Boxes of a diagram to look at, by name or id. An empty list is all of it. */
  show?: string[];
  /** The arrows of a diagram with these numbers. */
  step?: string;
}
export interface Item {
  title: string;
  text: string;
  icon?: string;
}
export interface Scene {
  id: number;
  title: string;
  /** The animation someone chose with `@use`. */
  use?: string;
  beats: Beat[];
  text: string;
  items: Item[];
  /** Whether the items have numbers. */
  ordered: boolean;
  number?: { value: string; text: string };
  table?: string[][];
  code?: { language: string; name?: string; lines: string[] };
  /** A block that md2arch or md2slides draws. */
  block?: { app: "arch" | "slides"; md: string };
}
export type Format = "wide" | "square" | "tall";
export interface Settings {
  voice: string;
  music: string;
  theme: "light" | "dark";
  format: Format;
  accent: string;
  /** The last picture, which says what made it. */
  credit: boolean;
}
export interface Film {
  title: string;
  scenes: Scene[];
  settings: Settings;
}

export const ACCENT = "#e11d48";
const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|`)/g, "").replace(/\s+/g, " ").trim();
const names = (s: string) => s.split(",").map((n) => n.trim()).filter(Boolean);

function frontOf(md: string): [Record<string, string>, string] {
  const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(md);
  if (!m) return [{}, md];
  const all = m[1].split("\n").flatMap((l) => {
    const kv = /^([\w-]+):[ \t]*(.*?)[ \t]*$/.exec(l);
    return kv ? [[kv[1].toLowerCase(), kv[2].replace(/^(["'])(.*)\1$/, "$2")]] : [];
  });
  return [Object.fromEntries(all), md.slice(m[0].length)];
}

const one = <T extends string>(v: string | undefined, of: readonly T[], or: T) => (of.includes(v as T) ? (v as T) : or);
const settingsOf = (f: Record<string, string>): Settings => ({
  voice: f.voice || "af_heart",
  music: one(f.music, ["none", "calm", "focus", "bright"], "calm"),
  theme: one(f.theme, ["light", "dark"], "light"),
  format: one(f.format, ["wide", "square", "tall"], "wide"),
  accent: /^#[0-9a-f]{6}$/i.test(f.accent ?? "") ? f.accent : ACCENT,
  credit: f.credit !== "false",
});

function itemOf(s: string): Item {
  const icon = /^:([a-z0-9-]+):\s*/.exec(s);
  const rest = icon ? s.slice(icon[0].length) : s;
  // `**Title** text`, `Title: text`, or only a title.
  const m = /^\*\*(.+?)\*\*[:.]?\s*(.*)$/.exec(rest) ?? /^([^:`]{2,48}):\s+(.+)$/.exec(rest);
  return { title: plain(m?.[1] ?? rest).replace(/:$/, ""), text: plain(m?.[2] ?? ""), ...(icon && { icon: icon[1] }) };
}

/** `@say text`, `@show api, db: text`, `@step 2: text`, `@all: text`. */
function beatOf(line: string): Beat | null {
  const m = /^@(say|all|show|step)\b[ \t]*(.*)$/i.exec(line);
  if (!m) return null;
  const [what, rest] = [m[1].toLowerCase(), m[2]];
  if (what === "say") return { text: plain(rest.replace(/^:\s*/, "")) };
  const at = rest.indexOf(":");
  const [about, text] = at < 0 ? [rest, ""] : [rest.slice(0, at), plain(rest.slice(at + 1))];
  if (what === "all") return { text: text || plain(about), show: [] };
  return what === "step" ? { text, step: about.trim() } : { text, show: names(about) };
}

const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => plain(c.replace(/\\\|/g, "|")));

export function readFilm(source: string): Film {
  const [front, body] = frontOf(source.replace(/\r\n?/g, "\n"));
  const film: Film = { title: front.title ?? "", scenes: [], settings: settingsOf(front) };
  let scene: Scene | undefined;
  const open = (title: string) => {
    scene = { id: film.scenes.length, title, beats: [], text: "", items: [], ordered: false };
    film.scenes.push(scene);
    return scene;
  };
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)[ \t]*(.*)$/.exec(line);
    if (fence) {
      const inside: string[] = [];
      const end = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i])) inside.push(lines[i]);
      const s = scene ?? open(film.title);
      const language = fence[2].toLowerCase();
      if (language === "md2arch" || language === "arch") s.block = { app: "arch", md: `\`\`\`md2arch\n${inside.join("\n")}\n\`\`\`\n` };
      else if (language === "md2slides" || language === "slides") s.block = { app: "slides", md: inside.join("\n") };
      else s.code = { language, lines: inside, ...(fence[3] && { name: plain(fence[3]) }) };
      continue;
    }
    const head = /^(#{1,2})[ \t]+(.+?)[ \t]*#*$/.exec(line);
    if (head) {
      open(plain(head[2]));
      if (head[1] === "#" && !film.title) film.title = plain(head[2]);
      continue;
    }
    const text = line.trim();
    if (!text || /^<!--.*-->$/.test(text)) continue;
    const s = scene ?? open(film.title);
    const use = /^@use[ \t]+:?[ \t]*([\w-]+)$/i.exec(text);
    if (use) s.use = use[1].toLowerCase();
    else if (beatOf(text)) s.beats.push(beatOf(text)!);
    else if (/^\|.*\|$/.test(text)) {
      if (!/^\|[\s:|-]+\|$/.test(text)) (s.table ??= []).push(cells(text));
    } else {
      const item = /^(?:([-*+])|(\d+)[.)])[ \t]+(.+)$/.exec(text);
      const number = /^\*\*([^*]*\d[^*]*)\*\*[:.]?\s*(.*)$/.exec(text);
      if (item) {
        s.items.push(itemOf(item[3]));
        s.ordered ||= !!item[2];
      } else if (number && !s.number) s.number = { value: plain(number[1]), text: plain(number[2]) };
      else s.text += (s.text ? " " : "") + plain(text);
    }
  }
  if (!film.title) film.title = film.scenes[0]?.title || "A film";
  return film;
}
