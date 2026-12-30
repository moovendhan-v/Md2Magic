/* Gives every box its place. Boxes stand in rows and columns: those that were
   written, or ones made from the way the lines go. */
import { runsWidth, textWidth, wrap } from "./text";
import { FONT, LINE, LOOKS, look, wear } from "./looks";
import type { Architecture, Box, Edge } from "./model";

export const ICON = 34;
const inner = () => (look.name ? 18 : 14); // inside a group
const TEXT_MAX = 138;    // where the text of a card breaks

/* What a kind of place looks like, as cloud diagrams usually show it. */
export const KINDS: Record<string, { color: string; style: string }> = {
  aws: { color: "#232f3e", style: "frame" },
  region: { color: "#0e8a93", style: "dashed" },
  vpc: { color: "#7c3aed", style: "frame" },
  public: { color: "#5b7a0c", style: "band" },
  private: { color: "#0e7a94", style: "band" },
};

export const isPerson = (b: Box) => !look.name && isDrawnPerson(b);
const isDrawnPerson = (b: Box) => b.attrs.shape === "person" || (!b.attrs.shape && /^(users?|people)$/.test(b.attrs.icon || ""));
export const isFlow = (b: Box) => b.type === "row" || b.type === "column";
export const groupStyle = (b: Box) => b.attrs.style || KINDS[b.attrs.kind]?.style || "panel";

/* How a card is built in this style. */
export type Build = "side" | "top" | "bare" | "plain" | "pill" | "circle" | "dot" | "text" | "diamond";
export function buildOf(b: Box): Build {
  if (b.attrs.shape === "text" || b.attrs.shape === "diamond") return b.attrs.shape;
  if (look.name && /^(start|end)$/.test(b.attrs.shape || (look.card === "plain" && !b.attrs.icon && !b.notes.length ? b.label.toLowerCase() : ""))) return "dot";
  return look.card !== "plain" && !b.attrs.icon ? "plain" : look.card;
}
/* Cards without a border: a picture, and its name below it. Lines go to the picture. */
export const PICTURE: Partial<Record<Build, number>> = { bare: 46, circle: 84, dot: 18 };
const WIDEST: Partial<Record<Build, number>> = { top: 124, bare: 112, circle: 136, pill: 112, plain: 150, dot: 90 };

export function cardText(b: Box) {
  if (look.name && buildOf(b) !== "side") {
    const max = Number(b.attrs.width) > 60 ? Number(b.attrs.width) - 24 : WIDEST[buildOf(b)] ?? TEXT_MAX;
    const label = wrap(b.label, FONT.label, max, true);
    const notes = b.notes.flatMap((n) => wrap(n, FONT.note, max));
    const width = Math.max(...label.map((l) => runsWidth(l, FONT.label)), ...notes.map((l) => runsWidth(l, FONT.note)), 0);
    return { label, notes, width, height: label.length * LINE.label + notes.length * LINE.note };
  }
  const max = Number(b.attrs.width) > 60 ? Number(b.attrs.width) - 24 - (b.attrs.icon && !isPerson(b) ? ICON + 10 : 0) : b.attrs.icon ? TEXT_MAX : TEXT_MAX + 70;
  const label = wrap(b.label, FONT.label, Math.max(max, 40), true);
  const notes = b.notes.flatMap((n) => wrap(n, FONT.note, Math.max(max, 40)));
  const width = Math.max(...label.map((l) => runsWidth(l, FONT.label)), ...notes.map((l) => runsWidth(l, FONT.note)), 0);
  return { label, notes, width, height: label.length * LINE.label + notes.length * LINE.note };
}

const named = (b: Box) => b.type === "group" && Boolean(b.parent && (b.label || b.notes.length));
export const isTop = (b: Box): boolean => { let p = b.parent; while (p && isFlow(p)) p = p.parent; return b.type === "group" && Boolean(p) && !p!.parent; };
/* A band has its name at its left, on a block of its colour. */
export const isBand = (b: Box) => look === LOOKS["colour-bands"] && named(b) && isTop(b) && b.parent!.type !== "row";
export const isLane = (b: Box) => look === LOOKS["swim-lanes"] && b.attrs.lane === "yes";
export const SIDE = 118;
export const headHeight = (b: Box) => (named(b) && !isBand(b) && !isLane(b) ? look.head : 0);
const sideWidth = (b: Box) => (isBand(b) ? SIDE : 0);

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

