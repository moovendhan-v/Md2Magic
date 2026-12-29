import { type Doc, isPicture, lookOf, type Settings, type Sheet } from "./doc.ts";
import { type Block, colorsOf, type Colors, type Ctx, type Draw, filled, flow, font, heightOf, type Mark, marked, mixed, onOf, panel, place, type Rect, sizeIn, stack, text, wide } from "./draw.ts";
import { adjusted, drawExtra } from "./layers.ts";
import type { Drawn } from "./ask.ts";
import type { Icons } from "./icons.ts";
import type { Media } from "./media.ts";
import type { Size } from "./sizes.ts";
import { type Layout, layoutFor } from "../layouts/index.ts";

export interface Ready { doc: Doc; icons: Icons; media: Map<string, Media>; /** What md2arch and md2slides drew, by `keysOf`. */ drawn: Map<string, Drawn> }
/** A diagram can also go down in an image that is not wide, so it is drawn both ways and the better one is taken. */
export const keysOf = (sheet: Sheet, size: Size) => [`${sheet.id} wide`, ...(sheet.block?.app === "arch" && size.w < size.h * 1.3 ? [`${sheet.id} tall`] : [])];
function bestOf(drawn: Map<string, Drawn>, sheet: Sheet, size: Size, area: Rect): Drawn | undefined {
  const fit = (d: Drawn) => Math.min(area.w / d.w, (area.h * (sheet.title ? 0.66 : 1)) / d.h);
  return keysOf(sheet, size).map((k) => drawn.get(k)).filter((d) => !!d).sort((a, b) => fit(b) - fit(a))[0];
}
export const ratioOf = (r: { w: number; h: number; long?: boolean }) => (r.long ? 1 : r.w / r.h);

/** Label, heading, text and button, one below the other. */
export function head(d: Draw, px: number, { words = true, rows = 5 } = {}): Block | undefined {
  const { sheet, look, colors, c, u } = d;
  const align = look.align;
  const title = sheet.rich || (words ? sheet.text : "");
  const under = sheet.rich && words ? sheet.text : "";
  if (!title && !sheet.label && !sheet.button) return undefined;
  const button: Block | undefined = sheet.button ? {
    high: (w, s) => { font(c, 32 * u * s, "sans", 650); return wide(c, sheet.button!) + 72 * u * s > w ? Infinity : 84 * u * s; },
    draw(r, s) {
      font(c, 32 * u * s, "sans", 650);
      const w = wide(c, sheet.button!) + 72 * u * s;
      const x = align === "center" ? r.x + (r.w - w) / 2 : r.x;
      panel(c, { x, y: r.y, w, h: r.h }, 16 * u * s, colors.accent);
      c.fillStyle = colors.on;
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.fillText(sheet.button!, x + w / 2, r.y + r.h / 2 + 32 * u * s * 0.35);
    },
  } : undefined;
  const parts = [
    sheet.label && marked(d, "label", text(d, sheet.label, Math.max(28, px * 0.25), { color: colors.ink, weight: 650, align, rows: 1 })), sheet.label && title && Math.max(16, px * 0.16),
    title && marked(d, sheet.rich ? "title" : "text", text(d, title, px, { family: look, color: colors.text, align, rows })), under && px * 0.24,
    under && marked(d, "text", text(d, under, Math.max(33, px * 0.31), { color: colors.soft, align, even: true })), button && Math.max(30, px * 0.36), button && marked(d, "button", button),
  ];
  return stack(d, ...parts);
}

