import type { Sheet } from "../lib/doc.ts";
import { type Block, type Draw, marked, stack, text } from "../lib/draw.ts";
import { icon } from "../lib/icons.ts";

export interface Layout {
  /** The name for `@use`. */
  id: string;
  /** For people and for AI: what it shows, and when to take it. */
  about: string;
  /** Other words that people look for it with. */
  like: string;
  /** What an image must have for it. */
  needs?: { what: string; has(s: Sheet): boolean };
  /** How well it suits an image, from 0 to 10. The best one is taken where nobody chose. */
  suits(s: Sheet): number;
  /** The version of the rules that brought it, if it is chosen by itself. Older files stay as they are. */
  since?: number;
  /** Its own background. */
  ground?: "field";
  /** The picture lies behind the words. */
  cover?: boolean;
  example: string;
  draw(d: Draw): void;
}

/** An icon, or something else with the same place. */
export const iconBlock = ({ c, u, icons }: Draw, id: string, px: number, color: string): Block => ({ high: (_, s) => px * u * s, draw: (r, s) => icon(c, icons, id, r.x, r.y, px * u * s, color) });
/** A name with a few words below it. */
export const words = (d: Draw, i: { title: string; text: string }, { title = 36, text: small = 28, color = d.colors.text, soft = d.colors.soft, align = "left" as "left" | "center" } = {}) =>
  named(d, i, stack(d, i.title && text(d, i.title, title, { color, weight: 650, lead: 1.24, align }), i.text && 8, i.text && text(d, i.text, small, { color: soft, align })));
/** A point of the list, whose place is said. */
const named = (d: Draw, i: object, b: Block) => { const n = d.sheet.items.findIndex((x) => x === i); return n < 0 ? b : marked(d, "item", b, n); };
/** Something on the left with a fixed width, and a block beside it. */
export const beside = ({ u }: Draw, left: Block, width: number, right: Block, gap = 22, middle = false): Block => ({
  high: (w, s) => Math.max(left.high(width * u * s, s), right.high(w - (width + gap) * u * s, s)),
  draw(r, s) {
    const [a, b] = [left.high(width * u * s, s), right.high(r.w - (width + gap) * u * s, s)];
    left.draw({ x: r.x, y: r.y + (middle ? (r.h - a) / 2 : 0), w: width * u * s, h: a }, s);
    right.draw({ x: r.x + (width + gap) * u * s, y: r.y + (middle ? (r.h - b) / 2 : 0), w: r.w - (width + gap) * u * s, h: b }, s);
  },
});
/** Rows below each other that share what room is left. */
export const rows = ({ u }: Draw, list: Block[], gap: number, more = 1.3): Block => ({
  grow: more,
  high: (w, s) => list.reduce((n, b) => n + b.high(w, s), 0) + gap * u * s * (list.length - 1),
  draw(r, s) {
    const all = list.map((b) => b.high(r.w, s));
    const space = list.length > 1 ? (r.h - all.reduce((a, b) => a + b, 0)) / (list.length - 1) : 0;
    let y = r.y;
    list.forEach((b, i) => { b.draw({ x: r.x, y, w: r.w, h: all[i] }, s); y += all[i] + space; });
  },
});

/** A cell such as `1,200 ms` as a number. */
export function numberOf(cell?: string): number | null {
  const m = /^[^\d-]{0,4}(-?[\d,]*\.?\d+)\s*.{0,12}$/.exec(cell?.trim() ?? "");
  const value = m ? Number(m[1].replace(/,/g, "")) : NaN;
  return Number.isFinite(value) ? value : null;
}