/* A long chain in rows that go there and back, on one grid. */
function snake(rows: Box[][], parent: Box, cells: number) {
  return flow("column", rows.map((r, i) => {
    const row = flow("row", i % 2 ? [...r].reverse() : r, parent);
    row.attrs = { cells: String(cells), from: String(i % 2 ? cells - r.length : 0) };
    return row;
  }), parent);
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
  const top = isTop(b);
  const right = look.name && !arch.said ? (b.parent ? !look.stack || !top : !(look.down && kids.some((c) => c.type === "group"))) : arch.direction === "right";
  if (!links.length && look.stack && top && kids.length <= 4) { b.children = [flow("column", kids, b)]; return; }
  if (!links.length && look.down && !b.parent) { b.children = [flow("column", kids, b)]; return; }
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
  const steps = found.map((l) => (l.length === 1 ? l[0] : flow(right ? "column" : "row", l, b)));
  if (look.snake && right && !arch.said && steps.length > look.snake + 1) {
    const rows = Array.from({ length: Math.ceil(steps.length / look.snake) }, (_, i) => steps.slice(i * look.snake!, (i + 1) * look.snake!));
    b.children = [snake(rows, b, look.snake)];
    return;
  }
  b.children = [flow(right ? "row" : "column", steps, b)];
  if (right) b.children[0].attrs = { own: "yes" };
}

/* Groups under one another whose boxes follow one path: on one grid, there and back. */
function together(root: Box, arch: Architecture) {
  const alike = (rows: Box[]) => { const gap = Math.max(...rows.flatMap((r) => gaps(r, arch))); for (const r of rows) r.attrs.gap = String(gap); };
  const single = (b: Box | undefined): Box | undefined => (b && isFlow(b) && b.children.length === 1 && isFlow(b.children[0]) ? single(b.children[0]) : b);
  let pile = single(root.children[0]);
  while (pile?.type === "row" && pile.children.length === 1) pile = single(pile.children[0]);
  const groups = pile?.type === "column" ? pile.children : [];
  const rows = groups.map((g) => single(g.children[0]));
  if (look === LOOKS["client-clean"] && groups.length > 1 && rows.every((r, i) => groups[i].type === "group" && r?.type === "row" && r.children.every((c) => c.type === "card" && !c.attrs.width))) {
    const cells = Math.max(...rows.map((r) => r!.children.length));
    for (const r of rows as Box[]) { const free = cells - r.children.length; r.attrs = { cells: String(cells), from: String(r.attrs.align === "end" ? free : r.attrs.align === "center" ? free / 2 : 0) }; }
    alike(rows as Box[]);
    return;
  }
  if (!look.snake || groups.length < 2 || rows.some((r) => r?.type !== "row" || !r.attrs.own)) return;
  const cells = Math.max(...rows.map((r) => r!.children.length));
  (rows as Box[]).forEach((r, i) => {
    if (i % 2) r.children.reverse();
    r.attrs = { cells: String(cells), from: String(i % 2 ? cells - r.children.length : 0) };
  });
  alike(rows as Box[]);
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
  return (rooms.length ? Math.min(...rooms) : 0) + (b.type === "group" ? (side === "top" && headHeight(b)) || inner() : 0) + (side === "left" ? sideWidth(b) : 0);
}

