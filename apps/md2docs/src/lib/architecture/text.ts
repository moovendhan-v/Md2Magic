/* Text widths of Arial (and Helvetica, Liberation Sans), so boxes can be sized without a browser.
   Some styles have letters of their own, which are drawn as shapes. */
import { look } from "./looks";
import { boldRuns, type Run } from "./parse";

const ascii = (list: string) => list.split(" ").map(Number);
const REGULAR = ascii("278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584");
const BOLD = ascii("278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584");

type Face = Record<string, [width: number, shape: string]>;
let letters: Record<string, { regular: Face; bold: Face }> = {};
export const learnLetters = (fonts: unknown) => { letters = fonts as typeof letters; };

/* The letters for this text, or nothing when the style has none or one is missing. */
export function faceFor(text: string, bold: boolean) {
  const face = look.font && letters[look.font]?.[bold ? "bold" : "regular"];
  return face && [...text].every((ch) => Object.hasOwn(face, ch)) ? face : undefined;
}

export function textWidth(text: string, size: number, bold = false) {
  let w = 0;
  const face = faceFor(text, bold);
  if (face) {
    for (const ch of text) w += face[ch][0];
    return (w * size) / 1000;
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    // letters outside ASCII: accents are as wide as an "a", ideographs and emoji fill a square
    w += (bold ? BOLD : REGULAR)[code - 32] ?? (code >= 0x1100 ? 1000 : 580);
  }
  return (w * size) / 1000;
}

export const runsWidth = (runs: Run[], size: number) => runs.reduce((w, r) => w + textWidth(r.text, size, r.bold), 0);

/* Breaks between words so that no line is wider than `max`. */
export function wrap(text: string, size: number, max: number, bold = false): Run[][] {
  const words = (bold ? [{ text, bold: true }] : boldRuns(text)).flatMap((r) => r.text.split(/(\s+)/).filter(Boolean).map((t) => ({ text: t, bold: r.bold })));
  const lines: Run[][] = [[]];
  for (const word of words) {
    const line = lines.at(-1)!;
    const blank = !word.text.trim();
    if (blank && !line.length) continue;
    if (!blank && line.length && runsWidth([...line, word], size) > max) {
      if (!line.at(-1)!.text.trim()) line.pop();
      lines.push([word]);
    } else line.push(word);
  }
  // pieces of one weight are one run again
  return lines.map((line) => line.reduce<Run[]>((out, r) => {
    const last = out.at(-1);
    if (last && last.bold === r.bold) last.text += r.text;
    else out.push({ ...r });
    return out;
  }, []));
}
