import dagre from "@dagrejs/dagre";
import type { Ref, Schema, Table } from "./schema.ts";

export type Detail = "all" | "keys" | "names";
export interface Box { id: string; x: number; y: number; w: number; h: number; rows: string[]; more: number }
export interface Area { name: string; x: number; y: number; w: number; h: number }
export const HEAD = 36;
export const ROW = 24;
const GAP = 56;
const PAD = 28;
const TITLE = 34;

/** The columns that are shown of a table. */
function rowsOf(schema: Schema, t: Table, detail: Detail): string[] {
  if (detail === "names") return [];
  if (detail === "all") return t.columns.map((c) => c.name);
  const keys = new Set(schema.refs.flatMap((r) => [...(r.from.table === t.id ? r.from.columns : []), ...(r.to.table === t.id ? r.to.columns : [])]));
  return t.columns.filter((c) => c.pk || keys.has(c.name)).map((c) => c.name);
}
export function boxOf(schema: Schema, t: Table, detail: Detail): Omit<Box, "x" | "y"> {
  const rows = rowsOf(schema, t, detail);
  const more = detail === "keys" ? t.columns.length - rows.length : 0;
  const type = (name: string) => t.columns.find((c) => c.name === name)!.type.length;
  const widest = Math.max(t.name.length * 8.6 + 40, ...rows.map((r) => r.length * 7.4 + type(r) * 6.6 + 62));
  return { id: t.id, w: Math.round(Math.min(Math.max(widest, 170), 380)), h: HEAD + (rows.length + (more ? 1 : 0)) * ROW + (rows.length ? 8 : 0), rows, more };
}

type Sized = Omit<Box, "x" | "y">;
const bounds = (boxes: Box[]) => ({ w: Math.max(0, ...boxes.map((b) => b.x + b.w)), h: Math.max(0, ...boxes.map((b) => b.y + b.h)) });

/** Puts rectangles into rows, so that all together are about as wide as a screen. */
function shelves<T extends { w: number; h: number }>(items: T[], ratio = 1.7, gap = GAP): (T & { x: number; y: number })[] {
  const area = items.reduce((n, i) => n + (i.w + gap) * (i.h + gap), 0);
  const width = Math.max(Math.sqrt(area * ratio), ...items.map((i) => i.w));
  let [x, y, high] = [0, 0, 0];
  return [...items].sort((a, b) => b.h - a.h).map((i) => {
    if (x > 0 && x + i.w > width) [x, y, high] = [0, y + high + gap, 0];
    const placed = { ...i, x, y };
    x += i.w + gap;
    high = Math.max(high, i.h);
    return placed;
  });
}

/** Tables that are connected stand from left to right. Those on their own come below. */
function arrange(boxes: Sized[], refs: Ref[]): Box[] {
  const ids = new Set(boxes.map((b) => b.id));
  const edges = refs.filter((r) => ids.has(r.from.table) && ids.has(r.to.table) && r.from.table !== r.to.table);
  const linked = new Set(edges.flatMap((r) => [r.from.table, r.to.table]));
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "RL", nodesep: 34, ranksep: 128, ranker: "network-simplex" });
  g.setDefaultEdgeLabel(() => ({}));
  for (const b of boxes) if (linked.has(b.id)) g.setNode(b.id, { width: b.w, height: b.h });
  for (const r of edges) g.setEdge(r.from.table, r.to.table);
  if (linked.size) dagre.layout(g);
  const out: Box[] = boxes.filter((b) => linked.has(b.id)).map((b) => {
    const n = g.node(b.id);
    return { ...b, x: Math.round(n.x - b.w / 2), y: Math.round(n.y - b.h / 2) };
  });
  const [left, top] = [Math.min(...out.map((b) => b.x), Infinity), Math.min(...out.map((b) => b.y), Infinity)];
  for (const b of out) [b.x, b.y] = [b.x - left, b.y - top];
  const alone = boxes.filter((b) => !linked.has(b.id));
  const below = out.length ? bounds(out).h + GAP : 0;
  return [...out, ...shelves(alone, 1.7, 34).map((b) => ({ ...b, y: b.y + below }))];
}

