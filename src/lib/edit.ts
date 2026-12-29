import { readDoc } from "./doc.ts";
import { type Adjust, adjustText, type Extra, extraText } from "./extras.ts";

/** Changes to a file that are made with the mouse. Each takes the Markdown and gives it back, so that the file stays the source of truth. */

const HEAD = /^(?:#{1,2}[ \t]|-{3,}[ \t]*(?:\n|$))/;
const flat = (md: string) => md.replace(/\r\n?/g, "\n");

/** What is above the first sheet, and the text of each sheet. */
function cut(md: string) {
  const lines = flat(md).split("\n");
  const doc = readDoc(flat(md));
  const from = doc.sheets.map((s) => s.line - 1);
  return { doc, top: lines.slice(0, from[0] ?? lines.length).join("\n"), sheets: from.map((a, i) => lines.slice(a, from[i + 1]).join("\n")) };
}
/** A sheet without a heading can only be the first one. */
const join = (top: string, sheets: string[], title: string) =>
  `${[top, ...sheets.map((s, i) => (i ? (HEAD.test(s) ? s : `## ${title}\n\n${s}`) : s.replace(/^-{3,}[ \t]*\n/, "")))].map((s) => s.trim()).filter(Boolean).join("\n\n")}\n`;

const change = (md: string, how: (sheets: string[]) => void) => {
  const { doc, top, sheets } = cut(md);
  how(sheets);
  return join(top, sheets, doc.title);
};
/** `to` is the place that it has afterwards. */
export const moveSheet = (md: string, from: number, to: number) => (from === to ? md : change(md, (s) => void s.splice(to, 0, ...s.splice(from, 1))));
export const removeSheet = (md: string, at: number) => change(md, (s) => void s.splice(at, 1));
export const copySheet = (md: string, at: number) => change(md, (s) => void s.splice(at + 1, 0, s[at].replace(/^#[ \t]/, "## ")));
/** `at` is the place that it gets. */
export const addSheet = (md: string, at: number, text: string) => change(md, (s) => void s.splice(at, 0, text));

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

/** Chooses the layout of an image, or leaves it to md2image. */
export function setLayout(md: string, sheet: number, id?: string) {
  const s = readDoc(flat(md)).sheets[sheet];
  if (!s) return md;
  if (id && s.useLine) return flat(md).split("\n").map((l, i) => (i === s.useLine! - 1 ? `@use ${id}` : l)).join("\n");
  if (!id) return s.useLine ? rewrite(md, [s.useLine]) : md;
  const headed = HEAD.test(flat(md).split("\n")[s.line - 1]);
  return headed ? rewrite(md, [], s.line + 1, `\n@use ${id}`) : rewrite(md, [], s.line, `@use ${id}\n`);
}

/** A slide of md2slides as an image, or in the place of the slide that an image has. */
export function slideSheet(slide: string) {
  // Code in the slide has fences of its own.
  const mark = "`".repeat(Math.max(3, ...[...slide.matchAll(/`{3,}/g)].map((m) => m[0].length + 1)));
  return `---\n\n${mark}md2slides\n${slide.trim()}\n${mark}`;
}
export function setSlide(md: string, sheet: number, slide: string) {
  const lines = flat(md).split("\n");
  const now = readDoc(flat(md)).sheets[sheet];
  // A slide of another file: the link goes, and the slide is here.
  if (now?.ref) lines.splice(now.ref.line - 1, 1, ...slideSheet(slide).split("\n").slice(2));
  const b = now?.block;
  if (!b) return lines.join("\n");
  const mark = /`{3,}|~{3,}/.exec(lines[b.line - 1])![0];
  let end = b.line;
  while (end < lines.length && !new RegExp(`^ {0,3}${mark[0]}{${mark.length},}[ \\t]*$`).test(lines[end])) end++;
  lines.splice(b.line - 1, end - b.line + 2, ...slideSheet(slide).split("\n").slice(2));
  return lines.join("\n");
}
/** A picture of your own as an image. */
export const mediaSheet = (src: string) => `---\n\n![](${src})`;
/** Writes `@word value` below the heading of an image, or changes the line that is there. An empty value takes it out. */
export function setWord(md: string, sheet: number, word: string, value: string) {
  const doc = readDoc(flat(md));
  const s = doc.sheets[sheet];
  if (!s) return md;
  const lines = flat(md).split("\n");
  const end = (doc.sheets[sheet + 1]?.line ?? lines.length + 1) - 1;
  let fence = "";
  for (let i = s.line - 1; i < end; i++) {
    const f = /^ {0,3}(`{3,}|~{3,})/.exec(lines[i])?.[1];
    if (f && !fence) fence = f;
    else if (f && f[0] === fence[0] && f.length >= fence.length) fence = "";
    if (!fence && new RegExp(`^\\s*@${word}\\b`, "i").test(lines[i])) return value ? lines.map((l, k) => (k === i ? `@${word} ${value}` : l)).join("\n") : rewrite(md, [i + 1]);
  }
  if (!value) return md;
  return HEAD.test(lines[s.line - 1]) ? rewrite(md, [], s.line + 1, `\n@${word} ${value}`) : rewrite(md, [], s.line, `@${word} ${value}\n`);
}

/** Writes a line in the place of another one, or takes that one out. */
const swap = (md: string, line: number, text?: string) => (text === undefined ? rewrite(md, [line]) : flat(md).split("\n").map((l, i) => (i === line - 1 ? text : l)).join("\n"));
/** Behind all that the image has. */
const append = (md: string, sheet: number, line: string) => change(md, (all) => {
  const text = all[sheet].trimEnd();
  all[sheet] = `${text}${/^@\w/.test(text.slice(text.lastIndexOf("\n") + 1)) && /^@/.test(line) ? "\n" : "\n\n"}${line}`;
});
export function setAdjust(md: string, sheet: number, adjust: Adjust) {
  const s = readDoc(flat(md)).sheets[sheet];
  const line = adjustText(adjust) && `@adjust ${adjustText(adjust)}`;
  if (!s) return md;
  return s.adjust ? swap(md, s.adjust.line, line) : line ? append(md, sheet, line) : md;
}
export const addExtra = (md: string, sheet: number, extra: Extra) => (readDoc(flat(md)).sheets[sheet] ? append(md, sheet, `@add ${extraText(extra)}`) : md);
/** Changes one, or takes it away. */
export function setExtra(md: string, sheet: number, at: number, extra?: Extra) {
  const old = readDoc(flat(md)).sheets[sheet]?.extras?.[at];
  return old ? swap(md, old.line, extra && `@add ${extraText(extra)}`) : md;
}
/** What is written last lies above all others. */
export function toFront(md: string, sheet: number, at: number) {
  const e = readDoc(flat(md)).sheets[sheet]?.extras?.[at];
  return e ? addExtra(setExtra(md, sheet, at), sheet, e) : md;
}

/** What stands before the words in a line: the marks of a heading, of a point with its icon, of a quote. */
const MARKS = /^(\s*(?:#{1,6}[ \t]+|(?:[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?(?::[a-z0-9-]+:[ \t]*)?|>[ \t]?(?:(?:—|--|-)[ \t]*)?|@(?:label|button)\b[ \t]*:?[ \t]*)?)(.*)$/i;
/** The words of some lines as they are written. A `<br>` is a new line. */
export const wordsOf = (md: string, lines: number[]) => { const all = flat(md).split("\n"); return lines.map((n) => MARKS.exec(all[n - 1] ?? "")![2].trim()).join(" ").replace(/\s*<br\s*\/?>\s*/gi, "\n"); };
/** Other words in the place of these lines. Their marks stay. Without words the lines go. */
export function setWords(md: string, lines: number[], text: string) {
  const [first, ...rest] = lines;
  if (!first) return md;
  const words = text.trim().replace(/\s*\n\s*/g, "<br>");
  if (!words) return rewrite(md, lines);
  const all = flat(md).split("\n");
  all[first - 1] = MARKS.exec(all[first - 1])![1] + words;
  return rest.length ? rewrite(all.join("\n"), rest) : all.join("\n");
}
/** A heading for an image that has none yet. */
export function addHeading(md: string, sheet: number, text: string) {
  const s = readDoc(flat(md)).sheets[sheet];
  if (!s || s.title) return md;
  const line = flat(md).split("\n")[s.line - 1];
  return /^\s*-{3,}\s*$/.test(line) ? swap(md, s.line, `## ${text}`) : rewrite(md, [], s.line, `## ${text}\n`);
}
/** A sentence below the heading. */
export function addText(md: string, sheet: number, text: string) {
  const s = readDoc(flat(md)).sheets[sheet];
  return s && HEAD.test(flat(md).split("\n")[s.line - 1]) ? rewrite(md, [], s.line + 1, `\n${text}`) : append(md, sheet, text);
}
/** One more point behind the last one, written like that. `side`: which of two lists. */
export function addPoint(md: string, sheet: number, side?: number) {
  const s = readDoc(flat(md)).sheets[sheet];
  const lines = side === undefined ? s?.at.items : s?.at.columns[side]?.items;
  const last = lines?.at(-1);
  if (!last) return md;
  const was = flat(md).split("\n")[last - 1];
  const mark = MARKS.exec(was)![1].replace(/\d+/, (n) => String(Number(n) + 1)).replace(/\[[xX]\]/, "[ ]");
  const items = side === undefined ? s!.items : s!.columns![side].items;
  return rewrite(md, [], last + 1, `${mark}${items.every((i) => i.text) ? "Another point: What it means" : "Another point"}`);
}
/** The icon of a point. */
export const setIcon = (md: string, line: number, icon: string) => swap(md, line, flat(md).split("\n")[line - 1].replace(/^(\s*(?:[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?)(?::[a-z0-9-]+:[ \t]*)?/, `$1:${icon}: `));
