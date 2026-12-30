/* An ```architecture block → an SVG picture. No browser is needed, and nothing is fetched. */
import { boldRuns, colorOf, parseArchitecture, type Box } from "./parse";
import { cardText, groupStyle, headHeight, ICON, isBand, isPerson, KINDS, layout, stepWidth } from "./layout";
import { markPlaces, route, type Point, type Way } from "./route";
import { runsWidth, textWidth } from "./text";
import { FONT, LINE, look, LOOKS } from "./looks";
import { bold, brand, cloud, lucide, n, rect, text } from "./svg";
import { bandArrow, begin, behind, cardOf, colorOfGroup, colorOfLine, groundOf, groupOf, headOf, markOf, plate, wireOf } from "./styled";

export { ICON_NAMES } from "./svg";

const INK = "#111827";
const MUTED = "#4b5563";
const WIRE = "#545b64";
const BLUE = "#1d4ed8";
const NEW = "#0f766e";
const PLANNED = "#b45309";

/* Cloud icons bring their own tile, brands get a light one and the others a full one. */
function tile(name: string, x: number, y: number, size: number, color: string) {
  if (Object.hasOwn(cloud, name)) return `<svg x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" viewBox="${cloud[name].viewBox}">${cloud[name].body}</svg>`;
  const inner = size * 0.6;
  const at = (size - inner) / 2;
  if (Object.hasOwn(brand, name)) {
    const paint = `#${brand[name].hex}`;
    return rect(x, y, size, size, 6, `fill="${paint}" fill-opacity="0.1"`) + `<svg x="${n(x + at)}" y="${n(y + at)}" width="${n(inner)}" height="${n(inner)}" viewBox="0 0 24 24"><path fill="${paint}" d="${brand[name].path}"/></svg>`;
  }
  return rect(x, y, size, size, 6, `fill="${color}"`) + lucide(name, x + at, y + at, inner, "#fff");
}

/* The corner of a cloud, a region, a network: what cloud diagrams put there. */
function corner(kind: string, x: number, y: number, size: number, color: string) {
  const glyph: Record<string, string> = {
    region: '<path d="M7 20V4M7 5h10l-2.5 3.5L17 12H7M4 20h6"/>',
    vpc: '<path d="M7.5 17a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.5 1 3.6 3.6 0 0 1-.6 7z"/><path d="M10.4 13.2h3.2v2.4h-3.2zM11 13.2v-.8a1 1 0 0 1 2 0v.8"/>',
    public: '<path d="M6 11h12v9H6zM9 11V7.5a3 3 0 0 1 5.8-1M12 14.5v2.5"/>',
    private: '<path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3M12 14.5v2.5"/>',
  };
  const inner = kind === "aws"
    ? text(x + size / 2, y + size * 0.54, bold("aws"), size * 0.42, "#fff", "middle") + `<path d="M${n(x + size * 0.2)} ${n(y + size * 0.68)}q${n(size * 0.3)} ${n(size * 0.2)} ${n(size * 0.6)} 0" fill="none" stroke="#ff9900" stroke-width="1.4" stroke-linecap="round"/>`
    : `<svg x="${n(x + 2)}" y="${n(y + 2)}" width="${size - 4}" height="${size - 4}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${glyph[kind]}</svg>`;
  return rect(x, y, size, size, 0, `fill="${color}"`) + inner;
}

const framed = () => !look.name || look === LOOKS["aws-frames"];

/* How strongly a group is filled with its colour. */
const FILL: Record<string, number> = { frame: 0, dashed: 0, band: 0.1, outline: 0.065 };
const fillOf = (style: string) => FILL[style] ?? 0.075;

const paint = (b: Box) => {
  const kind = Object.hasOwn(KINDS, b.attrs.kind || "") ? b.attrs.kind : "";
  // the frames of cloud diagrams are a style of their own too
  if (look === LOOKS["aws-frames"]) return { kind, color: KINDS[kind]?.color ?? colorOfGroup(b), style: b.attrs.style || KINDS[kind]?.style || "frame" };
  return { kind, color: colorOf(b.attrs.color) ?? KINDS[kind]?.color ?? "#475569", style: groupStyle(b) };
};