export interface Drawing { boxes: Box[]; areas: Area[]; w: number; h: number }
/** Everything in one picture if it is small, or else each group in an area of its own. */
export function draw(schema: Schema, detail: Detail, by: (t: Table) => string | undefined): Drawing {
  const sized = new Map(schema.tables.map((t) => [t.id, boxOf(schema, t, detail)]));
  const names = [...new Set(schema.tables.map((t) => by(t) ?? ""))];
  if (schema.tables.length <= 20 || names.length < 2) {
    const boxes = arrange([...sized.values()], schema.refs);
    return { boxes, areas: [], ...bounds(boxes) };
  }
  const parts = names.map((name) => {
    const boxes = arrange(schema.tables.filter((t) => (by(t) ?? "") === name).map((t) => sized.get(t.id)!), schema.refs);
    const { w, h } = bounds(boxes);
    return { name, boxes, w: w + PAD * 2, h: h + PAD * 2 + TITLE };
  });
  const placed = shelves(parts);
  const boxes = placed.flatMap((p) => p.boxes.map((b) => ({ ...b, x: b.x + p.x + PAD, y: b.y + p.y + PAD + TITLE })));
  const areas = placed.map(({ name, x, y, w, h }) => ({ name: name || "Other tables", x, y, w, h }));
  return { boxes, areas, w: Math.max(...areas.map((a) => a.x + a.w)), h: Math.max(...areas.map((a) => a.y + a.h)) };
}

const rowY = (b: Box, columns: string[]) => {
  const i = b.rows.indexOf(columns[0]);
  return i < 0 ? b.y + HEAD / 2 : b.y + HEAD + 4 + i * ROW + ROW / 2;
};
export interface Line { path: string; from: { x: number; y: number; side: 1 | -1 }; to: { x: number; y: number; side: 1 | -1 } }
/** A line from the row with the key to the row it points to, on the sides that face each other. */
export function lineOf(r: Ref, boxes: Map<string, Box>): Line | undefined {
  const [a, b] = [boxes.get(r.from.table), boxes.get(r.to.table)];
  if (!a || !b) return undefined;
  const [y1, y2] = [rowY(a, r.from.columns), rowY(b, r.to.columns)];
  let [s1, s2]: [1 | -1, 1 | -1] = [1, 1];
  if (a !== b) {
    if (a.x + a.w + 40 <= b.x) [s1, s2] = [1, -1];
    else if (b.x + b.w + 40 <= a.x) [s1, s2] = [-1, 1];
    // One above the other: both on the side where they are closer.
    else if (Math.abs(a.x - b.x) < Math.abs(a.x + a.w - b.x - b.w)) [s1, s2] = [-1, -1];
  }
  const x1 = s1 > 0 ? a.x + a.w : a.x;
  const x2 = s2 > 0 ? b.x + b.w : b.x;
  const from = { x: x1, y: y1, side: s1 };
  const to = { x: x2, y: y2, side: s2 };
  const [p, q] = [x1 + s1 * 16, x2 + s2 * 16];
  const mid = s1 !== s2 ? (p + q) / 2 : s1 > 0 ? Math.max(p, q) + 10 : Math.min(p, q) - 10;
  if (y1 === y2) return { path: `M${x1} ${y1}H${x2}`, from, to };
  const down = Math.sign(y2 - y1);
  const bend = (dx: number) => Math.min(10, Math.abs(y2 - y1) / 2, Math.max(Math.abs(dx), 1));
  const [d1, d2] = [Math.sign(mid - x1) || 1, Math.sign(x2 - mid) || 1];
  const [r1, r2] = [bend(mid - x1), bend(x2 - mid)];
  return { path: `M${x1} ${y1}H${mid - d1 * r1}Q${mid} ${y1} ${mid} ${y1 + down * r1}V${y2 - down * r2}Q${mid} ${y2} ${mid + d2 * r2} ${y2}H${x2}`, from, to };
}
