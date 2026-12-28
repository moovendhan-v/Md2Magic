/* Gives every box its place. Boxes stand in rows and columns: those that were
   written, or ones made from the way the lines go. */
import { runsWidth, textWidth, wrap } from "./text";
import type { Architecture, Box, Edge } from "./parse";

export const FONT = { label: 13, note: 10.5, head: 13, small: 10.5, step: 10.5 };
export const ICON = 34;
export const LINE = { label: 15.5, note: 13 };
const PAD = 14;          // inside a group
const TIGHT = 14;        // between boxes with no line between them
const TEXT_MAX = 138;    // where the text of a card breaks

/* What a kind of place looks like, as cloud diagrams usually show it. */
export const KINDS: Record<string, { color: string; style: string }> = {
  aws: { color: "#232f3e", style: "frame" },
  region: { color: "#0e8a93", style: "dashed" },
  vpc: { color: "#7c3aed", style: "frame" },
  public: { color: "#5b7a0c", style: "band" },
  private: { color: "#0e7a94", style: "band" },
};

export const isPerson = (b: Box) => b.attrs.shape === "person" || (!b.attrs.shape && /^(users?|people)$/.test(b.attrs.icon || ""));
export const isFlow = (b: Box) => b.type === "row" || b.type === "column";
export const groupStyle = (b: Box) => b.attrs.style || KINDS[b.attrs.kind]?.style || "panel";

export function cardText(b: Box) {
  const max = Number(b.attrs.width) > 60 ? Number(b.attrs.width) - 24 - (b.attrs.icon && !isPerson(b) ? ICON + 10 : 0) : b.attrs.icon ? TEXT_MAX : TEXT_MAX + 70;
  const label = wrap(b.label, FONT.label, Math.max(max, 40), true);
  const notes = b.notes.flatMap((n) => wrap(n, FONT.note, Math.max(max, 40)));
  const width = Math.max(...label.map((l) => runsWidth(l, FONT.label)), ...notes.map((l) => runsWidth(l, FONT.note)), 0);
  return { label, notes, width, height: label.length * LINE.label + notes.length * LINE.note };
}

export const headHeight = (b: Box) => (b.type === "group" && b.parent && (b.label || b.notes.length) ? 30 : 0);

/* ── rows and columns from the lines ── */

const contains = (b: Box, inner?: Box): boolean => Boolean(inner) && (b === inner || contains(b, inner!.parent));

function flow(type: "row" | "column", children: Box[], parent: Box): Box {
  const b: Box = { type, id: "", label: "", notes: [], attrs: {}, children, parent, x: 0, y: 0, w: 0, h: 0, minW: 0, minH: 0 };
  for (const c of children) c.parent = b;
  return b;
}

/* Puts what a line points to after what it comes from. */
function layers(children: Box[], links: [number, number][]) {
  const at = children.map(() => 0);
  const next = children.map((_, i) => links.filter(([a]) => a === i).map(([, b]) => b));
  const state = children.map(() => 0);
  const back = new Set<string>();
  const visit = (i: number) => {
    state[i] = 1;
    for (const n of next[i]) {
      if (state[n] === 1) back.add(`${i}>${n}`); // a circle: leave this line out
      else if (!state[n]) visit(n);
    }
    state[i] = 2;
  };
  children.forEach((_, i) => state[i] || visit(i));
  for (let pass = 0; pass < children.length; pass++) {
    for (const [a, b] of links) if (!back.has(`${a}>${b}`)) at[b] = Math.max(at[b], at[a] + 1);
  }
  const out: number[][] = [];
  at.forEach((l, i) => (out[l] ||= []).push(i));
  const kept = out.filter(Boolean);
  // each layer in the order of what it hangs on, so lines cross less
  for (let l = 1; l < kept.length; l++) {
    const place = new Map(kept[l - 1].map((i, n) => [i, n / Math.max(1, kept[l - 1].length - 1)]));
    const mean = (i: number) => {
      const from = links.filter(([a, b]) => b === i && place.has(a)).map(([a]) => place.get(a)!);
      return from.length ? from.reduce((x, y) => x + y, 0) / from.length : 0.5;
    };
    kept[l] = kept[l].map((i) => ({ i, m: mean(i) })).sort((x, y) => x.m - y.m).map((x) => x.i);
  }
  return kept;
}

