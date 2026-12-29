import type { Draw, Rect } from "@/lib/draw";
import type { TimedScene } from "@/lib/time";

export interface Animation {
  /** The name for `@use`, and of its folder. */
  id: string;
  /** For people and for AI: what it shows, and when to take it. */
  about: string;
  /** How well it suits a scene, from 0 (not at all) to 10. The best one is taken where nobody chose. */
  suits(scene: TimedScene): number;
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
