import { ease, font, since, stillAt, wide, type Colors, type Ctx, type Page, type Rect } from "./draw.ts";
import { isLine, type Adjust, type Extra, type Transition, type View } from "./extras.ts";
import { icon, type Icons } from "./icons.ts";
import type { Media, Moving } from "./media.ts";

export function look(c: Ctx, page: Page, { x, y, z }: View) {
  const k = Math.max(1, z / 100);
  c.translate((-(k - 1) * page.w * x) / 100, (-(k - 1) * page.h * y) / 100);
  c.scale(k, k);
}

/** Light and colours of all that is drawn already. Only with ways of mixing that every browser has. */
export function adjust(c: Ctx, page: Page, a: Adjust) {
  const over = (mode: GlobalCompositeOperation, fill: string | CanvasGradient, alpha: number) => {
    if (alpha <= 0) return;
    c.globalCompositeOperation = mode;
    c.globalAlpha = Math.min(1, alpha);
    c.fillStyle = fill;
    c.fillRect(0, 0, page.w, page.h);
  };
  c.save();
  const { brightness = 0, contrast = 0, saturation = 0, warmth = 0, vignette = 0 } = a;
  over("screen", "#ffffff", (brightness / 100) * 0.6);
  over("multiply", "#000000", (-brightness / 100) * 0.8);
  over("source-over", "#808080", (-contrast / 100) * 0.7);
  if (contrast > 0) {
    // The picture over itself. Where it is depends on what it is drawn into.
    const m = c.getTransform();
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = contrast / 100;
    c.drawImage(c.canvas, m.e, m.f, page.w * m.a, page.h * m.d, 0, 0, page.w, page.h);
  }
  over("saturation", saturation > 0 ? "#ff0000" : "#808080", Math.abs(saturation) / 100 * (saturation > 0 ? 0.7 : 1));
  over("soft-light", warmth > 0 ? "#ff8a00" : "#0066ff", Math.abs(warmth) / 100 * 0.8);
  if (vignette > 0) {
    const g = c.createRadialGradient(page.w / 2, page.h / 2, Math.min(page.w, page.h) * 0.35, page.w / 2, page.h / 2, Math.hypot(page.w, page.h) / 2);
    g.addColorStop(0, "rgb(0 0 0 / 0)");
    g.addColorStop(1, "rgb(0 0 0 / 1)");
    over("source-over", g, (vignette / 100) * 0.85);
  }
  c.restore();
}

/** A hundredth of the shorter side, so that things look alike in every format. */
export const unit = (page: Page) => Math.min(page.w, page.h) / 100;
interface Around { page: Page; media?: Map<string, Media> }
/** The place of something on top, before it is turned. */
export function placeOf(c: Ctx, e: Extra, { page, media }: Around): Rect {
  const u = unit(page);
  const [x, y] = [(e.x * page.w) / 100, (e.y * page.h) / 100];
  const around = (w: number, h: number): Rect => ({ x: x - w / 2, y: y - h / 2, w, h });
  if (isLine(e.kind)) {
    const [a, b] = [((e.to?.[0] ?? e.x) * page.w) / 100, ((e.to?.[1] ?? e.y) * page.h) / 100];
    return { x: Math.min(x, a), y: Math.min(y, b), w: Math.abs(a - x), h: Math.abs(b - y) };
  }
  const size = e.size * u;
  if (e.kind === "text" || e.kind === "label") {
    font(c, size, e.kind === "text" ? "display" : "sans", e.kind === "text" ? 800 : 600);
    const w = Math.max(...e.what.split("\\n").map((l) => wide(c, l)));
    const rows = e.what.split("\\n").length;
    return e.kind === "text" ? around(w, size * (rows * 1.08)) : around(w + size * 1.3, size * 1.75);
  }
  if (e.kind === "picture") {
    const m = media?.get(e.what);
    return around(size, m ? (size * m.h) / m.w : size * 0.6);
  }
  return around(size, e.kind === "box" ? (e.high ?? e.size) * u : size);
}