function arrange(b: Box, arch: Architecture) {
  for (const c of [...b.children]) arrange(c, arch);
  if (isFlow(b) || b.type === "card" || !b.children.length) return;
  const kids = b.children;
  // rows stand under one another, columns beside one another
  if (kids.some((c) => c.type === "row")) { b.children = [flow("column", kids, b)]; return; }
  if (kids.some((c) => c.type === "column")) { b.children = [flow("row", kids, b)]; return; }

  const links: [number, number][] = [];
  for (const e of arch.edges) {
    const a = kids.findIndex((c) => contains(c, arch.boxes.get(e.from)));
    const z = kids.findIndex((c) => contains(c, arch.boxes.get(e.to)));
    if (a >= 0 && z >= 0 && a !== z) links.push([a, z]);
  }
  const right = arch.direction === "right";
  if (!links.length) {
    // nothing ties them: a group between others in a row is a list, all else is a grid
    const list = right && b.parent === arch.root && kids.length > 2 && kids.length <= 4 && arch.edges.some((e) => contains(b, arch.boxes.get(e.from)) !== contains(b, arch.boxes.get(e.to)));
    if (list) { b.children = [flow("column", kids, b)]; return; }
    const per = kids.length <= 4 ? kids.length : Math.ceil(Math.sqrt(kids.length * 1.6));
    const rows = Array.from({ length: Math.ceil(kids.length / per) }, (_, i) => kids.slice(i * per, i * per + per));
    b.children = [flow("column", rows.map((r) => flow("row", r, b)), b)];
    return;
  }
  const found = layers(kids, links).map((l) => l.map((i) => kids[i]));
  const inner = found.map((l) => (l.length === 1 ? l[0] : flow(right ? "column" : "row", l, b)));
  b.children = [flow(right ? "row" : "column", inner, b)];
}

/* ── sizes ── */

export const stepWidth = (e: Edge) => (e.apart ? e.steps.length * 24 - 4 : Math.max(20, textWidth(e.steps.join(", "), FONT.step, true) + 12));

/* What a box already leaves free between its border and the first card inside, on one side. */
function roomIn(b: Box, side: "left" | "right" | "top" | "bottom"): number {
  if (b.type === "card") return 0;
  const lengthwise = side === "left" || side === "right" ? "row" : "column";
  const rooms = b.type === lengthwise
    ? [roomIn(side === "left" || side === "top" ? b.children[0] : b.children.at(-1)!, side)]
    : b.children.map((c) => roomIn(c, side));
  return (rooms.length ? Math.min(...rooms) : 0) + (b.type === "group" ? (side === "top" && headHeight(b)) || PAD : 0);
}

/* The room between two neighbours: enough for what is written on the lines between them. */
function gapOf(a: Box, b: Box, along: "x" | "y", arch: Architecture) {
  let gap = TIGHT;
  for (const e of arch.edges) {
    const [f, t] = [arch.boxes.get(e.from), arch.boxes.get(e.to)];
    if (!((contains(a, f) && contains(b, t)) || (contains(b, f) && contains(a, t)))) continue;
    const mark = along === "x" ? Math.max(e.steps.length ? stepWidth(e) : 0, e.label ? textWidth(e.label, FONT.small, true) + 6 : 0) : e.steps.length ? 20 : e.label ? 14 : 0;
    gap = Math.max(gap, along === "x"
      ? mark + 42 - Math.max(0, roomIn(a, "right") + roomIn(b, "left") - 14)
      : (mark ? mark + 50 : 36) - roomIn(a, "bottom") - roomIn(b, "top"));
  }
  return Math.max(TIGHT, gap);
}

const gaps = (b: Box, arch: Architecture) => {
  const least = Number(b.attrs.gap) || 0;
  return b.children.slice(1).map((c, i) => Math.max(least, gapOf(b.children[i], c, b.type === "row" ? "x" : "y", arch)));
};
const sum = (list: number[]) => list.reduce((x, y) => x + y, 0);
const grows = (b: Box): boolean => b.type === "group" || (isFlow(b) && b.children.some(grows));

function measure(b: Box, arch: Architecture) {
  for (const c of b.children) measure(c, arch);
  if (b.type === "card") {
    const text = cardText(b);
    const person = isPerson(b);
    const shape = b.attrs.shape;
    if (person) { b.minW = Math.max(56, text.width); b.minH = 46 + text.height; }
    else {
      const icon = b.attrs.icon ? ICON + 10 : 0;
      b.minW = Math.max(icon ? 104 : 80, text.width + icon + 24);
      b.minH = Math.max(icon ? 58 : 42, text.height + 22);
      if (shape === "diamond") { b.minW = text.width * 1.5 + 40; b.minH = Math.max(70, text.height * 1.6 + 30); }
      if (shape === "cylinder") b.minH += 14;
    }
    b.minW = Math.max(b.minW, Number(b.attrs.width) || 0);
    b.minH = Math.max(b.minH, Number(b.attrs.height) || 0);
    return;
  }
  if (!isFlow(b)) {
    const inner = b.children[0];
    const pad = b.parent ? PAD : 0;
    const head = headHeight(b);
    const title = textWidth(b.label, FONT.head, true) + (b.notes.length ? textWidth(b.notes.join(" "), FONT.small) + 6 : 0) + (b.attrs.kind || b.attrs.icon ? 30 : 0);
    b.minW = Math.max((inner?.minW ?? 60) + pad * 2, head ? title + pad * 2 : 0);
    b.minH = (inner?.minH ?? 30) + (head || pad) + pad;
    return;
  }
  const g = gaps(b, arch);
  const [main, cross] = b.type === "row" ? (["minW", "minH"] as const) : (["minH", "minW"] as const);
  if (b.type === "column") {
    // rows with as many cards line up
    const rows = b.children.filter((c) => c.type === "row" && c.children.every((k) => k.type === "card" && !isPerson(k)));
    for (const n of new Set(rows.map((r) => r.children.length))) {
      const alike = rows.filter((r) => r.children.length === n || (r.children.length === 1 && r.attrs.align));
      if (alike.length < 2) continue;
      const widest = Math.max(...alike.flatMap((r) => r.children.map((k) => k.minW)));
      const apart = Array.from({ length: n - 1 }, (_, i) => Math.max(...alike.map((r) => gaps(r, arch)[i] ?? 0)));
      for (const r of alike) {
        for (const k of r.children) k.minW = widest;
        r.minW = widest * r.children.length + sum(apart.slice(0, r.children.length - 1));
        if (r.children.length === n && n > 1) r.attrs = { ...r.attrs, gap: String(Math.max(...apart)) };
      }
    }
    // a pile of cards is one width
    const cards = b.children.filter((c) => c.type === "card" && !isPerson(c) && c.attrs.shape !== "diamond");
    const widest = Math.max(0, ...cards.map((c) => c.minW));
    for (const c of cards) if (!c.attrs.width) c.minW = widest;
  }
  b[main] = sum(b.children.map((c) => c[main])) + sum(g);
  b[cross] = Math.max(0, ...b.children.map((c) => c[cross]));
}