function drawGroup(b: Box) {
  const { color, style } = paint(b);
  const looks: Record<string, string> = {
    panel: `fill="${color}" fill-opacity="${fillOf("")}"`,
    outline: `fill="${color}" fill-opacity="${FILL.outline}" stroke="${color}" stroke-opacity="0.8"`,
    frame: `fill="none" stroke="${color}"`,
    dashed: `fill="none" stroke="${color}" stroke-dasharray="4 3"`,
    band: `fill="${color}" fill-opacity="${FILL.band}"`,
  };
  return rect(b.x, b.y, b.w, b.h, style === "panel" ? 8 : 0, looks[style] ?? looks.panel);
}

/* A colour laid thinly over white, as groups are filled. */
const pale = (hex: string, alpha: number) => {
  const full = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return `rgb(${full.match(/../g)!.map((v) => Math.round(255 - (255 - parseInt(v, 16)) * alpha)).join(",")})`;
};

/* Drawn after the lines, so that one that passes behind a name doesn't strike it out. */
function drawHead(b: Box, ways: ReturnType<typeof route>) {
  if (!headHeight(b)) return "";
  const { kind, color, style } = paint(b);
  let out = "";
  let x = b.x + 14;
  if (kind) { out += corner(kind, b.x, b.y, 22, color); x = b.x + 30; }
  else if (b.attrs.icon) { out += tile(b.attrs.icon, x, b.y + 6, 18, color); x += 25; }
  // a halo, drawn as a copy below because Word knows no paint-order, only where a line runs through the name
  const right = x + textWidth(b.label, FONT.head, true) + (b.notes.length ? 6 + textWidth(b.notes.join(" "), FONT.small) : 0);
  const crossed = ways.some(({ points }) => points.slice(1).some((p, i) =>
    Math.min(p[0], points[i][0]) < right + 3 && Math.max(p[0], points[i][0]) > x - 3 && Math.min(p[1], points[i][1]) < b.y + 24 && Math.max(p[1], points[i][1]) > b.y + 4));
  let name = "";
  name += text(x, b.y + (kind ? 16 : 20), bold(b.label), FONT.head - (kind ? 0.5 : 0), kind || style === "outline" ? color : INK);
  if (b.notes.length) name += text(x + textWidth(b.label, FONT.head, true) + 6, b.y + (kind ? 16 : 20), boldRuns(b.notes.join(" ")), FONT.small, MUTED);
  if (crossed) {
    const behind = pale(color, fillOf(style));
    out += name.replace(/ fill="[^"]*"/g, ` fill="${behind}" stroke="${behind}" stroke-width="4" stroke-linejoin="round"`);
  }
  return out + name;
}

function person(cx: number, y: number, many: boolean) {
  const one = (x: number, top: number, s: number) =>
    `<circle cx="${n(x)}" cy="${n(top + 6 * s)}" r="${n(6 * s)}"/><path d="M${n(x - 10 * s)} ${n(top + 25 * s)}c0-${n(8 * s)} ${n(4 * s)}-${n(11 * s)} ${n(10 * s)}-${n(11 * s)}s${n(10 * s)} ${n(3 * s)} ${n(10 * s)} ${n(11 * s)}z"/>`;
  const all = many ? one(cx - 13, y, 0.92) + one(cx + 13, y, 0.92) + one(cx, y + 13, 1.02) : one(cx, y + 2, 1.45);
  // each stands in front of the last
  return `<g fill="#fff" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">${all}</g>`;
}

