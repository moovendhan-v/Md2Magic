/* Diagrams with a named style: `style: dark-glow`. They are laid out and drawn by the code that md2docs has too,
   and become the same kind of scene as all others, so that everything that works on a scene works on them. */
import type { Diagram, DiagramEdge, DiagramGroup, DiagramNode } from "@/domain/dsl/types";
import type { Box as Area, Point, Scene, SceneGroup, SceneNode } from "@/domain/layout/types";
import { drawGroup, drawHead } from "./frames";
import { buildOf, isBand, isLane, KINDS, layout, PICTURE, SIDE, stepWidth } from "./layout";
import { FONT, look, LOOKS, lookNamed, wear } from "./looks";
import type { Architecture, Box, Edge } from "./model";
import { markPlaces, route, type Point as At } from "./route";
import { bandArrow, begin, behind, cardOf, colorOfLine, groundOf, groupOf, headOf, markOf, plate, wireOf } from "./styled";
import { bold, text } from "./svg";
import { learnLetters, textWidth } from "./text";

const styleOf = (name?: string) => lookNamed(name);
const colour = (c?: string) => (c && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : undefined);

/** Some styles have letters of their own. They are large, so they are fetched when they are first needed. */
export async function learn(name?: string) {
  if (LOOKS[styleOf(name)]?.font) learnLetters((await import("./fonts.generated.json")).default);
}

/* ── the diagram as the drawing code knows it ── */

const box = (type: Box["type"], id: string, label = "", notes: string[] = [], attrs: Box["attrs"] = {}): Box =>
  ({ type, id, label, notes, attrs, children: [], x: 0, y: 0, w: 0, h: 0, minW: 0, minH: 0 });
const put = (b: Box, into: Box) => { b.parent = into; into.children.push(b); };

/** What a cloud's boundary is, from its name and icon. Only then does it get the frame that the cloud's own diagrams have. */
function kindOf(g: DiagramGroup): string {
  if (/vpc/i.test(g.icon ?? "") || /^vpc\b/i.test(g.label)) return "vpc";
  if (/\bpublic\b.*\bsubnet/i.test(g.label)) return "public";
  if (/\bprivate\b.*\bsubnet/i.test(g.label)) return "private";
  if (/^(aws|amazon)\b/i.test(g.label)) return "aws";
  return /\bregion\b/i.test(g.label) ? "region" : "";
}

function tree(groups: DiagramGroup[], nodes: DiagramNode[], style: string) {
  const root = box("group", "");
  const boxes = new Map<string, Box>();
  const attrs = (all: Record<string, string | undefined>) => Object.fromEntries(Object.entries(all).filter(([, v]) => v)) as Box["attrs"];
  for (const g of groups) {
    const kind = style === "aws-frames" ? kindOf(g) : "";
    const [label, ...notes] = g.label.split("|").map((t) => t.trim());
    boxes.set(g.id, box("group", g.id, label, notes.filter(Boolean), attrs({ icon: g.icon, color: colour(g.color), kind: Object.hasOwn(KINDS, kind) ? kind : undefined })));
  }
  for (const n of nodes) boxes.set(n.id, box("card", n.id, n.label, n.note?.split("\n").filter(Boolean), attrs({ icon: n.icon, color: colour(n.color), shape: n.shape === "box" ? undefined : n.shape })));
  return { root, boxes };
}

const edgeOf = (e: DiagramEdge): Edge => ({ from: e.from, to: e.to, label: e.label ?? "", steps: e.step ? [e.step] : [], apart: false, dashed: e.dashed, both: e.both, color: colour(e.color) });

/* ── layout ── */

const point = ([x, y]: At): Point => ({ x, y });

/** Round a corner of the thing itself. */
const loop = (b: Box): Point[] => {
  const [right, middle, top] = [b.x + b.w, b.x + b.w / 2, b.y];
  return [{ x: right, y: top + b.h / 2 }, { x: right + 20, y: top + b.h / 2 }, { x: right + 20, y: top - 20 }, { x: middle, y: top - 20 }, { x: middle, y: top }];
};