/** Puts heading and body where they suit the shape of the image: beside each other in a wide one, below each other in others. */
export function compose(d: Draw, o: { body?: Block; /** A body that needs all of the width. */ broad?: boolean; size?: number; words?: boolean }) {
  const { area, u } = d;
  const { body } = o;
  if (area.long) {
    const first = !d.sheet.id;
    const h = head(d, o.size ?? (body && !first ? 72 : first ? 132 : 104), { words: o.words });
    const hs = h ? sizeIn(h, area.w, area.w * 0.8, 1) : 1;
    const bs = body ? sizeIn(body, area.w, area.w * 1.15, Math.min(1, body.most ?? 1)) : 1;
    return flow(area, [
      ...(h ? [{ b: h, s: hs, h: h.high(area.w, hs), gap: 0 }] : []),
      ...(body ? [{ b: body, s: bs, h: body.high(area.w, bs) * Math.min(1.08, body.grow ?? 1), gap: h ? 46 * u : 0 }] : []),
    ]);
  }
  if (!body) {
    const h = head(d, o.size ?? 150, { words: o.words });
    if (h) place(h, area, 1.25);
    return;
  }
  // A picture or a diagram needs the room more than its heading.
  const drawing = body.least !== undefined && area.h > area.w * 0.8;
  const h = head(d, o.size ?? (drawing ? 68 : 84), { words: o.words });
  if (!h) return void place(body, area);
  const side = ratioOf(area) > (o.broad ? 2.4 : 1.4);
  if (side) {
    const gap = 64 * u;
    const left = (area.w - gap) * (o.broad ? 0.36 : 0.43);
    place(h, { ...area, w: left });
    place(body, { ...area, x: area.x + left + gap, w: area.w - left - gap });
    return;
  }
  const gap = 48 * u;
  const s = sizeIn(h, area.w, area.h * (o.broad && ratioOf(area) > 1.4 ? 0.26 : drawing ? 0.3 : 0.42), 1.15);
  const top = h.high(area.w, s);
  const rest = area.h - top - gap;
  const bs = sizeIn(body, area.w, rest);
  const need = Math.min(rest, body.high(area.w, bs));
  const low = Math.min(rest, need * (body.grow ?? 1));
  const from = area.y + (area.h - top - gap - low) / 2;
  h.draw({ x: area.x, y: from, w: area.w, h: top }, s);
  body.draw({ x: area.x, y: from + top + gap, w: area.w, h: low }, bs);
}