function drawCard(b: Box) {
  const { label, notes, height } = cardText(b);
  const style = b.attrs.style || "";
  const own = colorOf(b.attrs.color);
  const words = (x: number, top: number, anchor = "start") =>
    label.map((l, i) => text(x, top + 12 + i * LINE.label, l, FONT.label, INK, anchor)).join("") +
    notes.map((l, i) => text(x, top + label.length * LINE.label + 10 + i * LINE.note, l, FONT.note, MUTED, anchor)).join("");

  if (isPerson(b)) return person(b.x + b.w / 2, b.y, b.attrs.icon !== "user") + words(b.x + b.w / 2, b.y + 46, "middle");
  if (b.attrs.shape === "text") return words(b.x + b.w / 2, b.y + (b.h - height) / 2, "middle");

  const stroke = own ?? (style === "new" ? NEW : style === "planned" ? PLANNED : "#b6bdc6");
  const border = `fill="#fff" stroke="${stroke}" stroke-width="${style === "new" ? 2.2 : own ? 1.5 : 1.1}"${style === "planned" ? ' stroke-dasharray="4 3"' : ""}`;
  const [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2];
  let out: string;
  let top = b.y + (b.h - height) / 2;
  if (b.attrs.shape === "diamond") out = `<path d="M${n(cx)} ${n(b.y)}L${n(b.x + b.w)} ${n(cy)}L${n(cx)} ${n(b.y + b.h)}L${n(b.x)} ${n(cy)}Z" ${border} stroke-linejoin="round"/>`;
  else if (b.attrs.shape === "cylinder") {
    out = `<path d="M${n(b.x)} ${n(b.y + 8)}a${n(b.w / 2)} 8 0 0 1 ${n(b.w)} 0v${n(b.h - 16)}a${n(b.w / 2)} 8 0 0 1 ${n(-b.w)} 0z" ${border}/><path d="M${n(b.x)} ${n(b.y + 8)}a${n(b.w / 2)} 8 0 0 0 ${n(b.w)} 0" fill="none" stroke="${stroke}"/>`;
    top += 6;
  } else out = rect(b.x, b.y, b.w, b.h, b.attrs.shape === "pill" ? Math.round(b.h / 2) : 6, border);

  if (b.attrs.icon && b.attrs.shape !== "diamond") out += tile(b.attrs.icon, b.x + 12, cy - ICON / 2 + (b.attrs.shape === "cylinder" ? 6 : 0), ICON, own ?? BLUE) + words(b.x + 12 + ICON + 10, top);
  else out += words(cx, top, "middle");
  return out;
}

function drawBadge(b: Box) {
  const label = b.attrs.badge;
  if (!label) return "";
  const size = 9;
  const w = textWidth(label, size, true) + 16;
  const color = colorOf(b.attrs.color) ?? (b.attrs.style === "new" ? NEW : PLANNED);
  return rect(b.x + b.w / 2 - w / 2, b.y + b.h - 7, w, 15, 7.5, `fill="${color}"`) + text(b.x + b.w / 2, b.y + b.h + 3.7, bold(label), size, "#fff", "middle");
}

/* ── lines ── */

function wire(points: Point[], dashed: boolean, both: boolean, color: string) {
  const head = 7.5;
  const pull = (end: Point, from: Point): Point => {
    const [dx, dy] = [Math.sign(from[0] - end[0]), Math.sign(from[1] - end[1])];
    return [end[0] + dx * head, end[1] + dy * head];
  };
  const tip = (end: Point, from: Point) => {
    const [dx, dy] = [Math.sign(end[0] - from[0]), Math.sign(end[1] - from[1])];
    const [bx, by] = [end[0] - dx * (head + 1), end[1] - dy * (head + 1)];
    return `<path fill="${color}" d="M${n(end[0])} ${n(end[1])}L${n(bx - dy * 4)} ${n(by - dx * 4)}L${n(bx + dy * 4)} ${n(by + dx * 4)}Z"/>`;
  };
  const line = [...points];
  const last = line.length - 1;
  line[last] = pull(points[last], points[last - 1]);
  if (both) line[0] = pull(points[0], points[1]);
  let d = `M${n(line[0][0])} ${n(line[0][1])}`;
  for (let i = 1; i < last; i++) {
    const [a, p, b] = [line[i - 1], line[i], line[i + 1]];
    const size = (q: Point) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
    const r = Math.min(8, size(a) / 2, size(b) / 2);
    const toward = (q: Point): Point => [p[0] + Math.sign(q[0] - p[0]) * r, p[1] + Math.sign(q[1] - p[1]) * r];
    const [s, t] = [toward(a), toward(b)];
    d += `L${n(s[0])} ${n(s[1])}Q${n(p[0])} ${n(p[1])} ${n(t[0])} ${n(t[1])}`;
  }
  d += `L${n(line[last][0])} ${n(line[last][1])}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.4"${dashed ? ' stroke-dasharray="5 4"' : ""}/>` + tip(points[last], points[last - 1]) + (both ? tip(points[0], points[1]) : "");
}

const plainMark = (x: number, y: number, label: string, w: number, color: string) =>
  rect(x - w / 2, y - 10, w, 20, 10, `fill="${color}" stroke="#fff" stroke-width="1.5"`) + text(x, y + 3.8, bold(label), FONT.step, "#fff", "middle");

/* ── the whole picture ── */

export interface Picture { svg: string; width: number; height: number }

