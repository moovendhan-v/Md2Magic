/* How the named styles draw groups, cards, lines and marks. What they look like stands in looks.ts. */
import { colorOf, boldRuns, type Box, type Edge, type Run } from "./parse";
import { buildOf, cardText, headHeight, isBand, isFlow, isLane, isTop, KINDS, PICTURE, SIDE } from "./layout";
import { bright, FONT, LINE, look, LOOKS, mix, roleOf, signFor, tone } from "./looks";
import type { Point } from "./route";
import { bold, brand, cloud, generic, lucide, n, rect, text } from "./svg";
import { textWidth, wrap } from "./text";

const is = (name: string) => look === LOOKS[name];
const own = (table: object, key = "") => Object.hasOwn(table, key);

/* ── the pen of the sketch: the same place always gets the same wobble ── */

const shake = (x: number, y: number, much = 1.6) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return (v - Math.floor(v) - 0.5) * 2 * much; };
function sketched(x: number, y: number, w: number, h: number, r = 7) {
  const s = (k: number) => shake(x + k * 7.3, y + k * 3.1);
  return `M${n(x + r)} ${n(y + s(1) / 2)}Q${n(x + w / 2)} ${n(y + s(2))} ${n(x + w - r)} ${n(y + s(3) / 2)}Q${n(x + w + s(4) / 2)} ${n(y)} ${n(x + w)} ${n(y + r)}Q${n(x + w + s(5))} ${n(y + h / 2)} ${n(x + w + s(6) / 2)} ${n(y + h - r)}Q${n(x + w)} ${n(y + h + s(7) / 2)} ${n(x + w - r)} ${n(y + h)}Q${n(x + w / 2)} ${n(y + h + s(8))} ${n(x + r)} ${n(y + h + s(9) / 2)}Q${n(x + s(10) / 2)} ${n(y + h)} ${n(x)} ${n(y + h - r)}Q${n(x + s(11))} ${n(y + h / 2)} ${n(x + s(12) / 2)} ${n(y + r)}Q${n(x)} ${n(y + s(13) / 2)} ${n(x + r)} ${n(y + s(1) / 2)}Z`;
}
/* Strokes of a pencil from corner to corner, inside the box. */
function hatched(x: number, y: number, w: number, h: number, color: string) {
  let d = "";
  for (let c = 7; c < w + h - 4; c += 5) {
    const [x1, y1] = c < h ? [x + 2, y + c] : [x + c - h + 2, y + h - 2];
    const [x2, y2] = c < w ? [x + c, y + 2] : [x + w - 2, y + c - w + 2];
    d += `M${n(x1)} ${n(y1)}L${n(x2 + shake(c, y, 1))} ${n(y2)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1.5" stroke-opacity="0.55" fill="none"/>`;
}

/* ── which group is which ── */

let order = new Map<Box, number>();
const groupAbove = (b: Box): Box | undefined => { let p = b.parent; while (p && isFlow(p)) p = p.parent; return p?.parent ? p : undefined; };
/* Groups get their colours, letters and numbers in the order they are read. */
export function begin(all: Box[]) {
  const groups = all.filter((b) => b.type === "group");
  let first = groups.filter(isTop);
  if (first.length === 1) { const inner = groups.filter((g) => groupAbove(g) === first[0]); if (inner.length > 1) first = inner; }
  order = new Map(first.map((g, i) => [g, i]));
}
const cardsIn = (b: Box): Box[] => (b.type === "card" ? [b] : b.children.flatMap(cardsIn));
export function colorOfGroup(g: Box): string {
  const said = colorOf(g.attrs.color) ?? (g.attrs.kind !== "aws" ? KINDS[own(KINDS, g.attrs.kind) ? g.attrs.kind : ""]?.color : undefined);
  if (said) return tone(said);
  const cards = cardsIn(g);
  if (is("client-clean") && cards.length && cards.every((c) => roleOf(c.attrs.icon) === "data")) return look.roles.data;
  const at = order.get(g);
  if (at !== undefined) return look.colors[at % look.colors.length];
  const above = groupAbove(g);
  return above ? colorOfGroup(above) : look.colors[0];
}
/* The colour of a card: its own, the one of its group, or the one of what it is. */
const byRole = () => is("hand-sketch") || is("pastel-flow") || is("aws-frames");
export function colorOfCard(b: Box): string {
  const said = colorOf(b.attrs.color);
  if (said) return tone(said);
  const group = groupAbove(b);
  if (group && !byRole()) return is("blueprint") || is("mono-line") ? look.ink : colorOfGroup(group);
  return look.roles[roleOf(b.attrs.icon)];
}

/* ── groups ── */

export function groupOf(b: Box) {
  const c = colorOfGroup(b);
  const { x, y, w, h } = b;
  if (is("client-clean")) return rect(x, y, w, h, 12, `fill="${mix("#ffffff", c, 0.085)}"`);
  if (is("dark-glow")) return rect(x, y, w, h, 14, `fill="${mix(look.ground!, c, isTop(b) ? 0.09 : 0.06)}" stroke="${mix(look.ground!, c, 0.36)}"`);
  if (is("hand-sketch")) return `<path d="${sketched(x, y, w, h, 14)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="8 6"/>`;
  if (is("mono-line")) return rect(x, y, w, h, 0, `fill="none" stroke="${c}" stroke-dasharray="3 3"`);
  if (is("blueprint")) return rect(x, y, w, h, 0, `fill="none" stroke="${look.colors[0]}"`);
  if (is("pastel-flow")) return rect(x, y, w, h, 20, `fill="#ffffff" fill-opacity="0.65" stroke="${mix("#ffffff", c, 0.6)}"`);
  if (is("icon-story")) return rect(x, y, w, h, 24, `fill="${mix("#ffffff", c, 0.12)}"`);
  if (isLane(b)) return rect(x, y, w, h, 0, `fill="#ffffff" stroke="#cdd5e0"`) + rect(x, y, 36, h, 0, `fill="${c}"`);
  if (isBand(b)) return rect(x, y, w, h, 4, `fill="${mix("#ffffff", c, 0.15)}"`) + rect(x, y, SIDE, h, 4, `fill="${c}"`) + rect(x + SIDE - 6, y, 6, h, 0, `fill="${c}"`);
  if (is("colour-bands") && isTop(b) && headHeight(b)) return rect(x, y, w, h, 4, `fill="#e1e8f1"`) + rect(x, y, w, 32, 4, `fill="${colorOf(b.attrs.color) ?? "#24405f"}"`);
  return rect(x, y, w, h, 6, `fill="${mix("#ffffff", c, 0.08)}" stroke="${mix("#ffffff", c, 0.5)}"`);
}

/* The same words, thick and in the colour of what is behind them. Word knows no paint-order, so this is drawn first. */
export const behind = (words: string, color: string) => words.replace(/<(path|text)([^>]*?) fill="[^"]*"/g, (_, tag, rest) =>
  `<${tag}${rest} fill="${color}" stroke="${color}" stroke-width="${n(tag === "path" ? 5 / Number(/scale\(([\d.]+)/.exec(rest)?.[1] ?? 1) : 5)}" stroke-linejoin="round"`);