/** Where everything goes. `lost` are the connections that found no way. */
export function layoutStyled(d: Diagram): { scene: Scene; lost: number[] } {
  const style = styleOf(d.style);
  const { root, boxes } = tree(d.groups, d.nodes, style);
  // In the order they are written, as md2docs reads them.
  for (const x of [...d.groups, ...d.nodes].toSorted((a, b) => (a.line ?? 0) - (b.line ?? 0))) put(boxes.get(x.id)!, boxes.get(x.parent ?? "") ?? root);
  const edges = d.edges.map(edgeOf);
  const arch: Architecture = { title: "", direction: d.direction, said: !!d.directed, style, root, boxes, edges, legend: [] };
  layout(arch, 0);
  const ways = route(arch);
  const marks = markPlaces(arch, ways);

  const nodes: SceneNode[] = [];
  const groups: SceneGroup[] = [];
  const of = new Map<string, DiagramNode | DiagramGroup>([...d.groups, ...d.nodes].map((x) => [x.id, x]));
  const visit = (b: Box) => {
    const area = { x: b.x, y: b.y, width: b.w, height: b.h };
    if (b.type === "card") nodes.push({ ...(of.get(b.id) as DiagramNode), ...area, tile: tileOf(b) });
    else if (b.type === "group" && b !== root) groups.push({ ...(of.get(b.id) as DiagramGroup), ...area, part: isBand(b) ? "band" : isLane(b) ? "lane" : undefined });
    b.children.forEach(visit);
  };
  visit(root);

  const lost: number[] = [];
  const scene: Scene = {
    x: 0, y: 0, width: root.w, height: root.h, style, room: { head: look.head + 4, edge: 18 }, nodes, groups, lifelines: [],
    edges: d.edges.map((e, i) => {
      const way = ways.find((w) => w.edge === edges[i]);
      const [from, to] = [boxes.get(e.from)!, boxes.get(e.to)!];
      if (from === to) return { ...e, points: loop(from) };
      if (isBand(from) && isBand(to)) {
        const x = from.x + SIDE + (from.w - SIDE) / 2;
        return { ...e, points: from.y < to.y ? [{ x, y: from.y + from.h }, { x, y: to.y }] : [{ x, y: from.y }, { x, y: to.y + to.h }] };
      }
      if (!way) { lost.push(i); return { ...e, points: [] }; }
      return { ...e, points: way.points.map(point), labelAt: marks.has(way) ? point(marks.get(way)!.at) : undefined };
    }),
  };
  return { scene, lost };
}

/** The picture of a card that has no border: lines and marks go to it and not to the whole. */
function tileOf(b: Box): SceneNode["tile"] {
  const size = PICTURE[buildOf(b)];
  return size ? { x: (b.w - size) / 2, y: 0, side: false, size } : undefined;
}

/* ── drawing ── */

export interface Html { __html: string }
export interface Label { mark?: Html; name?: Html; /** The place that a mark keeps when it grows. */ origin: string }
export interface Drawing {
  ground: Html;
  groups: { id: string; body: Html; head: Html }[];
  wires: Html[];
  nodes: { id: string; body: Html }[];
  labels: (Label | undefined)[];
  title?: Html;
}
const html = (s: string): Html => ({ __html: s });

const drawn = new WeakMap<Scene, Drawing>();
/** The parts of the drawing as SVG. All words in them were made safe when they were written. */
export function draw(s: Scene): Drawing {
  let done = drawn.get(s);
  if (!done) drawn.set(s, (done = drawNow(s)));
  return done;
}
/** Once a picture that people added has arrived. */
export const forget = (s: Scene) => void drawn.delete(s);

/** The boxes of a scene, where they are now. */
function boxesOf(s: Scene) {
  wear(s.style);
  const { root, boxes } = tree(s.groups, s.nodes, s.style ?? "");
  for (const x of [...s.groups, ...s.nodes]) {
    const b = boxes.get(x.id)!;
    Object.assign(b, { x: x.x, y: x.y, w: x.width, h: x.height });
    let into = boxes.get(x.parent ?? "") ?? root;
    const part = (x as SceneGroup).part;
    if (part === "lane") b.attrs.lane = "yes";
    // Only what stands under one another are bands.
    else if (b.type === "group" && into === root && part !== "band") put((into = box("row", "")), root);
    put(b, into);
  }
  begin([...boxes.values()]);
  return boxes;
}

