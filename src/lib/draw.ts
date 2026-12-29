/** What the layouts draw with. An image only depends on its text and its size, so it is the same in the app and in the file. */
import { COLD, HOT, type Doc, type Settings, type Sheet } from "./doc.ts";
import type { Drawn } from "./ask.ts";
import type { Icons } from "./icons.ts";
import type { Media } from "./media.ts";
import type { Size } from "./sizes.ts";

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface Rect { x: number; y: number; w: number; h: number; /** A part of a long image. It is as high as it needs to be, so its own shape says nothing: layouts take it for a square. */ long?: boolean }
/** While a long image is measured, layouts say how high they are instead of drawing. */
let asks: ((h: number) => void) | undefined;
export function heightOf(draw: () => void): number | undefined {
  let h: number | undefined;
  asks = (v) => (h = v);
  try { draw(); } finally { asks = undefined; }
  return h;
}
/** Blocks below each other in a long image, with the space above each. */
export function flow(r: Rect, parts: { b: Block; s: number; h: number; gap: number }[]) {
  if (asks) return asks(parts.reduce((n, p) => n + p.gap + p.h, 0));
  let y = r.y;
  for (const { b, s, h, gap } of parts) { b.draw({ x: r.x, y: y + gap, w: r.w, h }, s); y += gap + h; }
}
export interface Colors { ground: string; card: string; text: string; soft: string; line: string; /** The colour itself, for areas. */ accent: string; /** Letters on the colour. */ on: string; /** The colour for letters on the ground: it can always be read. */ ink: string; dark: boolean; /** Important words get a box in this colour. */ box?: string; boxed?: string }
export interface Draw {
  c: Ctx;
  size: Size;
  /** Where something may be written. */
  area: Rect;
  /** How large a letter of 1 is in this size. */
  u: number;
  colors: Colors;
  look: Settings;
  sheet: Sheet;
  doc: Doc;
  icons: Icons;
  media: Map<string, Media>;
  drawn?: Drawn;
  /** Where words are, for whoever wants to change them in the image. */
  marks?: Mark[];
}
/** The place of some words. `n`: which point of a list. */
export interface Mark extends Rect { sheet: number; what: "title" | "text" | "label" | "button" | "item" | "quote" | "by" | "number"; n?: number }
/** Says where a block was drawn. */
export const marked = (d: Draw, what: Mark["what"], b: Block, n?: number): Block => (d.marks ? { ...b, draw(r, s) { d.marks!.push({ sheet: d.sheet.id, what, n, x: r.x, y: r.y, w: r.w, h: Math.min(r.h, b.high(r.w, s)) }); b.draw(r, s); } } : b);

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hexOf = (v: number[]) => `#${v.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join("")}`;
export const mixed = (a: string, b: string, v: number) => hexOf(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * v));
const light = (hex: string) => { const [r, g, b] = rgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** The colour, moved to white or black until it can be read on the ground. */
export function readable(color: string, ground: string, least = 4.5) {
  const to = light(ground) < 0.2 ? "#ffffff" : "#000000";
  for (let v = 0; v < 1; v += 0.05) if (contrast(mixed(color, to, v), ground) >= least) return mixed(color, to, v);
  return to;
}
export const onOf = (color: string) => (contrast("#ffffff", color) >= 3.4 ? "#ffffff" : "#09090b");
export function colorsOf({ theme, accent, background }: Pick<Settings, "theme" | "accent" | "background">, picture = false): Colors {
  const on = onOf(accent);
  if (picture) return { ground: "#09090b", card: "#18181b", text: "#ffffff", soft: "#e4e4e7", line: "#71717a", accent, on, ink: "#ffffff", dark: true, box: accent, boxed: on };
  if (background === "field" || background === "gradient") {
    const card = on === "#ffffff" ? mixed(accent, "#000000", 0.24) : mixed(accent, "#ffffff", 0.45);
    return { ground: accent, card, text: on, soft: mixed(on, accent, 0.1), line: mixed(accent, on, 0.45), accent: on, on: readable(accent, on), ink: on, dark: on === "#ffffff", box: on, boxed: readable(accent, on) };
  }
  const paper = background === "paper";
  const ground = theme === "dark" ? (paper ? "#1b1816" : "#09090b") : paper ? "#f5efe4" : "#ffffff";
  return theme === "dark"
    ? { ground, card: paper ? "#292420" : "#18181b", text: "#fafafa", soft: paper ? "#c2b8ad" : "#a1a1aa", line: paper ? "#4a423b" : "#3f3f46", accent, on, ink: readable(accent, ground), dark: true }
    : { ground, card: paper ? "#fffdf8" : "#f4f4f5", text: "#09090b", soft: "#52525b", line: paper ? "#d8cdbb" : "#d4d4d8", accent, on, ink: readable(accent, ground), dark: false };
}

const FAMILIES = {
  bold: ['"Archivo Variable", sans-serif', 800, "expanded", -0.022, 1.04], narrow: ['"Archivo Variable", sans-serif', 850, "extra-condensed", -0.004, 0.98],
  clean: ['"Geist Variable", sans-serif', 650, "normal", -0.035, 1.08], serif: ['"Source Serif 4 Variable", serif', 600, "normal", -0.018, 1.1], mono: ['"Geist Mono Variable", monospace', 600, "normal", -0.04, 1.14],
} as const;
export const leadOf = (look: Settings) => FAMILIES[look.font][4];
/** `head`: the letters of headings, which the setting `font` chooses. */
export function font(c: Ctx, px: number, family: "sans" | "mono" | Settings = "sans", weight = 500) {
  if (typeof family === "string") {
    c.font = `${weight} ${px}px ${family === "mono" ? '"Geist Mono Variable", monospace' : '"Geist Variable", system-ui, sans-serif'}`;
    c.fontStretch = "normal";
    c.letterSpacing = "0px";
    return;
  }
  const [name, heavy, stretch, space] = FAMILIES[family.font];
  c.font = `${heavy} ${px}px ${name}`;
  c.fontStretch = stretch as CanvasFontStretch;
  c.letterSpacing = `${(space * px).toFixed(2)}px`;
}
export const wide = (c: Ctx, s: string) => c.measureText(s).width;

export interface Word { text: string; hot: boolean; /** Room beside a box, more than a space. */ more: number }
function linesIn(c: Ctx, text: string, most: number, room = 0): Word[][] {
  const out: Word[][] = [];
  const space = wide(c, " ");
  let hot = false;
  for (const part of text.split("\n")) {
    let line: Word[] = [];
    let w = 0;
    for (const raw of part.split(" ")) {
      if (raw.startsWith(HOT)) hot = true;
      const word = { text: raw.replaceAll(HOT, "").replaceAll(COLD, ""), hot, more: line.length && line.at(-1)!.hot !== hot ? room : 0 };
      if (raw.includes(COLD)) hot = false;
      const long = wide(c, word.text) + word.more;
      if (line.length && w + space + long > most) { out.push(line); line = []; w = -word.more; word.more = 0; }
      w += (line.length ? space : 0) + long;
      line.push(word);
    }
    out.push(line);
  }
  return out;
}
const long = (c: Ctx, l: Word[]) => wide(c, l.map((w) => w.text).join(" ")) + l.reduce((n, w) => n + w.more, 0);
/** Lines that are about equally long, so that no word stands alone. */
export function wrap(c: Ctx, text: string, most: number, even = true, room = 0): { lines: Word[][]; w: number } {
  const lines = linesIn(c, text, most, room);
  const w = Math.max(...lines.map((l) => long(c, l)));
  if (!even || lines.length < 2 || w > most) return { lines, w };
  let [a, b] = [most * 0.5, most];
  while (b - a > most * 0.01) {
    const m = (a + b) / 2;
    const now = linesIn(c, text, m, room);
    if (now.length <= lines.length && now.every((l) => long(c, l) <= m)) b = m; else a = m;
  }
  const best = linesIn(c, text, b, room);
  return { lines: best, w: Math.max(...best.map((l) => long(c, l))) };
}

export function panel(c: Ctx, r: Rect, radius: number, fill?: string, line?: string, thick = 2) {
  c.beginPath();
  c.roundRect(r.x, r.y, r.w, r.h, Math.max(0, Math.min(radius, r.w / 2, r.h / 2)));
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (!line) return;
  c.strokeStyle = line;
  c.lineWidth = thick;
  c.stroke();
}
export function lift(c: Ctx, dark: boolean, u: number, draw: () => void) {
  c.save();
  // A shadow is counted in pixels of the file, whatever the picture is scaled to.
  const z = c.getTransform().a;
  c.shadowColor = dark ? "rgb(0 0 0 / .55)" : "rgb(9 9 11 / .18)";
  c.shadowBlur = 46 * u * z;
  c.shadowOffsetY = 18 * u * z;
  draw();
  c.restore();
}
/** Draws a picture so that it fills the place. */
export function filled(c: Ctx, m: { image: CanvasImageSource; w: number; h: number }, r: Rect, radius = 0) {
  const scale = Math.max(r.w / m.w, r.h / m.h);
  const [w, h] = [m.w * scale, m.h * scale];
  c.save();
  c.beginPath();
  c.roundRect(r.x, r.y, r.w, r.h, radius);
  c.clip();
  c.imageSmoothingQuality = "high";
  c.drawImage(m.image, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  c.restore();
}

/**
 * A part of an image. `s` is how large its letters are, and `high` says how high it is then, or `Infinity` if something
 * doesn't fit. So the largest size that fits is found for every place, and nothing is ever cut.
 */
export interface Block {
  high(w: number, s: number): number;
  draw(r: Rect, s: number): void;
  /** How much higher than it needs to be it may become, if there is room. */
  grow?: number;
  /** The largest letters. */
  most?: number;
  /** The smallest ones, such as of a picture that may be very high. */
  least?: number;
}
const LEAST = 0.3;
export function sizeIn(b: Block, w: number, h: number, most = b.most ?? 1.3) {
  let s = most;
  while (s > (b.least ?? LEAST) && b.high(w, s) > h + 0.5) s *= 0.97;
  return s;
}
/** Draws it as large as it fits, in the middle of what is left. */
export function place(b: Block, r: Rect, most?: number, up = false) {
  if (r.long) {
    const s = sizeIn(b, r.w, r.w * 0.8, Math.min(1, most ?? b.most ?? 1));
    const h = b.high(r.w, s);
    flow(r, [{ b, s, h, gap: 0 }]);
    return { s, h };
  }
  const s = sizeIn(b, r.w, r.h, most);
  const need = Math.min(r.h, b.high(r.w, s));
  const h = Math.min(r.h, need * (b.grow ?? 1));
  b.draw({ x: r.x, y: up ? r.y : r.y + (r.h - h) / 2, w: r.w, h }, s);
  return { s, h };
}

export interface TextLook { family?: "sans" | "mono" | Settings; weight?: number; color: string; lead?: number; align?: "left" | "center" | "right"; even?: boolean; rows?: number }
/** Text with the size `px`, times how large a letter is in this image. */
export function text({ c, u, colors }: Draw, words: string, px: number, look: TextLook): Block {
  const { family = "sans", weight = 500, color, align = "left", even = typeof look.family === "object", rows = 99 } = look;
  const lead = look.lead ?? (typeof family === "object" ? leadOf(family) : 1.36);
  const set = (s: number) => { const p = px * u * s; font(c, p, family, weight); return p; };
  return {
    high(w, s) {
      const p = set(s);
      const got = wrap(c, words, w, false, colors.box ? p * 0.09 : 0);
      return got.w > w + 1 || got.lines.length > rows ? Infinity : got.lines.length * p * lead;
    },
    draw({ x, y, w }, s) {
      const p = set(s);
      const { lines } = wrap(c, words, w, even, colors.box ? p * 0.09 : 0);
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      const space = wide(c, " ");
      lines.forEach((line, i) => {
        const base = y + i * p * lead + p * (lead / 2 + 0.355);
        let at = align === "left" ? x : align === "center" ? x + (w - long(c, line)) / 2 : x + w - long(c, line);
        for (let k = 0; k < line.length; k++) {
          const word = line[k];
          at += word.more;
          if (word.hot && colors.box && !(k && line[k - 1].hot)) {
            let n = k;
            while (line[n + 1]?.hot) n++;
            const all = line.slice(k, n + 1).map((q) => q.text).join(" ");
            panel(c, { x: at - p * 0.1, y: base - p * 0.8, w: wide(c, all) + p * 0.2, h: p * 1.0 }, p * 0.1, colors.box);
          }
          c.fillStyle = word.hot ? (colors.box ? colors.boxed! : colors.ink) : color;
          c.fillText(word.text, at, base);
          at += wide(c, word.text) + space;
        }
      });
    },
  };
}
/** Blocks below each other. The numbers are the space between them. */
export function stack({ u }: Draw, ...parts: (Block | number | undefined | false | "")[]): Block {
  const all = parts.filter((p): p is Block | number => !!p).filter((p, i, a) => typeof p !== "number" || (i > 0 && i < a.length - 1 && typeof a[i + 1] !== "number"));
  const each = (w: number, s: number) => all.map((p) => (typeof p === "number" ? p * u * s : p.high(w, s)));
  return {
    high: (w, s) => each(w, s).reduce((a, b) => a + b, 0),
    draw(r, s) {
      let y = r.y;
      each(r.w, s).forEach((h, i) => {
        const p = all[i];
        if (typeof p !== "number") p.draw({ x: r.x, y, w: r.w, h }, s);
        y += h;
      });
    },
  };
}
/** Equal boxes in rows. `one` gives what is in a box, and `pad` is the space around it. */
export function boxes({ c, u, colors }: Draw, n: number, across: number, one: (i: number) => Block, { gap = 20, pad = 30, radius = 22, fill = colors.card, line = "" as string, middle = false } = {}): Block {
  const rows = Math.ceil(n / across);
  const inner = (w: number, s: number, count: number) => (w - gap * u * (count - 1)) / count - 2 * pad * u * s;
  const inRow = (row: number) => (row === rows - 1 ? n - across * (rows - 1) : across);
  const tall = (w: number, s: number) => Array.from({ length: rows }, (_, row) => Math.max(...Array.from({ length: inRow(row) }, (_, i) => one(row * across + i).high(inner(w, s, inRow(row)), s))) + 2 * pad * u * s);
  return {
    grow: 1.45,
    high: (w, s) => tall(w, s).reduce((a, b) => a + b, 0) + gap * u * (rows - 1),
    draw({ x, y, w, h }, s) {
      const all = tall(w, s);
      const more = (h - all.reduce((a, b) => a + b, 0) - gap * u * (rows - 1)) / rows;
      all.forEach((natural, row) => {
        const count = inRow(row);
        const [bw, bh] = [(w - gap * u * (count - 1)) / count, natural + more];
        for (let i = 0; i < count; i++) {
          const r = { x: x + i * (bw + gap * u), y, w: bw, h: bh };
          if (fill || line) panel(c, r, radius * u, fill, line, 2 * u);
          const b = one(row * across + i);
          const [iw, p] = [inner(w, s, count), pad * u * s];
          const ih = b.high(iw, s);
          b.draw({ x: r.x + p, y: r.y + (middle ? (bh - ih) / 2 : p), w: iw, h: middle ? ih : bh - 2 * p }, s);
        }
        y += bh + gap * u;
      });
    },
  };
}