const GO = 0.45;
export function drawExtra(c: Ctx, e: Extra, t: number, { page, media, colors, icons, moving, scene }: Around & { colors: Colors; icons: Icons; moving?: Moving; scene: string }) {
  // Things that stay to the end of the scene go with it.
  const come = ease(since(t, e.from, GO));
  const left = e.until === undefined ? 1 : 1 - since(t, e.until - 0.25, 0.25);
  if (come <= 0 || left <= 0 || t < e.from) return;
  const u = unit(page);
  const color = !e.color ? (e.kind === "text" ? colors.text : colors.accent) : e.color === "accent" ? colors.accent : e.color;
  const r = placeOf(c, e, { page, media });
  c.save();
  c.globalAlpha = Math.min(come * 1.4, 1) * left;
  c.strokeStyle = c.fillStyle = color;
  c.lineCap = c.lineJoin = "round";
  if (isLine(e.kind)) {
    const [x, y] = [(e.x * page.w) / 100, (e.y * page.h) / 100];
    const [dx, dy] = [((e.to![0] - e.x) * page.w) / 100, ((e.to![1] - e.y) * page.h) / 100];
    const [a, b] = [x + dx * come, y + dy * come];
    c.lineWidth = e.size * u;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
    if (e.kind === "arrow" && Math.hypot(dx, dy) * come > c.lineWidth * 2) {
      const way = Math.atan2(dy, dx);
      const long = c.lineWidth * 4.2;
      c.beginPath();
      c.moveTo(a - long * Math.cos(way - 0.55), b - long * Math.sin(way - 0.55));
      c.lineTo(a, b);
      c.lineTo(a - long * Math.cos(way + 0.55), b - long * Math.sin(way + 0.55));
      c.stroke();
    }
    c.restore();
    return;
  }
  const grow = 0.82 + 0.18 * come;
  c.translate(r.x + r.w / 2, r.y + r.h / 2);
  c.rotate((e.turn * Math.PI) / 180);
  c.scale(grow, grow);
  const size = e.size * u;
  const at = { x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h };
  if (e.kind === "text" || e.kind === "label") {
    if (e.kind === "label") {
      c.beginPath();
      c.roundRect(at.x, at.y, at.w, at.h, size * 0.45);
      c.fill();
      c.fillStyle = light(color) ? "#09090b" : "#ffffff";
    }
    font(c, size, e.kind === "text" ? "display" : "sans", e.kind === "text" ? 800 : 600);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const lines = e.what.split("\\n");
    lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.05));
  } else if (e.kind === "icon") icon(c, icons, e.what, at.x, at.y, at.w, color);
  else if (e.kind === "picture") {
    const m = media?.get(e.what);
    c.beginPath();
    c.roundRect(at.x, at.y, at.w, at.h, Math.min(at.w, at.h) * 0.05);
    if (m) {
      c.clip();
      const second = Math.max(0, t - e.from);
      c.imageSmoothingQuality = "high";
      c.drawImage(moving?.frame(m, scene, second) ?? stillAt(m, second), at.x, at.y, at.w, at.h);
    } else {
      c.globalAlpha *= 0.4;
      c.fill();
    }
  } else {
    // A frame around something, so what is below stays seen.
    c.lineWidth = 0.8 * u;
    c.beginPath();
    if (e.kind === "box") c.roundRect(at.x, at.y, at.w, at.h, 2 * u);
    else c.ellipse(0, 0, at.w / 2, at.h / 2, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha *= 0.12;
    c.fill();
  }
  c.restore();
}
const light = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};

/** Draws one scene into a picture of its own, for transitions in which both are seen through each other. */
const sheets = new Map<string, HTMLCanvasElement | OffscreenCanvas>();
function apart(c: Ctx, page: Page, draw: (c: Ctx) => void) {
  const m = c.getTransform();
  const [w, h] = [Math.max(1, Math.round(page.w * m.a)), Math.max(1, Math.round(page.h * m.d))];
  const key = `${w} ${h}`;
  let sheet = sheets.get(key);
  if (!sheet) {
    if (sheets.size > 6) sheets.clear();
    sheet = typeof document === "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
    sheets.set(key, sheet);
  }
  const o = sheet.getContext("2d") as Ctx;
  o.setTransform(w / page.w, 0, 0, h / page.h, 0, 0);
  o.save();
  draw(o);
  o.restore();
  return sheet;
}

/** The next scene comes in over the one before it. `v` goes from 0 to 1. */
export function transition(c: Ctx, page: Page, name: Transition, v: number, before: (c: Ctx) => void, after: (c: Ctx) => void, ground: string) {
  const { w, h } = page;
  const e = ease(v);
  const smooth = v * v * (3 - 2 * v);
  const placed = (x: number, y: number, draw: (c: Ctx) => void) => {
    c.save();
    c.translate(x, y);
    // Nothing of it is seen beside its place.
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    draw(c);
    c.restore();
  };
  const clipped = (shape: () => void) => {
    before(c);
    c.save();
    c.beginPath();
    shape();
    c.clip();
    after(c);
    c.restore();
  };
  if (name === "cut") return after(c);
  if (name === "sheet") {
    placed(0, -e * h * 0.18, before);
    c.save();
    c.beginPath();
    c.roundRect(0, (1 - e) * h, w, h + 80, 64 * (1 - e));
    c.clip();
    c.translate(0, (1 - e) * h);
    after(c);
    c.restore();
  } else if (name === "slide") {
    before(c);
    placed((1 - e) * w, 0, after);
  } else if (name === "push") {
    placed(-e * w, 0, before);
    placed((1 - e) * w, 0, after);
  } else if (name === "wipe") clipped(() => c.rect(0, 0, w * smooth, h));
  else if (name === "circle") clipped(() => c.arc(w / 2, h / 2, (Math.hypot(w, h) / 2) * smooth, 0, Math.PI * 2));
  else if (name === "dip") {
    (v < 0.5 ? before : after)(c);
    c.save();
    c.globalAlpha = 1 - Math.abs(2 * v - 1);
    c.fillStyle = ground;
    c.fillRect(0, 0, w, h);
    c.restore();
  } else {
    before(c);
    const sheet = apart(c, page, after);
    c.save();
    c.globalAlpha = smooth;
    const k = name === "zoom" ? 1.25 - 0.25 * e : 1;
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    c.drawImage(sheet, (w * (1 - k)) / 2, (h * (1 - k)) / 2, w * k, h * k);
    c.restore();
  }
}
