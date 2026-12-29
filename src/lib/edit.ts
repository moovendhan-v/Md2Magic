import { readFilm } from "./film.ts";
import { adjustText, enterText, extraText, moveText, viewAt, type Adjust, type Enter, type Extra, type Move } from "./extras.ts";
import { goesOn, timeFilm } from "./time.ts";

/** Changes to a film that are made with the mouse. Each takes the Markdown and gives it back, so that the file stays the source of truth. */

const HEAD = /^(?:#{1,2}[ \t]|-{3,}[ \t]*(?:\n|$))/;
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
  `${[top, ...scenes.map((s, i) => (i ? (HEAD.test(s) ? s : `## ${title}\n\n${s}`) : s.replace(/^-{3,}[ \t]*\n/, "")))].map((s) => s.trim()).filter(Boolean).join("\n\n")}\n`;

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

/** Writes a line in the place of another one, or takes that one out. */
const swap = (md: string, line: number, text?: string) => (text === undefined ? rewrite(md, [line]) : flat(md).split("\n").map((l, i) => (i === line - 1 ? text : l)).join("\n"));
/** Behind all that the scene has. */
const append = (md: string, scene: number, line: string) => change(md, (all) => {
  const text = all[scene].trimEnd();
  all[scene] = `${text}${/^@\w/.test(text.slice(text.lastIndexOf("\n") + 1)) ? "\n" : "\n\n"}${line}`;
});
const setOne = (md: string, scene: number, what: "enter" | "camera" | "adjust", text?: string) => {
  const s = readFilm(flat(md)).scenes[scene];
  if (!s) return md;
  const line = text && `@${what} ${text}`;
  if (s[what]) return swap(md, s[what].line, line);
  return line ? append(md, scene, line) : md;
};
export const setEnter = (md: string, scene: number, enter?: Enter) => setOne(md, scene, "enter", enter && enterText(enter));
export const setCamera = (md: string, scene: number, move?: Move) => setOne(md, scene, "camera", move && moveText(move));
export const setAdjust = (md: string, scene: number, adjust: Adjust) => setOne(md, scene, "adjust", adjustText(adjust));
export const addExtra = (md: string, scene: number, extra: Extra) => (readFilm(flat(md)).scenes[scene] ? append(md, scene, `@add ${extraText(extra)}`) : md);
/** Changes one, or takes it away. */
export function setExtra(md: string, scene: number, at: number, extra?: Extra) {
  const old = readFilm(flat(md)).scenes[scene]?.extras?.[at];
  return old ? swap(md, old.line, extra && `@add ${extraText(extra)}`) : md;
}
/** The words of a heading. Nothing happens to a scene that has none. */
export function setHeading(md: string, scene: number, text: string) {
  const s = readFilm(flat(md)).scenes[scene];
  const m = s && /^(#{1,2}[ \t]+)/.exec(flat(md).split("\n")[s.line - 1]);
  return m && text.trim() ? swap(md, s.line, m[1] + text.replace(/\s*\n\s*/g, " ")) : md;
}
/** What the voice says in one of its lines. Without words the line goes, with the pause before it. */
export function setSaid(md: string, scene: number, beat: number, text?: string) {
  const b = readFilm(flat(md)).scenes[scene]?.beats[beat];
  if (!b) return md;
  if (text === undefined) return rewrite(md, [...(b.waitLines ?? []), b.line]);
  const line = flat(md).split("\n")[b.line - 1];
  const words = text.replace(/\s*\n\s*/g, " ");
  const say = /^(\s*@say\b[ \t]*:?[ \t]*)/i.exec(line);
  const at = line.indexOf(":");
  return swap(md, b.line, say ? `${say[1].trimEnd()} ${words}` : at < 0 ? `${line.trimEnd()}: ${words}` : `${line.slice(0, at + 1)} ${words}`);
}
export const addSaid = (md: string, scene: number, text: string) => (readFilm(flat(md)).scenes[scene] ? append(md, scene, `@say ${text}`) : md);
/** Two scenes of one, for a picture or a video in which nobody speaks. `after`: seconds from its beginning. */
export function splitScene(md: string, scene: number, after: number) {
  const film = readFilm(flat(md));
  const s = film.scenes[scene];
  const timed = timeFilm(film).scenes[scene];
  const long = s ? timed.to - timed.from : 0;
  if (!s?.media || s.beats.length || after < 0.5 || long - after < 0.5) return md;
  const part = (from: number, length: number, first: boolean) => {
    const text = cut(md).scenes[scene].split("\n").filter((l) => !/^\s*@(?:wait|length)\b/i.test(l) && (first || !/^\s*@enter\b/i.test(l)))
      .map((l) => (first ? l : l.replace(/^(\s*!\[[^\]]*\]\(\s*<?)(.+?)(?:#t=[\d.]+)?(>?\s*\))\s*$/, `$1$2#t=${Math.round(from * 10) / 10}$3`))).join("\n").trimEnd();
    return `${text}\n${/\n@\w.*$/.test(text) ? "" : "\n"}${first ? "" : "@enter cut\n"}@length ${Math.round(length * 10) / 10}`;
  };
  const next = change(md, (all) => void all.splice(scene, 1, part(0, after, true), part(s.media!.at + after - (goesOn(film.scenes, scene) ? 0 : 0.4), long - after, false)));
  if (!s.camera) return next;
  // The camera goes on from where it was.
  const middle = viewAt(s.camera, after / long);
  return setCamera(setCamera(next, scene + 1, { from: middle, to: s.camera.to }), scene, { from: s.camera.from, to: middle });
}
/** How long a scene without a voice is. It takes the place of its pauses. */
export function setLength(md: string, scene: number, seconds?: number) {
  const s = readFilm(flat(md)).scenes[scene];
  if (!s) return md;
  const line = seconds === undefined ? undefined : `@length ${Math.round(Math.min(600, Math.max(0.5, seconds)) * 10) / 10}`;
  if (s.lasts) return swap(md, s.lasts.line, line);
  const bare = s.holdLines ? rewrite(md, s.holdLines) : md;
  return line ? append(bare, scene, line) : bare;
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

/** A slide of md2slides as a scene, or in the place of the slide that a scene has. */
export function slideScene(slide: string) {
  // Code in the slide has fences of its own.
  const mark = "`".repeat(Math.max(3, ...[...slide.matchAll(/`{3,}/g)].map((m) => m[0].length + 1)));
  return `---\n\n${mark}md2slides\n${slide.trim()}\n${mark}`;
}
export function setSlide(md: string, scene: number, slide: string) {
  const lines = flat(md).split("\n");
  const now = readFilm(flat(md)).scenes[scene];
  // A slide of another file: the link goes, and the slide is here.
  if (now?.ref) lines.splice(now.ref.line - 1, 1, ...slideScene(slide).split("\n").slice(2));
  const b = now?.block;
  if (!b) return lines.join("\n");
  const mark = /`{3,}|~{3,}/.exec(lines[b.line - 1])![0];
  let end = b.line;
  while (end < lines.length && !new RegExp(`^ {0,3}${mark[0]}{${mark.length},}[ \\t]*$`).test(lines[end])) end++;
  lines.splice(b.line - 1, end - b.line + 2, ...slideScene(slide).split("\n").slice(2));
  return lines.join("\n");
}
/** A picture or a video of your own as a scene. A video gets the time that it needs. */
export function mediaScene(src: string, length: number) {
  const scene = `---\n\n![](${src})`;
  const more = Math.round((Math.min(60, length) - timeFilm(readFilm(scene.slice(5))).scenes[0].to) * 10) / 10;
  return more > 0 ? `${scene}\n\n@wait ${more}` : scene;
}