/* ── places ── */

function place(b: Box, x: number, y: number, w: number, h: number, arch: Architecture) {
  Object.assign(b, { x, y, w, h });
  if (b.type === "card" || !b.children.length) return;
  if (!isFlow(b)) {
    const pad = b.parent ? PAD : 0;
    const head = headHeight(b) || pad;
    place(b.children[0], x + pad, y + head, w - pad * 2, h - head - pad, arch);
    return;
  }
  const row = b.type === "row";
  const [size, min, across] = row ? ([w, "minW", h] as const) : ([h, "minH", w] as const);
  const kids = b.children;
  const g = gaps(b, arch);
  const lengths = kids.map((c) => c[min]);
  let spare = Math.max(0, size - sum(lengths) - sum(g));

  const growing = kids.map(grows);
  if (growing.some(Boolean)) {
    const total = sum(lengths.filter((_, i) => growing[i]));
    growing.forEach((yes, i) => { if (yes) lengths[i] += (spare * kids[i][min]) / total; });
    spare = 0;
  } else if (row && spare > 0 && kids.length > 1) {
    // first alike, then a little wider, then further apart
    const cards = kids.map((c) => c.type === "card" && !isPerson(c) && !c.attrs.width);
    const widest = Math.max(...lengths.filter((_, i) => cards[i]), 0);
    const wish = lengths.map((l, i) => (cards[i] ? Math.min(widest * 1.12, l * 1.35) - l : 0)).map((v) => Math.max(0, v));
    const share = Math.min(1, (spare * 0.6) / Math.max(1, sum(wish)));
    wish.forEach((v, i) => { lengths[i] += v * share; spare -= v * share; });
  }
  const align = b.attrs.align;
  let at = row ? x : y;
  if (spare > 0) {
    if (kids.length === 1 || align) at += align === "start" ? 0 : align === "end" ? spare : spare / 2;
    else g.forEach((_, i) => { g[i] += spare / g.length; });
  }

  const tall = Math.max(0, ...kids.filter((c) => c.type === "card" && !isPerson(c)).map((c) => (row ? c.minH : c.minW)));
  kids.forEach((c, i) => {
    let other = row ? c.minH : c.minW;
    if (c.type !== "card") other = across;
    else if (!isPerson(c) && c.attrs.shape !== "diamond") other = Math.max(tall, other);
    const own = c.attrs.align;
    const off = own === "start" ? 0 : own === "end" ? across - other : (across - other) / 2;
    if (row) place(c, at, y + off, lengths[i], other, arch);
    else place(c, x + off, at, other, lengths[i], arch);
    at += lengths[i] + (g[i] ?? 0);
  });
}

const shift = (b: Box, dx: number, dy: number) => { b.x += dx; b.y += dy; for (const c of b.children) shift(c, dx, dy); };

/* Places every box, in about `width` when there is room to spread. */
export function layout(arch: Architecture, width = 0) {
  const { root, boxes } = arch;
  arrange(root, arch);
  measure(root, arch);
  const w = root.minW < width && root.minW > width * 0.55 ? width : root.minW;
  place(root, 0, 0, w, root.minH, arch);
  for (const b of boxes.values()) {
    const [under, beside] = [boxes.get(b.attrs.under), boxes.get(b.attrs.beside)];
    if (under) shift(b, under.x + under.w / 2 - b.x - b.w / 2, 0);
    if (beside) shift(b, 0, beside.y + beside.h / 2 - b.y - b.h / 2);
    const move = /^([+-]\d{1,3})([+-]\d{1,3})$/.exec(b.attrs.move || "");
    if (move) shift(b, Number(move[1]) * 8, Number(move[2]) * 8);
  }
}
