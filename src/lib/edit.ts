import { readDoc } from "./doc.ts";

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
  const b = readDoc(flat(md)).sheets[sheet]?.block;
  if (!b) return md;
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
