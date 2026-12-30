/** What the animations draw with. All of it only depends on the moment, so that a video is the same as what was seen. */
import type { View } from "./extras.ts";
import { PLACES, type Format, type Settings } from "./film.ts";
import type { TimedScene } from "./time.ts";
import type { Icons } from "./icons.ts";
import type { Drawn } from "./ask.ts";
import type { Media, Moving } from "./media.ts";

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface Rect { x: number; y: number; w: number; h: number }
export interface Colors { ground: string; card: string; text: string; soft: string; line: string; accent: string; on: string; dark: boolean }
export interface Page {
  w: number;
  h: number;
  format: Format;
  /** Where the heading is, and the size of its letters. */
  head: Rect & { size: number };
  /** For what a scene shows, below the heading and above the words. */
  body: Rect;
  words: { y: number; size: number; most: number };
}
export interface Draw {
  /** What `@camera` sees, if the scene is a picture. Every other scene is moved as a whole. */
  view?: View;
  c: Ctx;
  page: Page;
  colors: Colors;
  scene: TimedScene;
  /** The moment, in seconds from the beginning of the film. */
  t: number;
  icons: Icons;
  /** What md2arch or md2slides drew for this scene. */
  drawn?: Drawn;
  settings: Settings;
  /** The picture or the video of this scene. */
  media?: Media;
  /** All of the film, by name or address, and what gives the pictures of videos. */
  all?: Map<string, Media>;
  moving?: Moving;
}

export const PAGES: Record<Format, Page> = {
  wide: { w: 1920, h: 1080, format: "wide", head: { x: 120, y: 84, w: 1680, h: 100, size: 66 }, body: { x: 120, y: 222, w: 1680, h: 666 }, words: { y: 978, size: 38, most: 62 } },
  square: { w: 1080, h: 1080, format: "square", head: { x: 64, y: 60, w: 952, h: 130, size: 54 }, body: { x: 64, y: 216, w: 952, h: 650 }, words: { y: 966, size: 36, most: 38 } },
  // Apps cover the lowest fifth of a tall video with their own buttons, and a little at the top.
  tall: { w: 1080, h: 1920, format: "tall", head: { x: 64, y: 170, w: 952, h: 190, size: 68 }, body: { x: 64, y: 400, w: 952, h: 1000 }, words: { y: 1520, size: 46, most: 30 } },
};

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function colorsOf({ theme, accent }: Settings): Colors {
  const on = luminance(accent) > 0.4 ? "#09090b" : "#ffffff";
  return theme === "dark"
    ? { ground: "#09090b", card: "#18181b", text: "#fafafa", soft: "#a1a1aa", line: "#3f3f46", accent, on, dark: true }
    : { ground: "#fafafa", card: "#ffffff", text: "#09090b", soft: "#52525b", line: "#d4d4d8", accent, on, dark: false };
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Quick at first, then slower: how things on a desk come to rest. */
export const ease = (v: number) => 1 - (1 - clamp(v)) ** 4;
export const both = (v: number) => (clamp(v) < 0.5 ? 4 * clamp(v) ** 3 : 1 - (-2 * clamp(v) + 2) ** 3 / 2);
/** With a small settle at the end. */
export const spring = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-6.5 * v) * Math.cos(8 * v) * (1 - v));
export const mix = (a: number, b: number, v: number) => a + (b - a) * v;
/** From 0 to 1 while `t` goes from `from` over `length` seconds. */
export const since = (t: number, from: number, length: number) => clamp((t - from) / length);

export const DISPLAY = '"Archivo Variable", "Geist Variable", sans-serif';
export const SANS = '"Geist Variable", system-ui, sans-serif';
export const MONO = '"Geist Mono Variable", ui-monospace, monospace';
export function font(c: Ctx, px: number, family: "display" | "sans" | "mono" = "sans", weight = family === "display" ? 800 : 500) {
  c.font = `${weight} ${px}px ${family === "display" ? DISPLAY : family === "mono" ? MONO : SANS}`;
  // As the headings of the websites are.
  c.fontStretch = family === "display" ? "expanded" : "normal";
  c.letterSpacing = family === "display" ? `${(-0.022 * px).toFixed(2)}px` : "0px";
}
export const wide = (c: Ctx, s: string) => c.measureText(s).width;

export function linesOf(c: Ctx, text: string, most: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const more = line ? `${line} ${word}` : word;
    if (line && wide(c, more) > most) {
      out.push(line);
      line = word;
    } else line = more;
  }
  return line ? [...out, line] : out;
}
/** The largest size, from `px` down, in which the text has no more than `rows` lines. */
export function fit(c: Ctx, text: string, most: number, rows: number, px: number, least: number, set: (px: number) => void) {
  for (; ; px -= 2) {
    set(px);
    const lines = linesOf(c, text, most);
    if ((lines.length <= rows && lines.every((l) => wide(c, l) <= most)) || px <= least) return { lines, px };
  }
}

