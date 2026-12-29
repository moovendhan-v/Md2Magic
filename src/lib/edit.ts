import { readFilm } from "./film.ts";

/** Changes to a film that are made with the mouse. Each takes the Markdown and gives it back, so that the file stays the source of truth. */

const HEAD = /^#{1,2}[ \t]/;
const flat = (md: string) => md.replace(/\r\n?/g, "\n");

/** What is above the first scene, and the text of each scene. */
function cut(md: string) {
  const lines = flat(md).split("\n");
  const film = readFilm(flat(md));
  const from = film.scenes.map((s) => s.line - 1);
  return { film, top: lines.slice(0, from[0] ?? lines.length).join("\n"), scenes: from.map((a, i) => lines.slice(a, from[i + 1]).join("\n")) };
}
/** A scene without a heading can only be the first one. */
const join = (top: string, scenes: string[], title: string) =>
  `${[top, ...scenes.map((s, i) => (i && !HEAD.test(s) ? `## ${title}\n\n${s}` : s))].map((s) => s.trim()).filter(Boolean).join("\n\n")}\n`;

const change = (md: string, how: (scenes: string[]) => void) => {
  const { film, top, scenes } = cut(md);
  how(scenes);
  return join(top, scenes, film.title);
};
/** `to` is the place that it has afterwards. */
export const moveScene = (md: string, from: number, to: number) => (from === to ? md : change(md, (s) => void s.splice(to, 0, ...s.splice(from, 1))));
export const removeScene = (md: string, at: number) => change(md, (s) => void s.splice(at, 1));
export const copyScene = (md: string, at: number) => change(md, (s) => void s.splice(at + 1, 0, s[at].replace(/^#[ \t]/, "## ")));
/** `at` is the place that it gets. */
export const addScene = (md: string, at: number, text: string) => change(md, (s) => void s.splice(at, 0, text));

/** Takes some lines out, puts one in before another line, and leaves no empty lines behind. Lines count from 1. */
function rewrite(md: string, out: number[], before?: number, text?: string) {
  const lines: (string | null)[] = flat(md).split("\n");
  for (const n of out) {
    lines[n - 1] = null;
    if (!lines[n]?.trim() && !lines[n - 2]?.trim() && n < lines.length) lines[n] = null;
  }
  if (text !== undefined && before !== undefined) lines.splice(before - 1, 0, text);
  return lines.filter((l) => l !== null).join("\n");
}

/** Chooses the animation of a scene, or leaves it to md2video. */
export function setAnimation(md: string, scene: number, id?: string) {
  const s = readFilm(flat(md)).scenes[scene];
  if (!s) return md;
  if (id && s.useLine) return flat(md).split("\n").map((l, i) => (i === s.useLine! - 1 ? `@use ${id}` : l)).join("\n");
  if (!id) return s.useLine ? rewrite(md, [s.useLine]) : md;
  const headed = HEAD.test(flat(md).split("\n")[s.line - 1]);
  return headed ? rewrite(md, [], s.line + 1, `\n@use ${id}`) : rewrite(md, [], s.line, `@use ${id}\n`);
}

/** How many seconds nobody speaks before a line of the voice, or how much longer a scene stays, if `beat` is missing. */
export function setWait(md: string, scene: number, beat: number | undefined, seconds: number) {
  const s = readFilm(flat(md)).scenes[scene];
  const b = beat === undefined ? undefined : s?.beats[beat];
  if (!s || (beat !== undefined && !b)) return md;
  const old = (b ? b.waitLines : s.holdLines) ?? [];
  const value = Math.round(Math.min(60, Math.max(0, seconds)) * 10) / 10;
  if (value === ((b ? b.wait : s.hold) ?? 0)) return md;
  if (!value) return rewrite(md, old);
  const line = `@wait ${value}`;
  if (old.length) return rewrite(flat(md).split("\n").map((l, i) => (i === old[0] - 1 ? line : l)).join("\n"), old.slice(1));
  if (b) return rewrite(md, [], b.line, line);
  return change(md, (all) => void (all[scene] = `${all[scene].trimEnd()}\n${s.beats.length ? "" : "\n"}${line}`));
}
