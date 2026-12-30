import { CHOICES, frontOf, isOwnMusic, PLACES, readFilm, VERSION, type Scene } from "./film.ts";
import { ADJUSTS, adjustOf, enterOf, extraOf, KINDS, moveOf, MOVES, TRANSITIONS } from "./extras.ts";
import ARCH_ICONS from "./arch-icons.json" with { type: "json" };
import { timeFilm } from "./time.ts";

/** The icons that md2arch has. It draws a plain box for any other name. */
const ARCH = new Set(ARCH_ICONS.split(" "));

/** What is wrong in a file, so that a person or an AI can put it right. `error`: it will not look as it was meant. */
export interface Note {
  line: number;
  level: "error" | "hint";
  text: string;
}
export interface Known {
  id: string;
  needs?: { what: string; has(scene: Scene): boolean };
}

/** How many letters are different. Two that changed places count as one. */
function apart(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, k) => (i ? (k ? 0 : i) : k)));
  for (let i = 1; i <= a.length; i++)
    for (let k = 1; k <= b.length; k++) {
      d[i][k] = Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
      if (i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) d[i][k] = Math.min(d[i][k], d[i - 2][k - 2] + 1);
    }
  return d[a.length][b.length];
}
const nearest = (word: string, of: readonly string[]) => {
  const best = of.map((o) => [apart(word.toLowerCase(), o.toLowerCase()), o] as const).sort((a, b) => a[0] - b[0])[0];
  return best && best[0] <= Math.max(1, Math.floor(word.length / 3)) ? ` Do you mean \`${best[1]}\`?` : "";
};
const list = (of: readonly string[]) => of.map((o) => `\`${o}\``).join(", ");

const SETTINGS = ["app", "version", "title", "format", "theme", "voice", "music", "accent", "transition", "credit", "source"];
const LINES = ["say", "show", "step", "all", "use", "wait", "length", "enter", "camera", "adjust", "add"];

/** The boxes and numbered arrows that an md2arch block has. */
function partsOf(md: string) {
  const names = new Set<string>();
  const steps = new Set<string>();
  for (const line of md.split("\n")) {
    const l = line.replace(/(^|\s)#(?![0-9a-f]{3,8}\b).*$/i, "").trim();
    const step = /^(\d+)([a-z]?)[.)]\s/.exec(l);
    if (step) [step[1], step[1] + step[2]].forEach((s) => steps.add(s));
    if (/<?--?>/.test(l)) l.replace(/^\d+[a-z]?[.)]\s*/, "").replace(/\[[^\]]*\]\s*$/, "").replace(/\s:\s.*$/, "").split(/\s*<?--?>\s*/).forEach((n) => names.add(n.trim().toLowerCase()));
    else {
      const box = /^(?:(?:group|entity)\s+)?([a-z][\w.-]*)(?:\s+"([^"]*)")?/i.exec(l);
      if (box) for (const n of [box[1], box[2]?.split("|")[0]]) if (n) names.add(n.trim().toLowerCase());
    }
  }
  return { names, steps };
}

