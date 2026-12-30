import { CHOICES, frontOf, isColor, isEmpty, isPicture, names, readDoc, shotsOf, VERSION, WORDS, type Sheet } from "./doc.ts";
import ARCH_ICONS from "./arch-icons.json" with { type: "json" };
import { ADJUSTS, adjustOf, extraOf, KINDS } from "./extras.ts";
import { SIZES, sizeOf } from "./sizes.ts";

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
  needs?: { what: string; has(sheet: Sheet): boolean };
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

const SETTINGS = ["app", "version", "title", "sizes", "theme", "accent", "background", "font", "align", "frame", "brand", "handle", "logo", "numbers", "source"];
const oneOf = (name: string) => (name === "sizes" ? SIZES.map((s) => s.id) : (CHOICES[name as keyof typeof CHOICES] as readonly string[] | undefined));

export function check(source: string, known: Known[], icons?: (name: string) => boolean): Note[] {
  const notes: Note[] = [];
  const add = (line: number, text: string, level: Note["level"] = "error") => notes.push({ line, level, text });
  const text = source.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const [front, body] = frontOf(text);
  const above = lines.length - body.split("\n").length;
  const lineOf = (name: string) => lines.findIndex((l, i) => i < above && new RegExp(`^${name}:`, "i").test(l)) + 1 || 1;
  /** A value in the settings, or behind `@`. */
  const value = (line: number, name: string, v: string, how: string) => {
    if (name === "sizes") {
      if (!names(v).length) add(line, `\`${how}\` needs a size. Take some of ${list(oneOf("sizes")!)}, or your own such as \`1200x800\`.`);
      for (const n of names(v)) if (!sizeOf(n)) add(line, `There is no size \`${n}\`.${nearest(n, oneOf("sizes")!) || ` There are ${list(oneOf("sizes")!)}, or your own such as \`1200x800\`, from 200 to 4096.`}`);
    } else if (name === "accent") { if (!isColor(v)) add(line, "`accent` is a colour with six digits, such as `\"#2563eb\"`."); }
    else if (oneOf(name) && !oneOf(name)!.includes(v) && !(name === "background" && isPicture(v))) add(line, `\`${how} ${v}\` is not known, so the usual one is used.${nearest(v, oneOf(name)!) || ` Take one of ${list(oneOf(name)!)}.`}${name === "background" ? " For a picture, write its file name or a link that begins with `https://`." : ""}`);
  };

  if (!above && /^---[ \t]*$/.test(lines[0] ?? "") && /^[a-z]+:\s/.test(lines[1] ?? "")) add(1, "The settings at the top have no end. Add a line with `---` below them.");
  for (const [name, v] of Object.entries(front)) {
    if (name === "size") { value(lineOf(name), "sizes", v, "size:"); continue; }
    if (!SETTINGS.includes(name)) add(lineOf(name), `There is no setting \`${name}\`.${nearest(name, SETTINGS) || ` The settings are ${list(SETTINGS)}.`}`);
    else value(lineOf(name), name, v, `${name}:`);
  }
  if (front.logo && !isPicture(front.logo)) add(lineOf("logo"), "`logo` is the name of a picture beside the file, such as `logo.png`, or a link that begins with `https://`.");
  if (front.version && !/^\d+$/.test(front.version)) add(lineOf("version"), "`version` is a whole number, such as `version: 1`.");
  else if (Number(front.version) > VERSION) add(lineOf("version"), `This file is for version ${front.version}, and here is version ${VERSION}. Use the newest md2image, or some of it may look different.`);

  // What is outside of code.
  let fence: { mark: string; line: number } | undefined;
  for (let i = above; i < lines.length; i++) {
    const f = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(lines[i]);
    if (fence) {
      if (f && f[1][0] === fence.mark[0] && f[1].length >= fence.mark.length && !f[2].trim()) fence = undefined;
      continue;
    }
    if (f) { fence = { mark: f[1], line: i + 1 }; continue; }
    const at = /^\s*@([a-z]+)\b[ \t]*:?[ \t]*(.*?)\s*$/i.exec(lines[i]);
    if (!at) continue;
    const word = at[1].toLowerCase();
    if (!(WORDS as readonly string[]).includes(word)) add(i + 1, `\`@${at[1]}\` is not known, so it is shown as text.${nearest(at[1], WORDS) || ` There are ${list(WORDS.map((l) => `@${l}`))}.`}`);
    else if (word === "adjust") {
      const bad = names(at[2]).map((p) => p.split(/[\s:]/)[0].toLowerCase()).find((n) => !(ADJUSTS as readonly string[]).includes(n));
      if (!adjustOf(at[2])) add(i + 1, `\`@adjust\` takes ${list(ADJUSTS)} with a number from -100 to 100, such as \`@adjust contrast 20, warmth -10\`.${bad ? nearest(bad, ADJUSTS) : ""}`);
    } else if (word === "add") {
      const kind = at[2].split(/[\s"]/)[0].toLowerCase();
      const e = extraOf(at[2]);
      if (!(KINDS as readonly string[]).includes(kind)) add(i + 1, `\`@add\` needs what is added: ${list(KINDS)}.${nearest(kind, KINDS)}`);
      else if (!e) add(i + 1, `\`@add ${kind}\` can't be read. Write it such as \`@add text "New" at 80 15 size 8 turn -8 color accent\` or \`@add arrow at 20 80 to 40 60\`. \`at\` counts in percent from the left and from the top.`);
      else if (e.kind === "icon" && icons && !icons(e.what)) add(i + 1, `There is no icon \`${e.what}\`. The names are on lucide.dev/icons.`);
      else if (e.kind === "picture" && !isPicture(e.what) && !e.what.startsWith("/samples/")) add(i + 1, "Write the name of a picture beside the file, such as `photo.jpg`, or a link that begins with `https://`.");
      else if (e.x < 0 || e.x > 100 || e.y < 0 || e.y > 100) add(i + 1, "This lies outside of the image. `at` goes from 0 to 100, from the left and from the top.", "hint");
    } else if (word !== "use") value(i + 1, word, at[2].replace(/^(["'])(.*)\1$/, "$2"), `@${word}`);
  }
  if (fence) add(fence.line, `This block has no end. Close it with ${fence.mark}.`);

  const doc = readDoc(text);
  if (!doc.sheets.length) add(1, "There is no image yet. Begin with `# Your heading`.");
  for (const s of doc.sheets) {
    const name = s.title ? `“${s.title}”` : "This image";
    const chosen = known.find((k) => k.id === s.use);
    if (s.use && !chosen) add(s.useLine ?? s.line, `There is no layout \`${s.use}\`.${nearest(s.use, known.map((k) => k.id)) || ` There are ${list(known.map((k) => k.id))}.`}`);
    if (chosen?.needs && !s.ref && !chosen.needs.has(s)) add(s.useLine ?? s.line, `\`@use ${s.use}\` needs ${chosen.needs.what}.`);
    if (!s.title && isEmpty(s)) add(s.line, "This image has nothing to show.");
    const most = [["points", s.items.length, 8], ["rows", (s.table?.length ?? 1) - 1, s.table?.[0].length === 2 ? 16 : 8], ["columns", s.table?.[0].length ?? 0, 4], ["lines of code", s.code?.lines.length ?? 0, 24], ["sides", s.columns?.length ?? 0, 2]] as const;
    for (const [what, is, max] of most) if (is > max) add(s.line, `${name} has ${is} ${what}, and only ${max} can be read on a phone. Make two images of it.`);
    const kinds = [s.items.length && "a list", s.table && "a table", s.code && "code", s.block && `an md2${s.block.app} block`, s.quote && "a quote", s.media && "a picture", s.ref && "a part of another file", s.columns && "two sides"].filter(Boolean);
    if (kinds.length > 1) add(s.line, `${name} has ${kinds.join(" and ")}, but an image shows one of them. Give each its own \`## Heading\`.`);
    if (icons) for (const i of [...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])]) if (i.icon && !icons(i.icon)) add(lines.findIndex((l) => l.includes(`:${i.icon}:`)) + 1 || s.line, `There is no icon \`${i.icon}\`. The names are on lucide.dev/icons.`);
    if (s.ref && /[\\]|^file:|^http:/i.test(s.ref.path)) add(s.ref.line, "Write the name of a file beside this one, such as `deck.md#3`, or a link that begins with `https://`.");
    if (s.media && !s.media.src.startsWith("/samples/") && !isPicture(s.media.src)) add(s.media.line, "Write the name of a picture beside the file, such as `photo.jpg`, or a link that begins with `https://`.");
    if (s.block?.app === "arch") s.block.md.split("\n").forEach((l, i) => {
      const icon = /\[[^\]]*\bicon:\s*([\w-]+)\s*[,\]]/.exec(l)?.[1].toLowerCase();
      if (icon && !ARCH.has(icon)) add(s.block!.line + i, `md2arch has no icon \`${icon}\`, so it draws a plain box.${nearest(icon, [...ARCH])}`);
    });
    if (s.title.length > 90) add(s.line, `This heading has ${s.title.length} letters. People read about six words before they scroll on.`, "hint");
  }
  for (const s of doc.sheets) if (s.adjust && !s.media && !isPicture(s.own.background ?? doc.settings.background)) add(s.adjust.line, "`@adjust` changes a picture, and this image has none.", "hint");
  const least = Math.min(...shotsOf(doc).map((x) => x.size.letters ?? Infinity));
  if (doc.caption.length > least) add(lines.findIndex((l) => /^\s*[`~]{3,}\s*caption/.test(l)) + 1, `The text of the post has ${doc.caption.length} letters, and one of your sizes is for a place that takes ${least}.`, "hint");
  return notes.sort((a, b) => a.line - b.line);
}

/** One line for each, in the way that compilers write it. */
export const written = (file: string, notes: Note[]) => notes.map((n) => `${file}:${n.line}: ${n.level}: ${n.text}`).join("\n");
export const summary = (source: string) => {
  const n = shotsOf(readDoc(source)).length;
  return `${n} ${n === 1 ? "image" : "images"}`;
};