/* The name of a group, drawn over the lines. `crossed` says that a line runs through it. */
export function headOf(b: Box, crossed: (x: number, y: number, w: number, h: number) => boolean) {
  if (!b.label && !b.notes.length) return "";
  const c = colorOfGroup(b);
  const at = order.get(b);
  const { x, y, w, h } = b;
  const notes = boldRuns(b.notes.join(" "));
  const small = b.notes.length ? textWidth(b.notes.join(" "), FONT.small) : 0;
  const middle = (lines: Run[][], cx: number, cy: number, size: number, step: number) => lines.map((l, i) => text(cx, cy + size * 0.35 + (i - (lines.length - 1) / 2) * step, l, size, "#ffffff", "middle")).join("");
  if (isLane(b)) return `<g transform="translate(${n(x + 18)} ${n(y + h / 2)}) rotate(-90)">${text(0, FONT.head * 0.35, bold(b.label), FONT.head, "#ffffff", "middle")}</g>`;
  if (isBand(b)) {
    const name = wrap(b.label, 15, SIDE - 20, true);
    const more = b.notes.flatMap((t) => wrap(t, 10.5, SIDE - 20));
    return middle(name, x + SIDE / 2, y + h / 2 - more.length * 6.5, 15, 18) + middle(more, x + SIDE / 2, y + h / 2 + name.length * 9 + 1, 10.5, 13);
  }
  if (is("colour-bands") && isTop(b)) return text(x + w / 2, y + 21, bold(b.label), 14, "#ffffff", "middle");
  if (is("blueprint")) {
    const wide = textWidth(b.label.toUpperCase(), 12, false) * 1.12 + 20;
    return rect(x + w / 2 - wide / 2, y - 9, wide, 18, 0, `fill="${look.ground}" stroke="${look.colors[0]}"`) + text(x + w / 2, y + 4.3, [{ text: b.label.toUpperCase(), bold: false }], 12.5, look.muted, "middle") + (small ? text(x + w / 2, y + 21, notes, FONT.small, look.muted, "middle") : "");
  }
  // [what stands before the name, how much room it takes, the name, its colour]
  let [before, left, name, ink, size] = ["", x + 14, b.label, look.ink, FONT.head];
  let line = y + look.head / 2 + 5;
  if (is("dark-glow")) {
    ink = c;
    if (at !== undefined && isTop(b)) {
      line = y + 27;
      before = `<circle cx="${n(x + 25)}" cy="${n(y + 22.5)}" r="9" fill="none" stroke="${c}" stroke-width="1.3"/>` + text(x + 25, y + 26.3, bold(String(at + 1)), 10.5, c, "middle") + `<path d="M${n(x + 14)} ${n(y + 41)}H${n(x + w - 14)}" stroke="${mix(look.ground!, c, 0.3)}"/>`;
      left = x + 42;
    }
  } else if (is("mono-line")) {
    size = 10;
    name = b.label.toUpperCase();
    ink = "#333333";
    if (at !== undefined) { before = text(x + 12, line - 1, bold(String.fromCharCode(65 + (at % 26))), 11, "#d40000"); left = x + 27; }
    line -= 1;
  } else if (b.attrs.icon && !is("hand-sketch")) { before = sign(b.attrs.icon, x + 14, line - 12, 15, c); left = x + 35; }
  const wide = textWidth(name, size, true);
  let out = text(left, line, bold(name), size, ink) + (small ? text(left + wide + 7, line, notes, FONT.small, look.muted) : "");
  if (crossed(left, line - size, wide + (small ? small + 7 : 0), size + 4)) {
    out = behind(out, fillBehind(b, c)) + out;
  }
  return before + out;
}
const fillBehind = (b: Box, c: string) => is("dark-glow") ? mix(look.ground!, c, isTop(b) ? 0.09 : 0.06) : is("client-clean") ? mix("#ffffff", c, 0.085) : is("icon-story") ? mix("#ffffff", c, 0.12) : look.ground ?? "#ffffff";