/** What lies behind everything. */
function ground(c: Ctx, { w, h }: { w: number; h: number }, colors: Colors, look: { background: string; accent: string; theme: string }, u: number, picture?: Media) {
  c.fillStyle = colors.ground;
  c.fillRect(0, 0, w, h);
  if (picture) {
    filled(c, picture, { x: 0, y: 0, w, h });
    c.fillStyle = "rgb(9 9 11 / .62)";
    c.fillRect(0, 0, w, h);
    return;
  }
  const { background: kind, accent } = look;
  const long = Math.hypot(w, Math.min(h, w * 1.8));
  if (kind === "gradient") {
    const g = c.createLinearGradient(0, 0, w, h);
    const white = onOf(accent) === "#ffffff";
    g.addColorStop(0, white ? accent : mixed(accent, "#ffffff", 0.25));
    g.addColorStop(1, white ? mixed(accent, "#09090b", 0.62) : accent);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  } else if (kind === "glow") {
    for (const [x, y, r, a] of [[w, 0, 0.75, colors.dark ? 0.5 : 0.28], [0, h, 0.55, colors.dark ? 0.26 : 0.16]]) {
      const g = c.createRadialGradient(x, y, 0, x, y, long * r);
      const at = (v: number) => `${accent}${Math.round(a * v * 255).toString(16).padStart(2, "0")}`;
      [[0, 1], [0.25, 0.68], [0.5, 0.32], [0.75, 0.09], [1, 0]].forEach(([p, v]) => g.addColorStop(p, at(v)));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  } else if (kind === "grid" || kind === "dots") {
    const step = 54 * u;
    const [nx, ny] = [Math.round(w / step), Math.round(h / step)];
    c.fillStyle = c.strokeStyle = colors.dark ? "rgb(255 255 255 / .085)" : "rgb(9 9 11 / .085)";
    c.lineWidth = Math.max(1, 1.6 * u);
    c.beginPath();
    if (kind === "grid") {
      for (let i = 1; i < nx; i++) { c.moveTo((i * w) / nx, 0); c.lineTo((i * w) / nx, h); }
      for (let i = 1; i < ny; i++) { c.moveTo(0, (i * h) / ny); c.lineTo(w, (i * h) / ny); }
      c.stroke();
    } else {
      c.fillStyle = colors.dark ? "rgb(255 255 255 / .17)" : "rgb(9 9 11 / .16)";
      for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { const [x, y] = [((i + 0.5) * w) / nx, ((k + 0.5) * h) / ny]; c.moveTo(x, y); c.arc(x, y, 2.6 * u, 0, 7); }
      c.fill();
    }
  } else if (kind === "corner") {
    c.fillStyle = accent;
    const r = Math.min(w, h) * 0.18;
    c.beginPath();
    c.arc(w, 0, r, 0, 7);
    c.fill();
    c.strokeStyle = accent;
    c.lineWidth = 3 * u;
    c.beginPath();
    c.arc(w, 0, r * 1.28, 0, 7);
    c.stroke();
  }
}

/** Who made it, and the number of the page. */
function foot(d: Draw, r: Rect, page: string, more: boolean) {
  const { c, u, colors, look, media } = d;
  const mid = r.y + r.h / 2;
  let x = r.x;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  const logo = media.get(look.logo);
  if (logo) {
    const w = Math.min(r.h * 4, (r.h * logo.w) / logo.h);
    if (Math.abs(logo.w / logo.h - 1) < 0.05) filled(c, logo, { x, y: r.y, w: r.h, h: r.h }, r.h * 0.24);
    else c.drawImage(logo.image, x, r.y + (r.h - (w * logo.h) / logo.w) / 2, w, (w * logo.h) / logo.w);
    x += (Math.abs(logo.w / logo.h - 1) < 0.05 ? r.h : w) + 16 * u;
  }
  let right = r.x + r.w;
  if (page) {
    const mark = 27 * u;
    if (more) {
      c.strokeStyle = colors.ink;
      c.lineWidth = 3.4 * u;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      c.moveTo(right - mark * 1.25, mid);
      c.lineTo(right - 2 * u, mid);
      c.moveTo(right - mark * 0.45, mid - mark * 0.4);
      c.lineTo(right - 2 * u, mid);
      c.lineTo(right - mark * 0.45, mid + mark * 0.4);
      c.stroke();
      right -= mark * 1.25 + 16 * u;
    }
    font(c, 27 * u, "sans", 600);
    c.fillStyle = colors.soft;
    c.textAlign = "right";
    c.fillText(page, right, mid + 27 * u * 0.355);
    right -= wide(c, page) + 24 * u;
    c.textAlign = "left";
  }
  const put = (s: string, weight: number, color: string) => {
    let px = 28 * u;
    font(c, px, "sans", weight);
    while (wide(c, s) > right - x && px > 14 * u) font(c, (px *= 0.94), "sans", weight);
    c.fillStyle = color;
    c.fillText(s, x, mid + px * 0.355);
    x += wide(c, s) + 16 * u;
  };
  if (look.brand) put(look.brand, 650, colors.text);
  if (look.handle) put(look.handle, 500, colors.soft);
}

interface Part { sheet: Sheet; look: Settings; /** It has a ground of its own. */ band: boolean; y: number; h: number }
const FOOT = 46;
/** The parts of a long image: which there are, where each begins and how high it is. */
export function partsOf(c: Ctx, ready: Ready, size: Size): { parts: Part[]; h: number } {
  const { doc } = ready;
  const all = doc.sheets.filter((s) => lookOf(doc, s).sizes.some((x) => x.id === size.id));
  const parts: Part[] = [];
  let y = 0;
  for (const sheet of all) {
    const own = lookOf(doc, sheet);
    const layout = layoutFor(sheet, own.version);
    const quiet = !["field", "gradient"].includes(own.background) && !isPicture(own.background);
    // What people should remember stands on the colour, and two of those never follow each other.
    const loud = quiet && !sheet.own.background && !parts.at(-1)?.band && (!sheet.id || ["number", "quote", "punch"].includes(layout.id) || (sheet === all.at(-1) && !!sheet.button));
    const look: Settings = loud || (layout.ground && quiet) ? { ...own, background: "field" } : own;
    const part: Part = { sheet, look, band: look.background !== doc.settings.background || look.theme !== doc.settings.theme || !!layout.cover, y, h: 0 };
    const u = size.w / 1000;
    const got = heightOf(() => drawPart(c, ready, part, { ...size, h: size.w }));
    part.h = Math.ceil(layout.cover ? size.w * 0.9 : Math.max((got ?? size.w * 0.5) + 2 * ROOM * u, layout.id === "side" ? size.w * 0.56 : 0));
    parts.push(part);
    y += part.h;
  }
  const { brand, handle, logo } = doc.settings;
  return { parts, h: Math.ceil(y + (brand || handle || logo ? (FOOT + 88) * (size.w / 1000) : 0)) || size.w };
}
/** The space above and below what is in a part. */
const ROOM = 78;
/** The pictures of an image with their light and colours. What lies on top keeps its own. */
function lit(media: Map<string, Media>, sheet: Sheet, look: Settings) {
  if (!sheet.adjust) return media;
  const own = [sheet.media?.src, look.background].flatMap((src) => (src && media.get(src) ? [[src, adjusted(media.get(src)!, sheet.adjust!)] as const] : []));
  return new Map([...media, ...own]);
}
function drawPart(c: Ctx, { doc, icons, media, drawn }: Ready, { sheet, look }: Part, size: Size, marks?: Mark[]) {
  const u = size.w / 1000;
  const layout = layoutFor(sheet, look.version);
  const picture = isPicture(look.background) || !!layout.cover;
  const pad = size.w * 0.074;
  const area: Rect = { x: pad, y: ROOM * u, w: size.w - 2 * pad, h: size.h - 2 * ROOM * u, long: true };
  layout.draw({ c, size, area, u, colors: colorsOf(look, picture), look, sheet, doc, icons, media: lit(media, sheet, look), drawn: bestOf(drawn, sheet, size, { ...area, h: area.w * 1.15 }), marks });
}
function paintLong(c: Ctx, ready: Ready, size: Size, marks?: Mark[]) {
  const { doc, media } = ready;
  const { parts, h } = partsOf(c, ready, size);
  const u = size.w / 1000;
  const look = doc.settings;
  const back = isPicture(look.background) ? media.get(look.background) : undefined;
  const colors = colorsOf(look, !!back);
  ground(c, { w: size.w, h }, colors, look, u, back);
  const pad = size.w * 0.074;
  parts.forEach((p, i) => {
    c.save();
    c.translate(0, p.y);
    c.beginPath();
    c.rect(0, 0, size.w, p.h);
    c.clip();
    if (p.band) ground(c, { w: size.w, h: p.h }, colorsOf(p.look, isPicture(p.look.background)), p.look, u, isPicture(p.look.background) ? lit(media, p.sheet, p.look).get(p.look.background) : undefined);
    else if (i && !parts[i - 1].band) { c.fillStyle = colors.line; c.fillRect(pad, 0, size.w - 2 * pad, 2 * u); }
    const mine: Mark[] = [];
    drawPart(c, ready, p, { ...size, h: p.h }, marks && mine);
    for (const e of p.sheet.extras ?? []) drawExtra(c, e, { page: { w: size.w, h: p.h, long: true }, look: p.look, media, colors: colorsOf(p.look, isPicture(p.look.background) || !!layoutFor(p.sheet, p.look.version).cover), icons: ready.icons });
    marks?.push(...mine.map((m) => ({ ...m, y: m.y + p.y })));
    c.restore();
  });
  const low = { x: pad, y: h - (FOOT + 44) * u, w: size.w - 2 * pad, h: FOOT * u };
  foot({ c, size, area: low, u, colors, look, sheet: doc.sheets[0], doc, icons: ready.icons, media }, low, "", false);
}
let ruler: Ctx | undefined;
/** The size with its real height: a long image is only known once it is measured. */
export const realSize = (ready: Ready, size: Size): Size => (size.long ? { ...size, h: partsOf((ruler ??= document.createElement("canvas").getContext("2d")!), ready, size).h } : size);
/** The place of one image in what is drawn: all of it, or its part of a long one. */
export function boxOf(ready: Ready, size: Size, sheet: Sheet): Rect {
  if (!size.long) return { x: 0, y: 0, w: size.w, h: size.h };
  const p = partsOf((ruler ??= document.createElement("canvas").getContext("2d")!), ready, size).parts.find((x) => x.sheet.id === sheet.id);
  return { x: 0, y: p?.y ?? 0, w: size.w, h: p?.h ?? 0, long: true };
}
/** The part of a long image at a height from 0 to 1. */
export function sheetAt(ready: Ready, size: Size, at: number): Sheet {
  const { parts, h } = partsOf((ruler ??= document.createElement("canvas").getContext("2d")!), ready, size);
  return (parts.find((p) => at * h < p.y + p.h) ?? parts.at(-1)!).sheet;
}

/** Draws one image in one size. The canvas has this size, or is scaled to it by whoever calls. */
export function paint(c: Ctx, { doc, icons, media: given, drawn }: Ready, sheet: Sheet, size: Size, marks?: Mark[]) {
  if (size.long) {
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    paintLong(c, { doc, icons, media: given, drawn }, size, marks);
    return c.restore();
  }
  const look = lookOf(doc, sheet);
  const media = lit(given, sheet, look);
  const layout: Layout = layoutFor(sheet, look.version);
  const { w, h } = size;
  // The same letters look alike in every shape. A long banner is seen small, so it gets larger ones.
  const u = Math.sqrt(w * h) / 1080 * (w / h > 1.45 ? 1.1 : 1);
  const back = look.background.includes(".") ? media.get(look.background) : undefined;
  const cover = layout.cover ? sheet.media && media.get(sheet.media.src) : undefined;
  const colors = colorsOf(layout.ground && !back ? { ...look, background: layout.ground } : look, !!back || !!cover);
  c.save();
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  ground(c, size, colors, layout.ground && !back ? { ...look, background: layout.ground } : look, u, back);
  const pad = Math.min(w, h) * (w / h > 2.6 ? 0.12 : 0.074);
  const area = { x: pad, y: pad + (size.top ?? 0), w: w - 2 * pad, h: h - 2 * pad - (size.top ?? 0) - (size.bottom ?? 0) };
  const all = doc.sheets.filter((s) => lookOf(doc, s).sizes.some((x) => x.id === size.id));
  const at = all.indexOf(sheet);
  const page = look.numbers && size.swipe && all.length > 1 && at >= 0 ? `${at + 1}/${all.length}` : "";
  const d: Draw = { c, size, area, u, colors, look, sheet, doc, icons, media, drawn: bestOf(drawn, sheet, size, area), marks };
  const has = !!(look.brand || look.handle || look.logo || page);
  const low = { x: area.x, y: area.y + area.h - 46 * u, w: area.w, h: 46 * u };
  if (has) area.h -= (46 + 34) * u;
  layout.draw(d);
  if (has) foot(d, low, page, at < all.length - 1);
  for (const e of sheet.extras ?? []) drawExtra(c, e, { page: size, look, media: given, colors, icons });
  c.restore();
}

/** The fonts of the images, which a browser only loads once something is written with them. */
export const fontsReady = () => Promise.all(["800 60px 'Archivo Variable'", "500 30px 'Geist Variable'", "650 30px 'Geist Variable'", "500 30px 'Geist Mono Variable'", "600 30px 'Source Serif 4 Variable'"].map((f) => document.fonts.load(f))).catch(() => { throw new Error("The letters of the images could not be loaded. Are you online? Then load this page again: your text stays."); });