const crossed = (lines: At[][]) => (x: number, y: number, w: number, h: number) => lines.some((points) => points.slice(1).some((p, i) =>
  Math.min(p[0], points[i][0]) < x + w + 3 && Math.max(p[0], points[i][0]) > x - 3 && Math.min(p[1], points[i][1]) < y + h && Math.max(p[1], points[i][1]) > y));

function drawNow(s: Scene): Drawing {
  const boxes = boxesOf(s);
  const lines = s.edges.map((e) => e.points.map((p): At => [p.x, p.y]));
  const aws = s.style === "aws-frames";
  const through = crossed(lines);
  const cards = [...boxes.values()].filter((b) => b.type === "card");
  const areas = [...boxes.values()].filter((b) => b.type === "group");
  return {
    ground: html(groundOf(s.x, s.y, s.width, s.height) || `<rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" rx="12" fill="#ffffff"/>`),
    groups: areas.map((b) => ({ id: b.id, body: html(aws ? drawGroup(b) : groupOf(b)), head: html(aws ? drawHead(b, lines) : headOf(b, through)) })),
    wires: s.edges.map((e, i) => {
      const [from, to, edge] = [boxes.get(e.from)!, boxes.get(e.to)!, edgeOf(e)];
      if (isBand(from) && isBand(to) && from !== to) return html(bandArrow(from, to, e.both));
      return html(square(lines[i]) ? wireOf(lines[i], edge, colorOfLine(edge, from)) : slanted(lines[i], edge, colorOfLine(edge, from)));
    }),
    nodes: cards.map((b) => ({ id: b.id, body: html(cardOf(b)) })),
    labels: s.edges.map((e) => labelOf(e, boxes, s.edges)?.label),
    title: s.title && html(titleOf(s.title)),
  };
}

const square = (line: At[]) => line.slice(1).every((p, i) => Math.abs(p[0] - line[i][0]) < 0.01 || Math.abs(p[1] - line[i][1]) < 0.01);
/** On its way to another place a line may be slanted for a moment, and where nothing else fits it stays so. */
function slanted(line: At[], e: Edge, color: string) {
  const [a, b] = [line[line.length - 2], line[line.length - 1]];
  const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return `<path d="M${line.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${color}" stroke-width="${look.wire.width}"${e.dashed ? ' stroke-dasharray="5 4"' : ""}/><path transform="translate(${b.join(" ")}) rotate(${turn})" d="M0 0L-9 -4.5V4.5Z" fill="${color}"/>`;
}