export function check(source: string, known: Known[], icons?: (name: string) => boolean): Note[] {
  const notes: Note[] = [];
  const add = (line: number, text: string, level: Note["level"] = "error") => notes.push({ line, level, text });
  const text = source.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const [front, body] = frontOf(text);
  const above = lines.length - body.split("\n").length;
  const lineOf = (name: string) => lines.findIndex((l, i) => i < above && new RegExp(`^${name}:`, "i").test(l)) + 1 || 1;

  if (!above && /^---[ \t]*$/.test(lines[0] ?? "")) add(1, "The settings at the top have no end. Add a line with `---` below them.");
  for (const [name, value] of Object.entries(front)) {
    if (!SETTINGS.includes(name)) add(lineOf(name), `There is no setting \`${name}\`.${nearest(name, SETTINGS) || ` The settings are ${list(SETTINGS)}.`}`);
    const of = CHOICES[name as keyof typeof CHOICES] as readonly string[] | undefined;
    if (of && !of.includes(value) && !(name === "music" && isOwnMusic(value))) add(lineOf(name), `\`${name}: ${value}\` is not known, so the usual one is used. Take one of ${list(of)}.${name === "music" ? " For your own, write the name of a file such as `song.mp3`, or a link that begins with `https://`." : ""}`);
  }
  if (front.accent && !/^#[0-9a-f]{6}$/i.test(front.accent)) add(lineOf("accent"), `\`accent\` is a colour with six digits, such as \`"#2563eb"\`.`);
  if (front.version && !/^\d+$/.test(front.version)) add(lineOf("version"), "`version` is a whole number, such as `version: 1`.");
  else if (Number(front.version) > VERSION) add(lineOf("version"), `This file is for version ${front.version}, and here is version ${VERSION}. Use the newest md2video, or some of it may look different.`);

  // What is outside of code.
  let fence: { mark: string; line: number } | undefined;
  for (let i = above; i < lines.length; i++) {
    const f = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(lines[i]);
    if (fence) {
      if (f && f[1][0] === fence.mark[0] && f[1].length >= fence.mark.length && !f[2].trim()) fence = undefined;
      continue;
    }
    if (f) { fence = { mark: f[1], line: i + 1 }; continue; }
    const at = /^\s*@([a-z]+)\b/i.exec(lines[i]);
    if (at && /^wait$/i.test(at[1]) && !/^\s*@wait[ \t]*:?[ \t]*\d+(\.\d+)?[ \t]*s?\s*$/i.test(lines[i])) add(i + 1, "`@wait` takes a number of seconds, such as `@wait 1.5`.");
    const rest = at ? lines[i].trim().slice(at[1].length + 1).replace(/^[ \t]*:?[ \t]*/, "") : "";
    const what = at?.[1].toLowerCase();
    if (what === "length" && !/^\d+(\.\d+)?\s*s?$/.test(rest)) add(i + 1, "`@length` takes the seconds that this scene is long, such as `@length 4.5`.");
    if (what === "enter" && !enterOf(rest)) add(i + 1, `\`@enter\` takes ${list(TRANSITIONS)}, and perhaps how many seconds it takes: \`@enter fade 0.8\`.${nearest(rest.split(" ")[0], TRANSITIONS)}`);
    if (what === "camera" && !moveOf(rest)) add(i + 1, `\`@camera\` takes ${list(Object.keys(MOVES))}, or two views such as \`@camera 100 at 50 50 to 150 at 30 20\`.`);
    if (what === "adjust" && !adjustOf(rest)) add(i + 1, `\`@adjust\` takes ${list(ADJUSTS)} with a number from -100 to 100, such as \`@adjust contrast 20, warmth 10\`.`);
    if (what === "add" && !extraOf(rest)) add(i + 1, `\`@add\` takes ${list(KINDS)}, and then where it is and how large, such as \`@add text "New" at 50 20 size 8 from 1 until 4\`.`);
    if (at && !LINES.includes(at[1].toLowerCase())) add(i + 1, `\`@${at[1]}\` is not known, so it is shown as text.${nearest(at[1], LINES) || ` There are ${list(LINES.map((l) => `@${l}`))}.`}`);
  }
  if (fence) add(fence.line, `This block has no end. Close it with ${fence.mark}.`);

  const film = readFilm(text);
  if (!film.scenes.length) add(1, "There is no scene yet. Begin with `# Title`.");
  for (const s of film.scenes) {
    const name = s.title ? `“${s.title}”` : "This scene";
    const chosen = known.find((k) => k.id === s.use);
    if (s.use && !chosen) add(s.useLine ?? s.line, `There is no animation \`${s.use}\`.${nearest(s.use, known.map((k) => k.id)) || ` There are ${list(known.map((k) => k.id))}.`}`);
    if (chosen?.needs && !s.ref && !chosen.needs.has(s)) add(s.useLine ?? s.line, `\`@use ${s.use}\` needs ${chosen.needs.what}.`);
    if (!s.title && !s.text && !s.items.length && !s.block && !s.code && !s.table && !s.quote && !s.number && !s.columns && !s.media && !s.ref && !s.extras) add(s.line, "This scene has nothing to show.");
    const most = [["items", s.items.length, 8], ["rows", (s.table?.length ?? 1) - 1, s.table?.[0].length === 2 ? 16 : 7], ["columns", s.table?.[0].length ?? 0, 4], ["lines of code", s.code?.lines.length ?? 0, 18], ["sides", s.columns?.length ?? 0, 2]] as const;
    for (const [what, is, max] of most) if (is > max) add(s.line, `${name} has ${is} ${what}, and only ${max} can be shown or read. Make two scenes of it.`);
    const kinds = [s.items.length && "a list", s.table && "a table", s.code && "code", s.block && `an md2${s.block.app} block`, s.quote && "a quote", s.media && "a picture", s.ref && "a part of another file", s.columns && "two sides"].filter(Boolean);
    if (kinds.length > 1) add(s.line, `${name} has ${kinds.join(" and ")}, but a scene shows one of them. Give each its own \`## Heading\`.`);
    if (icons) for (const i of [...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])]) if (i.icon && !icons(i.icon)) add(lines.findIndex((l) => l.includes(`:${i.icon}:`)) + 1 || s.line, `There is no icon \`${i.icon}\`. The names are on lucide.dev/icons.`);
    for (const e of s.extras ?? []) {
      if (e.kind === "icon" && icons && !icons(e.what)) add(e.line, `There is no icon \`${e.what}\`. The names are on lucide.dev/icons.`);
      if (e.kind === "picture" && /[\\]|^file:|^http:/i.test(e.what)) add(e.line, "Write the name of a file beside the film, such as `photo.jpg`, or a link that begins with `https://`.");
    }
    if (s.ref && /[\\]|^file:|^http:/i.test(s.ref.path)) add(s.ref.line, "Write the name of a file beside this one, such as `deck.md#3`, or a link that begins with `https://`.");
    if (s.media && /[\\]|^file:|^http:/i.test(s.media.src)) add(s.media.line, "Write the name of a file beside the film, such as `photo.jpg`, or a link that begins with `https://`.");
    if (s.block?.app === "arch") s.block.md.split("\n").forEach((l, i) => {
      // Something like `"Table" [icon: aws-dynamodb]`, and no address of a picture.
      const icon = /\[[^\]]*\bicon:\s*([\w-]+)\s*[,\]]/.exec(l)?.[1].toLowerCase();
      if (icon && !ARCH.has(icon)) add(s.block!.line + i, `md2arch has no icon \`${icon}\`, so it draws a plain box.${nearest(icon, [...ARCH])}`);
    });
    const parts = s.block?.app === "arch" ? partsOf(s.block.md) : null;
    for (const b of s.beats) {
      if (b.step !== undefined || b.show?.length) {
        if (s.media && b.step === undefined) { for (const n of b.show ?? []) if (!(n.toLowerCase() in PLACES)) add(b.line, `In a picture, \`@show\` takes ${list(Object.keys(PLACES))}.`); }
        else if (!s.block && !s.ref) add(b.line, `\`@${b.step !== undefined ? "step" : "show"}\` is for a scene with a diagram, a slide or a picture.`);
        else if (parts && b.step !== undefined && !parts.steps.has(b.step)) add(b.line, `The diagram has no arrow with the number ${b.step}.${parts.steps.size ? ` It has ${[...parts.steps].filter((x) => /\d$/.test(x)).join(", ")}.` : " Begin an arrow with `1.` to give it one."}`);
        else if (parts && b.show) for (const n of b.show) if (!parts.names.has(n.toLowerCase())) add(b.line, `The diagram has no box \`${n}\`.${nearest(n, [...parts.names])}`);
        if (s.block?.app === "slides" && b.show?.some((n) => !/^\d+$/.test(n))) add(b.line, "On a slide, `@show` takes the number of a block, such as `@show 2: …`.");
      }
      if (b.text.length > 260) add(b.line, `This sentence has ${b.text.length} letters. Shorter ones are easier to follow.`, "hint");
    }
    if (!s.beats.length && film.settings.voice !== "none" && s.id > 0) add(s.line, `${name} has no \`@say\`, so nobody speaks in it.`, "hint");
  }
  return notes.sort((a, b) => a.line - b.line);
}

/** One line for each, in the way that compilers write it. */
export const written = (file: string, notes: Note[]) => notes.map((n) => `${file}:${n.line}: ${n.level}: ${n.text}`).join("\n");
export const summary = (source: string) => {
  const film = readFilm(source);
  const s = Math.round(timeFilm(film).length);
  return `${film.scenes.length} ${film.scenes.length === 1 ? "scene" : "scenes"}, about ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