/* `width` is the room there is; a picture that nearly fills it spreads to the full width. */
export function renderArchitecture(source: string, width = 0, lenient = false): Picture {
  const arch = parseArchitecture(source, lenient);
  layout(arch, width);
  const ways = route(arch);

  const deep = (b: Box): Box[] => [b, ...b.children.flatMap(deep)];
  const all = deep(arch.root).filter((b) => b !== arch.root);
  const parts: string[] = [];
  const styled = Boolean(look.name);
  begin(all);
  const groups = all.filter((b) => b.type === "group");
  const through = (x: number, y: number, w: number, h: number) => ways.some(({ points }) => points.slice(1).some((p, i) =>
    Math.min(p[0], points[i][0]) < x + w + 3 && Math.max(p[0], points[i][0]) > x - 3 && Math.min(p[1], points[i][1]) < y + h && Math.max(p[1], points[i][1]) > y));
  const colorAlong = ({ edge }: Way) => (styled ? colorOfLine(edge, arch.boxes.get(edge.from)) : edge.color ?? WIRE);
  // from band to band goes a thick arrow
  const bands = ({ edge }: Way) => { const [a, b] = [arch.boxes.get(edge.from)!, arch.boxes.get(edge.to)!]; return isBand(a) && isBand(b) ? [a, b] : undefined; };
  parts.push(...groups.map(framed() ? drawGroup : groupOf));
  parts.push(...ways.filter((w) => !bands(w)).map((w) => (styled ? wireOf(w.points, w.edge, colorAlong(w)) : wire(w.points, w.edge.dashed, w.edge.both, colorAlong(w)))));
  parts.push(...groups.map((b) => (framed() ? drawHead(b, ways) : headOf(b, through))));
  parts.push(...all.filter((b) => b.type === "card").map(styled ? cardOf : drawCard));
  for (const w of ways) { const pair = bands(w); if (pair) parts.push(bandArrow(pair[0], pair[1], w.edge.both)); }

  const box = { left: 0, top: 0, right: arch.root.w, bottom: arch.root.h };
  const cover = (x: number, y: number) => {
    box.left = Math.min(box.left, x); box.right = Math.max(box.right, x);
    box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y);
  };
  for (const b of all) { cover(b.x, b.y); cover(b.x + b.w, b.y + b.h + (b.attrs.badge ? 9 : 0)); }
  for (const w of ways) for (const p of w.points) cover(...p);

  const marks = markPlaces(arch, ways.filter((w) => !bands(w)));
  for (const way of ways) {
    const { edge } = way;
    if (bands(way) || (!edge.steps.length && !edge.label)) continue;
    const { at: [x, y], vertical } = marks.get(way)!;
    const color = styled ? colorAlong(way) : edge.color ?? BLUE;
    const mark = (x: number, y: number, label: string, w: number) => parts.push(styled ? markOf(x, y, label, w, color, edge, arch.boxes.get(edge.from)) : plainMark(x, y, label, w, color));
    if (edge.steps.length) {
      if (edge.apart) edge.steps.forEach((s, i) => { const off = (i - (edge.steps.length - 1) / 2) * 24; mark(x + (vertical ? 0 : off), y + (vertical ? off : 0), s, 20); });
      else mark(x, y, edge.steps.join(", "), stepWidth(edge));
    }
    if (edge.label) {
      const up = (edge.steps.length ? 14 : 6) + (look.wire.width > 2 ? 2 : 0);
      // beside a line that goes down, on the side where nothing stands
      const wide = textWidth(edge.label, FONT.small, true);
      const card = (left: number) => all.some((b) => b.type === "card" && b.x < left + wide && b.x + b.w > left && b.y < y + 8 && b.y + b.h > y - 8);
      // another line with its number there would run through the name
      const wire = (left: number) => ways.some((o) => {
        if (o === way) return false;
        const m = o.edge.steps.length ? marks.get(o)?.at : undefined;
        return o.points.slice(1).some((q, i) => Math.min(o.points[i][0], q[0]) < left + wide + 2 && Math.max(o.points[i][0], q[0]) > left - 2 && Math.min(o.points[i][1], q[1]) < y + 8 && Math.max(o.points[i][1], q[1]) > y - 8)
          || Boolean(m && Math.abs(m[1] - y) < 18 && m[0] + 11 > left && m[0] - 11 < left + wide);
      });
      const [before, after] = [x - up - wide, x + up];
      const taken = card(after) || (wire(after) && !card(before) && !wire(before));
      const above = !styled || !(groups.some((g) => g.x < x + wide / 2 && g.x + g.w > x - wide / 2 && [g.y, g.y + g.h].some((at) => at < y - up + 5 && at > y - up - 12)) || all.some((b) => b.type === "card" && b.x < x + wide / 2 && b.x + b.w > x - wide / 2 && b.y < y - up + 2 && b.y + b.h > y - up - 8));
      const name = (vertical ? text(taken ? x - up : x + up, y + 4, bold(edge.label), FONT.small, look.muted, taken ? "end" : "start") : text(x, above ? y - up : y + up + 7, bold(edge.label), FONT.small, look.muted, "middle"));
      // on one ground, a line or a border behind the name is taken away
      if (styled && !groups.some((g) => !["hand-sketch", "mono-line", "blueprint"].includes(arch.style) && x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h)) parts.push(behind(name, look.ground ?? "#ffffff"));
      parts.push(name);
      if (!above) cover(x, y + up + 11);
      if (vertical) cover(taken ? x - up - wide : x + up + wide, y);
    }
  }
  parts.push(...all.filter((b) => b.type === "card").map(drawBadge));

  if (arch.legend.length) {
    const sizes = arch.legend.map((l) => runsWidth(boldRuns(l.label), FONT.small) + (l.style === "text" ? 0 : 34));
    const total = sizes.reduce((a, b) => a + b, 0) + 22 * (sizes.length - 1);
    // beside a last row that stands to the right, or under everything
    const last = arch.root.children[0]?.children.at(-1);
    const free = last && last.children.length && last.type === "row" ? Math.min(...last.children.map((c) => c.x)) - box.left : 0;
    const y = free > total + 20 ? last!.y + last!.h / 2 : box.bottom + 24;
    let x = box.left + 1;
    arch.legend.forEach((l, i) => {
      if (l.style === "line" || l.style === "dashed") parts.push(`<path d="M${n(x)} ${n(y)}h26" stroke="${l.color ?? (styled ? look.wire.color : WIRE)}" stroke-width="1.4"${l.style === "dashed" ? ' stroke-dasharray="5 4"' : ""}/>`);
      else if (l.style !== "text") {
        const planned = l.style === "planned";
        parts.push(rect(x, y - 8, 25, 16, 4, `fill="${look.ground ?? "#fff"}" stroke="${l.color ?? (l.style === "new" ? NEW : planned ? PLANNED : "#b6bdc6")}" stroke-width="${l.style === "new" ? 2.2 : 1.1}"${planned ? ' stroke-dasharray="4 3"' : ""}`));
      }
      parts.push(text(x + (l.style === "text" ? 0 : 33), y + 3.8, boldRuns(l.label), FONT.small, look.ink));
      x += sizes[i] + 22;
    });
    cover(box.left + total + 2, y + 10);
  }

  if (arch.title) {
    const [title, small = ""] = arch.title.split("|").map((s) => s.trim());
    const { at, size } = look.title;
    const wide = textWidth(title, size, true);
    if (at === "plate") {
      const made = plate(box.right, box.bottom + 20, title, small);
      parts.push(made.svg);
      cover(box.right - made.width, box.bottom + 62);
    } else {
      const under = small ? 11.5 : 0;
      const lead = styled ? size * 0.9 : 16;
      if (at === "middle") { const spare = wide - (box.right - box.left); if (spare > 0) { cover(box.left - spare / 2, box.top); cover(box.right + spare / 2, box.top); } }
      const x = at === "middle" ? (box.left + box.right) / 2 : box.left;
      const y = box.top - (small ? lead + 16 : lead);
      parts.push(text(x, y, bold(title), size, look.ink, at));
      if (small) parts.push(text(x, y + 18, boldRuns(small), under, look.muted, at));
      cover(at === "middle" ? box.left : box.left + wide, y - (styled ? size : 16));
    }
  }

  const { pad } = look;
  const [w, h] = [box.right - box.left + pad * 2, box.bottom - box.top + pad * 2];
  return {
    width: w,
    height: h,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}" height="${n(h)}" viewBox="${n(box.left - pad)} ${n(box.top - pad)} ${n(w)} ${n(h)}" font-family="Arial, 'Liberation Sans', Helvetica, sans-serif" role="img">${groundOf(box.left - pad, box.top - pad, w, h)}${parts.join("")}</svg>`,
  };
}