/* The room between two neighbours: enough for what is written on the lines between them. */
function gapOf(a: Box, b: Box, along: "x" | "y", arch: Architecture) {
  const TIGHT = look.gap; // with no line between them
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

/* The least size of a card in a named style. */
function sizeOf(b: Box) {
  const build = buildOf(b);
  const text = cardText(b);
  const picture = PICTURE[build];
  if (picture) return [Math.max(picture, text.width), picture + 7 + text.height + (b.attrs.badge ? 12 : 0)];
  if (build === "text") return [text.width, text.height];
  if (build === "diamond") return [text.width * 1.5 + 44, Math.max(70, text.height * 1.6 + 32)];
  if (build === "side") return [Math.max(112, text.width + ICON + 34), Math.max(56, text.height + 22)];
  if (build === "top") return [Math.max(104, text.width + 26), text.height + 58];
  if (build === "pill") return [text.width + 74, Math.max(46, text.height + 20)];
  return [Math.max(84, text.width + 30), Math.max(look.card === "pill" ? 46 : 40, text.height + 22)];
}

/* Cards of one kind are one size. */
function evenly(arch: Architecture) {
  const cards = [...arch.boxes.values()].filter((b) => b.type === "card");
  for (const b of cards) [b.minW, b.minH] = sizeOf(b);
  if (look.even) for (const build of new Set(cards.map(buildOf))) {
    if (build === "text" || build === "diamond" || build === "dot") continue;
    const alike = cards.filter((b) => buildOf(b) === build);
    const [w, h] = [Math.max(...alike.map((b) => b.minW)), Math.max(...alike.map((b) => b.minH))];
    for (const b of alike) { b.minW = w; b.minH = h; }
  }
  for (const b of cards) {
    b.minW = Number(b.attrs.width) || b.minW;
    b.minH = Math.max(b.minH, Number(b.attrs.height) || 0) + (b.attrs.shape === "cylinder" ? 12 : 0);
  }
}

function measure(b: Box, arch: Architecture) {
  for (const c of b.children) measure(c, arch);
  if (b.type === "card") {
    if (look.name) return;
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
    const first = b.children[0];
    const pad = b.parent ? inner() : 0;
    const head = headHeight(b);
    const title = textWidth(b.label, FONT.head, true) + (b.notes.length ? textWidth(b.notes.join(" "), FONT.small) + 6 : 0) + (b.attrs.kind || b.attrs.icon ? 30 : 0);
    b.minW = Math.max((first?.minW ?? 60) + pad * 2, head ? title + pad * 2 + (look.name ? 24 : 0) : 0) + sideWidth(b);
    b.minH = (first?.minH ?? 30) + (head || pad) + pad;
    return;
  }
  const g = gaps(b, arch);
  const [main, cross] = b.type === "row" ? (["minW", "minH"] as const) : (["minH", "minW"] as const);
  if (b.attrs.cells) {
    const n = Number(b.attrs.cells);
    b.minW = Math.max(...b.children.map((c) => c.minW)) * n + Math.max(look.gap, ...g) * (n - 1);
    b.minH = Math.max(...b.children.map((c) => c.minH));
    return;
  }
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
    const pad = b.parent ? inner() : 0;
    const head = headHeight(b) || pad;
    const side = sideWidth(b);
    place(b.children[0], x + pad + side, y + head, w - pad * 2 - side, h - head - pad, arch);
    return;
  }
  if (b.attrs.cells) {
    const gap = Math.max(look.gap, ...gaps(b, arch));
    const cell = (w - gap * (Number(b.attrs.cells) - 1)) / Number(b.attrs.cells);
    b.children.forEach((c, i) => {
      const [cw, ch] = c.type === "card" ? [c.minW, c.minH] : [cell, h];
      place(c, x + (i + Number(b.attrs.from)) * (cell + gap) + (cell - cw) / 2, y + (h - ch) / 2, cw, ch, arch);
    });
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
    const cards = kids.map((c) => c.type === "card" && !isPerson(c) && !c.attrs.width && !look.even && !PICTURE[buildOf(c)]);
    const widest = Math.max(...lengths.filter((_, i) => cards[i]), 0);
    const wish = lengths.map((l, i) => (cards[i] ? Math.min(widest * 1.12, l * 1.35) - l : 0)).map((v) => Math.max(0, v));
    const share = Math.min(1, (spare * 0.6) / Math.max(1, sum(wish)));
    wish.forEach((v, i) => { lengths[i] += v * share; spare -= v * share; });
  }
  const align = b.attrs.align || (row && look === LOOKS["colour-bands"] ? "center" : "");
  let at = row ? x : y;
  if (spare > 0) {
    if (kids.length === 1 || align) at += align === "start" ? 0 : align === "end" ? spare : spare / 2;
    else g.forEach((_, i) => { g[i] += spare / g.length; });
  }

  const tall = Math.max(0, ...kids.filter((c) => c.type === "card" && !isPerson(c) && !(look.name && (buildOf(c) === "diamond" || PICTURE[buildOf(c)]))).map((c) => (row ? c.minH : c.minW)));
  kids.forEach((c, i) => {
    let other = row ? c.minH : c.minW;
    if (c.type !== "card") other = across;
    else if (!isPerson(c) && c.attrs.shape !== "diamond" && !(look.name && PICTURE[buildOf(c)])) other = Math.max(tall, other);
    const own = c.attrs.align;
    const off = own === "start" ? 0 : own === "end" ? across - other : (across - other) / 2;
    if (row) place(c, at, y + off, lengths[i], other, arch);
    else place(c, x + off, at, other, lengths[i], arch);
    at += lengths[i] + (g[i] ?? 0);
  });
}

const shift = (b: Box, dx: number, dy: number) => { b.x += dx; b.y += dy; for (const c of b.children) shift(c, dx, dy); };

/* ── swim lanes: one row for each group, one path from left to right through all of them ── */

