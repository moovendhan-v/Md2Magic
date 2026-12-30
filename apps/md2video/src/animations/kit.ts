import type { Draw, Rect } from "@/lib/draw";
import { fit, font, type Ctx } from "@/lib/draw";
import type { Scene } from "@/lib/film";

export interface Animation {
  /** The name for `@use`, and of its folder. */
  id: string;
  /** For people and for AI: what it shows, and when to take it. */
  about: string;
  /** How well it suits a scene, from 0 (not at all) to 10. The best one is taken where nobody chose. */
  suits(scene: Scene & { credit?: boolean }): number;
  /** What a scene must have for it, for the message when it isn't there. */
  needs?: { what: string; has(scene: Scene): boolean };
  /** Other words that people look for it with. */
  like?: string;
  /** The version of the rules that brought it, if it is chosen by itself. Older files stay as they are. */
  since?: number;
  /** The colour of the video itself behind the whole scene. */
  ground?: "accent";
  draw(d: Draw): void;
}
export const animation = (a: Animation) => a;

/** Equal boxes in rows, as many side by side as suit the format. */
export function grid({ page: { body, format } }: Draw, n: number, gap = 28): Rect[] {
  const across = format === "wide" ? (n <= 4 ? n : Math.ceil(n / 2)) : n <= 3 || (format === "tall" && n <= 5) ? 1 : 2;
  const rows = Math.ceil(n / across);
  const w = (body.w - gap * (across - 1)) / across;
  const h = Math.min((body.h - gap * (rows - 1)) / rows, format === "wide" ? (rows === 1 ? 480 : 340) : 340);
  const top = body.y + (body.h - rows * h - (rows - 1) * gap) / 2;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / across);
    // The last row is as wide as the others.
    const here = row === rows - 1 ? n - across * (rows - 1) : across;
    const each = (body.w - gap * (here - 1)) / here;
    return { x: body.x + (i - row * across) * ((here === across ? w : each) + gap), y: top + row * (h + gap), w: here === across ? w : each, h };
  });
}
/** Which part the voice is at: the last one that came, while it speaks. */
export const activeOf = (times: number[], t: number) => times.findLastIndex((at) => at <= t);

export interface Words { high: number; draw(x: number, y: number, color: string, soft: string, align?: "left" | "center"): void }
/** A name with a few words below it, as large as they fit. `y` is the top. */
export function wordsOf(c: Ctx, item: { title: string; text: string }, w: number, { title = 44, text = 32, rows = 2, more = 3 } = {}): Words {
  const name = fit(c, item.title, w, rows, title, 24, (p) => font(c, p, "display"));
  const words = item.text ? fit(c, item.text, w, more, text, 20, (p) => font(c, p)) : { lines: [], px: 0 };
  return {
    high: name.lines.length * name.px * 1.12 + (words.lines.length ? 12 + words.lines.length * words.px * 1.36 : 0),
    draw(x, y, color, soft, align = "left") {
      c.textAlign = align;
      c.textBaseline = "top";
      font(c, name.px, "display");
      c.fillStyle = color;
      for (const l of name.lines) {
        c.fillText(l, x, y);
        y += name.px * 1.12;
      }
      font(c, words.px || 20);
      c.fillStyle = soft;
      y += 12;
      for (const l of words.lines) {
        c.fillText(l, x, y);
        y += words.px * 1.36;
      }
    },
  };
}

/** A cell such as `1,200 ms`, and how to write any other value in the same way. */
export function numberOf(cell?: string): { value: number; write(v: number): string } | null {
  const m = /^([^\d-]{0,4})(-?[\d,]*\.?\d+)\s*(.{0,12})$/.exec(cell?.trim() ?? "");
  const value = m ? Number(m[2].replace(/,/g, "")) : NaN;
  if (!m || !Number.isFinite(value)) return null;
  const digits = /\.(\d+)$/.exec(m[2])?.[1].length ?? 0;
  return { value, write: (v) => `${m[1]}${v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: m[2].includes(",") })}${m[3] && !/^[%°]/.test(m[3]) ? " " : ""}${m[3]}` };
}