export function panel(c: Ctx, r: Rect, radius: number, fill: string, line?: string) {
  c.beginPath();
  c.roundRect(r.x, r.y, r.w, r.h, radius);
  c.fillStyle = fill;
  c.fill();
  if (!line) return;
  c.strokeStyle = line;
  c.lineWidth = 2;
  c.stroke();
}
export function lift(c: Ctx, dark: boolean, draw: () => void) {
  c.save();
  c.shadowColor = dark ? "rgb(0 0 0 / .5)" : "rgb(9 9 11 / .14)";
  c.shadowBlur = 44;
  c.shadowOffsetY = 18;
  draw();
  c.restore();
}

/** Lines of text of which each word rises into its place, one after the other. */
export function rising(c: Ctx, lines: string[], x: number, y: number, step: number, t: number, from: number, { each = 0.055, centre = false }: { each?: number; centre?: boolean } = {}) {
  let n = 0;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  const space = wide(c, " ");
  lines.forEach((line, row) => {
    let at = centre ? x - wide(c, line) / 2 : x;
    for (const word of line.split(" ")) {
      const v = ease(since(t, from + n++ * each, 0.6));
      if (v > 0) {
        const old = c.globalAlpha;
        c.globalAlpha = old * v;
        c.fillText(word, at, y + row * step + (1 - v) * step * 0.55);
        c.globalAlpha = old;
      }
      at += wide(c, word) + space;
    }
  });
}

/** Where the camera is: a part of the whole, from 0 to 1, and how close. */
export interface Camera { x: number; y: number; z: number }
export function cameraOf(scene: TimedScene, t: number): Camera {
  let camera = { x: 0.5, y: 0.5, z: 1 + 0.05 * clamp((t - scene.from) / (scene.to - scene.from)) };
  for (const b of scene.beats) {
    if (t < b.from - 0.1) break;
    if (!b.show) continue;
    const at = PLACES[b.show[0]?.toLowerCase()];
    const m = both(since(t, b.from - 0.1, 1.1));
    const to = at ? { x: at[0], y: at[1], z: 1.9 } : { x: 0.5, y: 0.5, z: 1.03 };
    camera = { x: mix(camera.x, to.x, m), y: mix(camera.y, to.y, m), z: mix(camera.z, to.z, m) };
  }
  return camera;
}
/** The nearest of the small pictures. */
export const stillAt = (m: Media, t: number) => {
  const at = m.length ? ((t % m.length) + m.length) % m.length : 0;
  return m.stills.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a)).image;
};
/** Draws a picture so that it fills the place, and nothing beside it comes into view. */
export function filled({ c, moving, scene, t }: Draw, m: Media, r: Rect, { x, y, z }: Camera = { x: 0.5, y: 0.5, z: 1 }, begin = 0) {
  const at = begin + Math.max(0, t - scene.from - 0.4);
  const image = moving?.frame(m, `${scene.id}`, at) ?? stillAt(m, at);
  const scale = Math.max(r.w / m.w, r.h / m.h) * z;
  const [w, h] = [m.w * scale, m.h * scale];
  c.imageSmoothingQuality = "high";
  c.drawImage(image, r.x + Math.min(0, Math.max(r.w - w, r.w / 2 - x * w)), r.y + Math.min(0, Math.max(r.h - h, r.h / 2 - y * h)), w, h);
}
/** The picture or the video of the scene. */
export function media(o: Draw, r: Rect, camera?: Camera) {
  if (!o.media) return;
  o.c.save();
  o.c.beginPath();
  o.c.rect(r.x, r.y, r.w, r.h);
  o.c.clip();
  let place = camera ?? { x: 0.5, y: 0.5, z: 1 };
  if (o.view) {
    // `@camera` moves over the picture, and not over the heading.
    const k = o.view.z / 100;
    const middle = (part: number, was: number) => (place.z > 1.001 ? was : ((k - 1) * (part / 100) + 0.5) / k);
    place = { x: middle(o.view.x, place.x), y: middle(o.view.y, place.y), z: place.z * k };
  }
  filled(o, o.media, r, place, o.scene.media?.at);
  o.c.restore();
}

export function heading({ c, page, colors, scene, t }: Draw, color = colors.text) {
  if (!scene.title) return;
  const { x, y, w, h, size } = page.head;
  const { lines, px } = fit(c, scene.title, w, page.format === "wide" ? 1 : 2, size, 34, (p) => font(c, p, "display"));
  c.fillStyle = color;
  rising(c, lines, x, y + (h - (lines.length - 1) * px * 1.08) / 2 + px * 0.36, px * 1.08, t, scene.from + 0.22);
}
