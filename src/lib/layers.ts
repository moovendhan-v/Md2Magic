import type { Settings } from "./doc.ts";
import { type Colors, type Ctx, font, leadOf, onOf, type Rect, wide } from "./draw.ts";
import { type Adjust, adjustText, type Extra, isLine } from "./extras.ts";
import { icon, type Icons } from "./icons.ts";
import type { Media } from "./media.ts";

/** Light and colours of a picture. Only with ways of mixing that every browser has. */
function adjust(c: CanvasRenderingContext2D, w: number, h: number, a: Adjust, was: CanvasImageSource) {
  const over = (mode: GlobalCompositeOperation, fill: string | CanvasGradient, alpha: number) => {
    if (alpha <= 0) return;
    c.globalCompositeOperation = mode;
    c.globalAlpha = Math.min(1, alpha);
    c.fillStyle = fill;
    c.fillRect(0, 0, w, h);
  };
  const { brightness = 0, contrast = 0, saturation = 0, warmth = 0, vignette = 0 } = a;
  over("screen", "#ffffff", (brightness / 100) * 0.6);
  over("multiply", "#000000", (-brightness / 100) * 0.8);
  over("source-over", "#808080", (-contrast / 100) * 0.7);
  if (contrast > 0) {
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = contrast / 100;
    c.drawImage(c.canvas, 0, 0);
  }
  over("saturation", saturation > 0 ? "#ff0000" : "#808080", Math.abs(saturation) / 100 * (saturation > 0 ? 0.7 : 1));
  over("soft-light", warmth > 0 ? "#ff8a00" : "#0066ff", Math.abs(warmth) / 100 * 0.8);
  if (vignette > 0) {
    const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
    g.addColorStop(0, "rgb(0 0 0 / 0)");
    g.addColorStop(1, "rgb(0 0 0 / 1)");
    over("source-over", g, (vignette / 100) * 0.85);
  }
  // Where the picture has nothing, there is still nothing.
  c.globalCompositeOperation = "destination-in";
  c.globalAlpha = 1;
  c.drawImage(was, 0, 0);
}
const done = new WeakMap<Media, { how: string; media: Media }>();
/** The picture with other light and colours. The last one is kept, because every size has the same. */
export function adjusted(m: Media, a: Adjust): Media {
  const how = adjustText(a);
  if (!how) return m;
  const old = done.get(m);
  if (old?.how === how) return old.media;
  const image = Object.assign(document.createElement("canvas"), { width: m.w, height: m.h });
  const c = image.getContext("2d")!;
  c.drawImage(m.image, 0, 0);
  adjust(c, m.w, m.h, a, m.image);
  const media = { ...m, image };
  done.set(m, { how, media });
  return media;
}

/** The image, or the part of a long one, that something lies on. */
export interface Page { w: number; h: number; long?: boolean }
/** A hundredth of the shorter side, so that things look alike in every size. */
const unit = (p: Page) => (p.long ? p.w : Math.min(p.w, p.h)) / 100;
interface Around { page: Page; look: Settings; media?: Map<string, Media> }
const letters = (c: Ctx, e: Extra, px: number, look: Settings) => (e.kind === "text" ? font(c, px, look) : font(c, px, "sans", 650));
/** The place of something on top, before it is turned. */
export function placeOf(c: Ctx, e: Extra, { page, look, media }: Around): Rect {
  const u = unit(page);
  const [x, y] = [(e.x * page.w) / 100, (e.y * page.h) / 100];
  const around = (w: number, h: number): Rect => ({ x: x - w / 2, y: y - h / 2, w, h });
  if (isLine(e.kind)) {
    const [a, b] = [((e.to?.[0] ?? e.x) * page.w) / 100, ((e.to?.[1] ?? e.y) * page.h) / 100];
    return { x: Math.min(x, a), y: Math.min(y, b), w: Math.abs(a - x), h: Math.abs(b - y) };
  }
  const size = e.size * u;
  if (e.kind === "text" || e.kind === "label") {
    letters(c, e, size, look);
    const rows = e.what.split("\\n");
    const w = Math.max(...rows.map((l) => wide(c, l)));
    return e.kind === "text" ? around(w, size * rows.length * leadOf(look)) : around(w + size * 1.3, size * 1.75);
  }
  if (e.kind === "picture") {
    const m = media?.get(e.what);
    return around(size, m ? (size * m.h) / m.w : size * 0.6);
  }
  return around(size, e.kind === "box" ? (e.high ?? e.size) * u : size);
}
export function drawExtra(c: Ctx, e: Extra, { page, look, media, colors, icons }: Around & { colors: Colors; icons: Icons }) {
  const u = unit(page);
  const color = !e.color ? (e.kind === "text" ? colors.text : colors.accent) : e.color === "accent" ? colors.accent : e.color;
  const r = placeOf(c, e, { page, look, media });
  c.save();
  c.strokeStyle = c.fillStyle = color;
  c.lineCap = c.lineJoin = "round";
  if (isLine(e.kind)) {
    const [x, y, a, b] = [(e.x * page.w) / 100, (e.y * page.h) / 100, (e.to![0] * page.w) / 100, (e.to![1] * page.h) / 100];
    c.lineWidth = e.size * u;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    if (e.kind === "arrow" && Math.hypot(a - x, b - y) > c.lineWidth * 2) {
      const way = Math.atan2(b - y, a - x);
      const long = c.lineWidth * 4.2;
      c.moveTo(a - long * Math.cos(way - 0.55), b - long * Math.sin(way - 0.55));
      c.lineTo(a, b);
      c.lineTo(a - long * Math.cos(way + 0.55), b - long * Math.sin(way + 0.55));
    }
    c.stroke();
    c.restore();
    return;
  }
  c.translate(r.x + r.w / 2, r.y + r.h / 2);
  c.rotate((e.turn * Math.PI) / 180);
  const size = e.size * u;
  const at = { x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h };
  if (e.kind === "text" || e.kind === "label") {
    if (e.kind === "label") {
      c.beginPath();
      c.roundRect(at.x, at.y, at.w, at.h, size * 0.45);
      c.fill();
      c.fillStyle = onOf(color);
    }
    letters(c, e, size, look);
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    const rows = e.what.split("\\n");
    rows.forEach((l, i) => c.fillText(l, -wide(c, l) / 2, (i - (rows.length - 1) / 2) * size * leadOf(look) + size * 0.355));
  } else if (e.kind === "icon") icon(c, icons, e.what, at.x, at.y, at.w, color);
  else if (e.kind === "picture") {
    const m = media?.get(e.what);
    c.beginPath();
    c.roundRect(at.x, at.y, at.w, at.h, Math.min(at.w, at.h) * 0.05);
    if (m) {
      c.clip();
      c.imageSmoothingQuality = "high";
      c.drawImage(m.image, at.x, at.y, at.w, at.h);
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