/** The number on a line and its name, and the room that the name takes. */
function labelOf(e: Scene["edges"][number], boxes: Map<string, Box>, edges: Scene["edges"]): { label: Label; area: Area } | undefined {
  const [from, to] = [boxes.get(e.from)!, boxes.get(e.to)!];
  if (!e.labelAt || (!e.step && !e.label) || (isBand(from) && isBand(to))) return undefined;
  const { x, y } = e.labelAt;
  const edge = edgeOf(e);
  const all = [...boxes.values()];
  const areas = all.filter((b) => b.type === "group");
  const vertical = e.points.slice(1).some((b, i) => { const a = e.points[i]; return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.x - x) < 1 && y >= Math.min(a.y, b.y) - 1 && y <= Math.max(a.y, b.y) + 1; });
  const mark = edge.steps.length ? html(markOf(x, y, edge.steps.join(", "), stepWidth(edge), colorOfLine(edge, from), edge, from)) : undefined;
  if (!edge.label) return { label: { mark, origin: "center" }, area: { x: x - 10, y: y - 10, width: 20, height: 20 } };

  const up = (mark ? 14 : 6) + (look.wire.width > 2 ? 2 : 0);
  const wide = textWidth(edge.label, FONT.small, true);
  // Beside a line that goes down, on the side where nothing stands.
  const card = (left: number) => all.some((b) => b.type === "card" && b.x < left + wide && b.x + b.w > left && b.y < y + 8 && b.y + b.h > y - 8);
  // Another line with its number there would run through the name.
  const wire = (left: number) => edges.some((o) => o !== e && (o.points.slice(1).some((b, i) => Math.min(o.points[i].x, b.x) < left + wide + 2 && Math.max(o.points[i].x, b.x) > left - 2 && Math.min(o.points[i].y, b.y) < y + 8 && Math.max(o.points[i].y, b.y) > y - 8)
    || (o.step && o.labelAt && Math.abs(o.labelAt.y - y) < 18 && o.labelAt.x + 11 > left && o.labelAt.x - 11 < left + wide)));
  const [before, after] = [x - up - wide, x + up];
  const taken = card(after) || (wire(after) && !card(before) && !wire(before));
  const above = !(areas.some((g) => g.x < x + wide / 2 && g.x + g.w > x - wide / 2 && [g.y, g.y + g.h].some((at) => at < y - up + 5 && at > y - up - 12)) || all.some((b) => b.type === "card" && b.x < x + wide / 2 && b.x + b.w > x - wide / 2 && b.y < y - up + 2 && b.y + b.h > y - up - 8));
  let name = vertical ? text(taken ? x - up : x + up, y + 4, bold(edge.label), FONT.small, look.muted, taken ? "end" : "start") : text(x, above ? y - up : y + up + 7, bold(edge.label), FONT.small, look.muted, "middle");
  // On one ground, a line or a border behind the name is taken away.
  if (!areas.some((g) => !["hand-sketch", "mono-line", "blueprint"].some((l) => look === LOOKS[l]) && x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h)) name = behind(name, look.ground ?? "#ffffff") + name;
  return {
    label: { mark, name: html(name), origin: vertical ? (taken ? "left" : "right") : above ? "top" : "bottom" },
    area: vertical ? { x: taken ? x - up - wide : x, y: y - 10, width: up + wide, height: 20 } : { x: x - wide / 2, y: above ? y - up - 10 : y, width: wide, height: up + 11 },
  };
}

/* ── the title, and the room around everything ── */

const parts = (title: string) => { const [name, small = ""] = title.split("|").map((t) => t.trim()); return { name, small }; };
function titleOf({ text: title, x, y }: NonNullable<Scene["title"]>) {
  const { name, small } = parts(title);
  const { at, size } = look.title;
  if (at === "plate") return plate(x, y, name, small).svg;
  return text(x, y, bold(name), size, look.ink, at) + (small ? text(x, y + 18, bold(small).map((r) => ({ ...r, bold: false })), 11.5, look.muted, at) : "");
}

const MARGIN = 24;
/** The scene with its title, and as much room around it as its style wants. */
export function framed(s: Scene, title?: string): Scene {
  if (!s.nodes.length && !s.groups.length) return s;
  const boxes = boxesOf(s);
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  const cover = (x: number, y: number) => { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); };
  const coverAll = (a: Area) => { cover(a.x, a.y); cover(a.x + a.width, a.y + a.height); };
  [...s.nodes, ...s.groups].forEach(coverAll);
  for (const e of s.edges) {
    e.points.forEach((p) => cover(p.x, p.y));
    const label = labelOf(e, boxes, s.edges);
    if (label) coverAll(label.area);
  }
  // Its name stands on the border.
  if (s.style === "blueprint" && s.groups.length) top -= 9;

  let place: Scene["title"];
  if (title) {
    const { name, small } = parts(title);
    const { at, size } = look.title;
    if (at === "plate") {
      place = { text: title, x: right, y: bottom + 20 };
      cover(right - plate(right, 0, name, small).width, bottom + 62);
    } else {
      const wide = Math.max(textWidth(name, size, true), small ? textWidth(small, 11.5) : 0);
      const y = top - size * 0.9 - (small ? 16 : 0);
      const x = at === "middle" ? (left + right) / 2 : left;
      place = { text: title, x, y };
      cover(at === "middle" ? x - wide / 2 : x, y - size);
      cover(at === "middle" ? x + wide / 2 : x + wide, y);
    }
  }
  const pad = Math.max(MARGIN, look.pad);
  return { ...s, title: place, x: left - pad, y: top - pad, width: right - left + pad * 2, height: bottom - top + pad * 2 };
}