function lanes(arch: Architecture, room: number) {
  const { root, boxes, edges } = arch;
  if (!root.children.length || root.children.some((c) => c.type !== "group")) return false;
  const deep = (b: Box): Box[] => (b.type === "card" ? [b] : b.children.flatMap(deep));
  const rows = root.children.map(deep);
  const cards = rows.flat();
  const laneOf = new Map(rows.flatMap((r, i) => r.map((b) => [b, i] as const)));
  const links = edges.map((e) => [cards.indexOf(boxes.get(e.from)!), cards.indexOf(boxes.get(e.to)!)] as [number, number]).filter(([a, b]) => a >= 0 && b >= 0 && a !== b);
  const column = new Map<number, number>();
  const taken = (lane: number, at: number) => cards.some((b, i) => laneOf.get(b) === lane && column.get(i) === at);
  for (const i of layers(cards, links).flat()) {
    const lane = laneOf.get(cards[i])!;
    let at = 0;
    for (const [from] of links.filter(([a, b]) => b === i && column.has(a))) {
      const [there, before] = [laneOf.get(cards[from])!, column.get(from)!];
      // under or above the step before, when nothing is in between
      const between = rows.some((_, l) => l > Math.min(lane, there) && l < Math.max(lane, there) && taken(l, before));
      at = Math.max(at, there === lane || between ? before + 1 : before);
    }
    while (taken(lane, at)) at++;
    column.set(i, at);
  }
  const count = Math.max(...column.values()) + 1;
  const list = Array.from({ length: count }, (_, i) => i);
  const wide = list.map((c) => Math.max(40, ...cards.filter((_, i) => column.get(i) === c).map((b) => b.minW)));
  const apart = list.slice(1).map((c) => Math.max(look.gap, ...edges.filter((e) => {
    const [a, b] = [e.from, e.to].map((id) => column.get(cards.indexOf(boxes.get(id)!)) ?? -9);
    return Math.min(a, b) < c && Math.max(a, b) >= c;
  }).map((e) => Math.max(e.steps.length ? stepWidth(e) + 30 : 0, e.label ? textWidth(e.label, FONT.small, true) + 30 : 0))));
  const strip = 36;
  const least = strip + 48 + sum(wide) + sum(apart);
  const w = least < room && least > room * 0.5 ? room : least;
  if (apart.length) apart.forEach((_, i) => { apart[i] += (w - least) / apart.length; });
  let y = 0;
  root.children.forEach((g, l) => {
    const h = Math.max(74, textWidth(g.label, FONT.head, true) + 24, ...rows[l].map((b) => b.minH + 40));
    Object.assign(g, { x: 0, y, w, h, attrs: { ...g.attrs, lane: "yes" } });
    for (const b of rows[l]) {
      const c = column.get(cards.indexOf(b))!;
      const x = strip + 24 + sum(wide.slice(0, c)) + sum(apart.slice(0, c)) + (wide[c] - b.minW) / 2;
      const dot = PICTURE[buildOf(b)];
      // the picture stands on the line, and its name below
      Object.assign(b, { x, y: y + h / 2 - (dot ? dot / 2 : b.minH / 2), w: b.minW, h: b.minH });
    }
    y += h;
  });
  Object.assign(root, { x: 0, y: 0, w, h: y });
  return true;
}

/* Places every box, in about `width` when there is room to spread. */
export function layout(arch: Architecture, width = 0) {
  const { root, boxes } = arch;
  wear(arch.style);
  if (look.name) evenly(arch);
  if (look === LOOKS["swim-lanes"] && lanes(arch, width)) return;
  arrange(root, arch);
  together(root, arch);
  measure(root, arch);
  const w = root.minW < width && root.minW > width * 0.55 ? width : root.minW;
  place(root, 0, 0, w, root.minH, arch);
  for (const b of boxes.values()) {
    const [under, beside] = [boxes.get(b.attrs.under), boxes.get(b.attrs.beside)];
    const line = (dx: number, dy: number) => {
      shift(b, dx, dy);
      // a style may have put the boxes in other places, where this would lay one on another
      if (look.name && [...boxes.values()].some((c) => c !== b && c.type === "card" && b.type === "card" && b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h)) shift(b, -dx, -dy);
    };
    if (under) line(under.x + under.w / 2 - b.x - b.w / 2, 0);
    if (beside) line(0, beside.y + beside.h / 2 - b.y - b.h / 2);
    const move = /^([+-]\d{1,3})([+-]\d{1,3})$/.exec(b.attrs.move || "");
    if (move) shift(b, Number(move[1]) * 8, Number(move[2]) * 8);
  }
}