/* ── cards ── */

/* An icon in one colour. The coloured ones of clouds become a simple sign. */
function sign(name: string, x: number, y: number, size: number, color: string, width = 1.7) {
  if (own(brand, name)) return `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="0 0 24 24"><path fill="${color}" d="${brand[name].path}"/></svg>`;
  return lucide(own(generic, name) ? name : own(cloud, name) ? signFor(name) : "box", x, y, size, color, width);
}
const original = (name: string, x: number, y: number, size: number) => `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="${cloud[name].viewBox}">${cloud[name].body}</svg>`;

export function cardOf(b: Box) {
  const build = buildOf(b);
  const { label, notes, height } = cardText(b);
  const c = colorOfCard(b);
  const { x, y, w, h } = b;
  const cx = x + w / 2;
  const icon = b.attrs.icon || "";
  const ink = is("pastel-flow") || is("hand-sketch") || !b.attrs.color || build !== "plain" ? look.ink : look.ink;
  const words = (at: number, top: number, anchor = "start") =>
    label.map((l, i) => text(at, top + LINE.label * 0.78 + i * LINE.label, l, FONT.label, ink, anchor)).join("") +
    notes.map((l, i) => text(at, top + label.length * LINE.label + LINE.note * 0.78 + i * LINE.note, l, FONT.note, look.muted, anchor)).join("");

  if (build === "text") return words(cx, y + (h - height) / 2, "middle");
  if (build === "dot") {
    const end = (b.attrs.shape || b.label).toLowerCase() === "end";
    return `<circle cx="${n(cx)}" cy="${n(y + 9)}" r="8.5" fill="${end ? "#d92d3a" : "#16a058"}"/>` + words(cx, y + 25, "middle");
  }
  if (build === "bare") {
    const size = PICTURE.bare!;
    const left = cx - size / 2;
    const picture = own(cloud, icon) ? original(icon, left, y, size)
      : roleOf(icon) === "person" ? lucide(own(generic, icon) ? icon : "user", left + 5, y + 5, size - 10, look.ink, 1.5)
      : own(brand, icon) ? rect(left, y, size, size, 2, `fill="#ffffff" stroke="${mix("#ffffff", `#${brand[icon].hex}`, 0.5)}"`) + sign(icon, left + 10, y + 10, size - 20, `#${brand[icon].hex}`)
      : rect(left, y, size, size, 2, `fill="${c}"`) + lucide(icon, left + 9, y + 9, size - 18, "#ffffff", 1.6);
    return picture + words(cx, y + size + 5, "middle");
  }
  if (build === "circle") {
    const r = PICTURE.circle! / 2;
    const glyph = own(cloud, icon) || own(brand, icon) ? "" : `<g fill="${mix("#ffffff", c, 0.42)}">${lucide(own(generic, icon) ? icon : "box", cx - 21, y + r - 21, 42, look.ink, 1.7).replace('fill="none"', `fill="${mix("#ffffff", c, 0.42)}"`)}</g>`;
    return `<circle cx="${n(cx)}" cy="${n(y + r + 2)}" r="${n(r)}" fill="${mix("#ffffff", look.ink, 0.13)}"/><circle cx="${n(cx)}" cy="${n(y + r)}" r="${n(r)}" fill="#ffffff"/>` +
      (glyph || (own(cloud, icon) ? original(icon, cx - 21, y + r - 21, 42) : sign(icon, cx - 20, y + r - 20, 40, `#${brand[icon].hex}`))) + words(cx, y + r * 2 + 5, "middle");
  }

  // the others have a border
  const state = b.attrs.style || "";
  const dashed = state === "planned" ? ' stroke-dasharray="5 4"' : "";
  const thick = state === "new" ? 1 : 0;
  const [fill, stroke, wide] =
    is("client-clean") ? ["#ffffff", b.attrs.color ? c : state === "new" ? "#0f8a6c" : state === "planned" ? "#b45309" : "#d3dce8", 1.1 + thick]
    : is("dark-glow") ? [mix(look.ground!, c, 0.05), mix(look.ground!, c, thick ? 1 : 0.55), 1.2 + thick * 0.6]
    : is("hand-sketch") ? [mix("#ffffff", c, 0.62), look.ink, 1.8 + thick]
    : is("colour-bands") ? ["#ffffff", thick || dashed ? c : "none", 1.5]
    : is("mono-line") ? ["#ffffff", b.attrs.color ? c : look.ink, 1.1 + thick]
    : is("blueprint") ? [look.ground!, "#ffffff", 1.1 + thick]
    : is("pastel-flow") ? [c, dashed || thick ? look.wire.color : "none", 1.6]
    : is("aws-frames") ? ["#ffffff", "#8b95a3", 1.1 + thick]
    : ["#ffffff", c, 1.5 + thick];
  const border = `fill="${fill}" stroke="${stroke}" stroke-width="${n(wide)}"${dashed}`;
  const round = build === "pill" || b.attrs.shape === "pill" || is("pastel-flow") ? h / 2 : is("mono-line") || is("blueprint") ? 0 : is("dark-glow") ? 9 : is("icon-story") ? 14 : 7;
  let top = y + (h - height) / 2;
  let out = "";
  if (build === "diamond") {
    out = `<path d="M${n(cx)} ${n(y)}L${n(x + w)} ${n(y + h / 2)}L${n(cx)} ${n(y + h)}L${n(x)} ${n(y + h / 2)}Z" ${border} stroke-linejoin="round"/>`;
    return out + words(cx, top, "middle");
  }
  const lid = b.attrs.shape === "cylinder" ? 12 : 0;
  if (lid) {
    out = `<path d="M${n(x)} ${n(y + 7)}a${n(w / 2)} 7 0 0 1 ${n(w)} 0v${n(h - 14)}a${n(w / 2)} 7 0 0 1 ${n(-w)} 0z" ${border}/><path d="M${n(x)} ${n(y + 7)}a${n(w / 2)} 7 0 0 0 ${n(w)} 0" fill="none" stroke="${stroke}" stroke-width="${n(wide)}"/>`;
    top += lid / 2;
  } else if (is("hand-sketch")) {
    const line = sketched(x, y, w, h);
    out = `<path d="${line}" fill="${fill}"/>` + hatched(x, y, w, h, mix(c, "#000000", 0.12)) + `<path d="${line}" fill="none" stroke="${stroke}" stroke-width="${n(wide)}"${dashed}/>`;
  } else out = rect(x, y, w, h, round, border);

  if (build === "side") {
    const size = 34;
    const mid = y + (h + lid) / 2 - size / 2;
    const tile = own(cloud, icon) ? original(icon, x + 12, mid, size) : rect(x + 12, mid, size, size, 8, `fill="${own(brand, icon) ? mix("#ffffff", `#${brand[icon].hex}`, 0.12) : c}"`) + sign(icon, x + 19, mid + 7, 20, own(brand, icon) ? `#${brand[icon].hex}` : "#ffffff");
    return out + tile + words(x + 56, top);
  }
  if (build === "top") {
    const size = 27;
    const from = y + (h + lid - size - 7 - height) / 2;
    const color = is("dark-glow") || is("colour-bands") ? c : look.ink;
    // on a dark page the coloured icons of a cloud keep their colours
    return out + (is("dark-glow") && own(cloud, icon) ? original(icon, cx - size / 2, from, size) : sign(icon, cx - size / 2, from, size, color, is("hand-sketch") ? 1.5 : 1.6)) + words(cx, from + size + 7, "middle");
  }
  if (build === "pill") {
    const r = 16;
    return out + `<circle cx="${n(x + 7 + r)}" cy="${n(y + h / 2)}" r="${r}" fill="#ffffff"/>` + sign(icon, x + 7 + r - 9, y + h / 2 - 9, 18, look.ink) + words(x + 40 + (w - 56) / 2, top, "middle");
  }
  return out + words(cx, top, "middle");
}

/* ── lines ── */

const unit = (from: Point, to: Point): Point => [Math.sign(to[0] - from[0]), Math.sign(to[1] - from[1])];
export const colorOfLine = (e: Edge, from?: Box) => (e.color ? tone(e.color) : is("mono-line") && e.steps.length ? "#d40000" : look.wire.bySource && from ? (from.type === "card" ? colorOfCard(from) : colorOfGroup(from)) : look.wire.color);

export function wireOf(points: Point[], edge: Edge, color: string) {
  const { width, open, space = 0, round = 8 } = look.wire;
  const head = open ? 0 : 5 + width * 1.8;
  const line = points.map((p) => [...p] as Point);
  const last = line.length - 1;
  const short = (end: number, next: number, by: number) => { const [dx, dy] = unit(points[end], points[next]); line[end] = [line[end][0] + dx * by, line[end][1] + dy * by]; };
  if (space) { short(last, last - 1, space); short(0, 1, space); }
  const tips: [Point, Point][] = [[line[last], unit(points[last - 1], points[last])]];
  if (edge.both) tips.push([line[0], unit(points[1], points[0])]);
  const arrows = tips.map(([[x, y], [dx, dy]]) => {
    const [a, b] = open ? [5 + width * 1.6, 3.2 + width * 1.3] : [head + 1, 2.6 + width];
    const [bx, by] = [x - dx * a, y - dy * a];
    return open ? `<path d="M${n(bx - dy * b)} ${n(by - dx * b)}L${n(x)} ${n(y)}L${n(bx + dy * b)} ${n(by + dx * b)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path fill="${color}" d="M${n(x)} ${n(y)}L${n(bx - dy * b)} ${n(by - dx * b)}L${n(bx + dy * b)} ${n(by + dx * b)}Z"/>`;
  }).join("");
  if (!open) { short(last, last - 1, head); if (edge.both) short(0, 1, head); }
  let d = `M${n(line[0][0])} ${n(line[0][1])}`;
  const to = (a: Point, b: Point) => {
    // a hand does not draw quite straight
    if (!is("hand-sketch") || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 24) return `L${n(b[0])} ${n(b[1])}`;
    const off = shake(a[0] + b[0], a[1] + b[1], 1.8);
    return `Q${n((a[0] + b[0]) / 2 + (a[0] === b[0] ? off : 0))} ${n((a[1] + b[1]) / 2 + (a[1] === b[1] ? off : 0))} ${n(b[0])} ${n(b[1])}`;
  };
  let at = line[0];
  for (let i = 1; i < last; i++) {
    const [a, p, b] = [line[i - 1], line[i], line[i + 1]];
    const size = (q: Point) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
    const r = Math.min(round, size(a) / 2, size(b) / 2);
    const toward = (q: Point): Point => [p[0] + Math.sign(q[0] - p[0]) * r, p[1] + Math.sign(q[1] - p[1]) * r];
    d += to(at, toward(a)) + `Q${n(p[0])} ${n(p[1])} ${toward(b).map(n).join(" ")}`;
    at = toward(b);
  }
  d += to(at, line[last]);
  const dash = edge.dashed ? ` stroke-dasharray="${width > 3 ? "9 8" : "5 4"}"` : "";
  const glow = is("dark-glow") ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="7" stroke-opacity="0.13" stroke-linecap="round"/>` : "";
  return `${glow}<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"${dash}${open ? ' stroke-linecap="round"' : ""}/>${arrows}`;
}

/* From one band to the next: a short thick arrow. */
export function bandArrow(from: Box, to: Box, both: boolean) {
  const down = to.y > from.y;
  const [top, bottom] = down ? [from.y + from.h, to.y] : [to.y + to.h, from.y];
  const x = from.x + SIDE + (from.w - SIDE) / 2;
  const [a, z] = [(top + bottom) / 2 - 13, (top + bottom) / 2 + 13];
  const d = both ? `M${n(x)} ${n(a)}l9 9h-5v8h5l-9 9l-9 -9h5v-8h-5z` : down ? `M${n(x - 4.5)} ${n(a)}h9v14h5.5l-10 12l-10 -12h5.5z` : `M${n(x - 4.5)} ${n(z)}h9v-14h5.5l-10 -12l-10 12h5.5z`;
  return `<path d="${d}" fill="${look.ink}" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>`;
}

export function markOf(x: number, y: number, label: string, w: number, line: string, edge: Edge, from?: Box) {
  let [fill, ink, stroke] = [line, "#ffffff", "#ffffff"];
  if (is("client-clean")) fill = edge.color ? line : "#2563eb";
  else if (is("dark-glow")) [fill, ink, stroke] = [look.ground!, line, line];
  else if (is("hand-sketch")) [fill, ink, stroke] = ["#ffe680", look.ink, look.ink];
  else if (is("mono-line")) [fill, ink, stroke] = ["#ffffff", line, line];
  else if (is("blueprint")) [fill, stroke] = [look.ground!, "#ffffff"];
  else if (is("icon-story")) fill = edge.color ? line : from ? colorOfCard(from) : look.colors[0];
  if (bright(fill) > 0.75 && ink === "#ffffff") ink = look.ink;
  return rect(x - w / 2, y - 10, w, 20, 10, `fill="${fill}" stroke="${stroke}" stroke-width="${is("dark-glow") || is("blueprint") || is("mono-line") ? 1.2 : 1.6}"`) + text(x, y + FONT.step * 0.36, bold(label), FONT.step, ink, "middle");
}

/* ── behind and around everything ── */

export function groundOf(x: number, y: number, w: number, h: number) {
  if (!look.ground) return "";
  let out = rect(x, y, w, h, is("blueprint") ? 0 : is("pastel-flow") ? 26 : 12, `fill="${look.ground}"`);
  if (is("blueprint")) {
    let [thin, thick] = ["", ""];
    for (let i = 1; i * 12 < w; i++) i % 5 ? (thin += `M${n(x + i * 12)} ${n(y)}v${n(h)}`) : (thick += `M${n(x + i * 12)} ${n(y)}v${n(h)}`);
    for (let i = 1; i * 12 < h; i++) i % 5 ? (thin += `M${n(x)} ${n(y + i * 12)}h${n(w)}`) : (thick += `M${n(x)} ${n(y + i * 12)}h${n(w)}`);
    out += `<path d="${thin}" stroke="#ffffff" stroke-opacity="0.045"/><path d="${thick}" stroke="#ffffff" stroke-opacity="0.09"/>`;
  }
  return out;
}
/* The plate in the corner of a plan. */
export function plate(right: number, y: number, title: string, small: string) {
  const [a, b] = [textWidth(title, look.title.size) + 28, small ? textWidth(small, 14) + 28 : 0];
  const wide = Math.max(130, a) + (b && Math.max(80, b));
  const left = right - wide;
  const split = b ? right - Math.max(80, b) : right;
  const cell = (x: number, name: string, what: string, size: number) => text(x + 12, y + 14, [{ text: name, bold: false }], 9.5, look.muted) + text(x + 12, y + 33, [{ text: what, bold: false }], size, look.ink);
  return { width: wide, svg: rect(left, y, wide, 42, 0, `fill="${look.ground}" stroke="${look.colors[0]}"`) + (b ? `<path d="M${n(split)} ${n(y)}v42" stroke="${look.colors[0]}"/>` + cell(split, "NOTE", small, 14) : "") + cell(left, "TITLE", title, look.title.size) };
}
