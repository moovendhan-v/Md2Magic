/* Finds the way of each line: straight where two boxes face each other, otherwise
   along right angles, around other boxes and beside lines that are already there. */
import { buildOf, headHeight, isPerson, PICTURE } from "./layout";
import { FONT, look } from "./looks";
import { textWidth } from "./text";
import type { Architecture, Box, Edge } from "./parse";

export type Point = [x: number, y: number];
export interface Way { edge: Edge; points: Point[] }
interface Rect { x: number; y: number; w: number; h: number }
interface Segment { a: Point; b: Point; way: Way }

const KEEP = 11; // how near a line may come to a box
const DIRS: Point[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

const inside = (px: number, py: number, r: Rect, by = 0) => px > r.x - by && px < r.x + r.w + by && py > r.y - by && py < r.y + r.h + by;
const crosses = (a: Point, b: Point, r: Rect, by = 0) =>
  Math.min(a[0], b[0]) < r.x + r.w + by && Math.max(a[0], b[0]) > r.x - by && Math.min(a[1], b[1]) < r.y + r.h + by && Math.max(a[1], b[1]) > r.y - by;

/* People have no border, so lines end at the drawing and not at the text below it. */
const pictureOf = (b: Box) => (look.name && b.type === "card" ? PICTURE[buildOf(b)] ?? 0 : 0);
const bodyOf = (b: Box): Rect => {
  const size = pictureOf(b);
  if (size) return { x: b.x + (b.w - size) / 2, y: b.y, w: size, h: size };
  return isPerson(b) ? { x: b.x + b.w / 2 - 26, y: b.y - 2, w: 52, h: 44 } : b;
};
/* From above and below, the name under a picture belongs to it. */
const standing = (b: Box): Rect => (pictureOf(b) ? { ...bodyOf(b), h: b.h + 2 } : bodyOf(b));

/* What is drawn of a card: all of it, or a picture and the name below it. */
export const drawnOf = (b: Box): Rect[] => (pictureOf(b) ? [bodyOf(b), { x: b.x, y: b.y + pictureOf(b), w: b.w, h: b.h - pictureOf(b) }] : [b]);

/* Lines meet a diamond at its corners. */
const pointed = (b: Box) => b.attrs.shape === "diamond";

interface Port { at: Point; dir: number; cost: number; far: number }

function portsOf(b: Box, wanted?: string): Port[] {
  const r = bodyOf(b);
  const out: Port[] = [];
  const person = isPerson(b);
  const picture = pictureOf(b);
  const whole = standing(b);
  const side = (name: string, dir: number, at: (t: number) => Point, low: string, high: string) => {
    for (const [t, label, cost] of [[0.5, name, 0], [0.26, `${name}-${low}`, 14], [0.74, `${name}-${high}`, 14]] as const) {
      if (wanted ? wanted === label : !(person && (t !== 0.5 || dir === 1)) && !((pointed(b) || (picture && picture < 60)) && t !== 0.5)) out.push({
        at: at(t), dir, cost: cost + (picture ? [0, 60, 0, 30][dir] : 0),
        // past the name below a picture
        far: picture && dir % 2 === 0 ? Math.max(KEEP + 1, Math.round((b.w - r.w) / 2 + 7)) : KEEP + 1,
      });
    }
  };
  side("right", 0, (t) => [r.x + r.w, r.y + r.h * t], "top", "bottom");
  side("bottom", 1, (t) => [r.x + r.w * t, whole.y + whole.h], "left", "right");
  side("left", 2, (t) => [r.x, r.y + r.h * t], "top", "bottom");
  side("top", 3, (t) => [r.x + r.w * t, r.y], "left", "right");
  return out;
}

/* Two lines that leave one place together, as a tree does. */
const together = (a: Edge, b: Edge) => a.from === b.from && !a.both && !b.both && a.dashed === b.dashed && a.color === b.color;

const parallel = (s: Segment, a: Point, b: Point, near: number) => {
  const vertical = a[0] === b[0];
  if (vertical !== (s.a[0] === s.b[0])) return 0;
  const [i, j] = vertical ? [0, 1] : [1, 0];
  if (Math.abs(s.a[i] - a[i]) >= near) return 0;
  return Math.max(0, Math.min(Math.max(s.a[j], s.b[j]), Math.max(a[j], b[j])) - Math.max(Math.min(s.a[j], s.b[j]), Math.min(a[j], b[j])));
};
const crossing = (s: Segment, a: Point, b: Point) => {
  const vertical = a[0] === b[0];
  if (vertical === (s.a[0] === s.b[0])) return false;
  const [v1, v2, h1, h2] = vertical ? [a, b, s.a, s.b] : [s.a, s.b, a, b];
  return v1[0] > Math.min(h1[0], h2[0]) + 0.5 && v1[0] < Math.max(h1[0], h2[0]) - 0.5 && h1[1] > Math.min(v1[1], v2[1]) + 0.5 && h1[1] < Math.max(v1[1], v2[1]) - 0.5;
};

/* The names of groups, which are written at their top. */
const headsOf = (groups: Box[]): Rect[] => groups.filter(headHeight).map((g) => ({
  x: g.x, y: g.y, h: 26,
  w: Math.min(g.w, 24 + (g.attrs.kind || g.attrs.icon ? 26 : 0) + textWidth(g.label, FONT.head, true) + textWidth(g.notes.join(" "), FONT.small)),
}));

export function route(arch: Architecture): Way[] {
  const all = [...arch.boxes.values()];
  const cards = all.filter((b) => b.type === "card");
  const groups = all.filter((b) => b.type === "group");
  const heads = headsOf(groups);
  const segments: Segment[] = [];
  const ways = new Map<Edge, Way>();
  const keep = (edge: Edge, points: Point[]) => {
    const way = { edge, points };
    ways.set(edge, way);
    points.slice(1).forEach((b, i) => segments.push({ a: points[i], b, way }));
  };
  const within = (b: Box, g: Box): boolean => b === g || Boolean(b.parent && within(b.parent, g));
  const known = arch.edges.filter((e) => e.from !== e.to && arch.boxes.has(e.from) && arch.boxes.has(e.to));

  /* ── straight ones ── */
  const later: Edge[] = [];
  for (const edge of known) {
    const [from, to] = [arch.boxes.get(edge.from)!, arch.boxes.get(edge.to)!];
    let found: Point[] | undefined;
    const plain = (s?: string) => !s || /^(right|left|top|bottom)$/.test(s);
    if (plain(edge.fromAt) && plain(edge.toAt)) {
      for (const across of [true, false]) {
        const [a, b] = across ? [bodyOf(from), bodyOf(to)] : [standing(from), standing(to)];
        const [p, l, q, m] = across ? (["x", "w", "y", "h"] as const) : (["y", "h", "x", "w"] as const);
        const forward = a[p] + a[l] <= b[p];
        if (!forward && b[p] + b[l] > a[p]) continue;
        const sides = across ? (forward ? ["right", "left"] : ["left", "right"]) : forward ? ["bottom", "top"] : ["top", "bottom"];
        if ((edge.fromAt && edge.fromAt !== sides[0]) || (edge.toAt && edge.toAt !== sides[1])) continue;
        const lo = Math.max(a[q], b[q]) + 10;
        const hi = Math.min(a[q] + a[m], b[q] + b[m]) - 10;
        if (hi < lo) continue;
        const small = a[m] <= b[m] ? a : b;
        const big = small === a ? b : a;
        const start = forward ? a[p] + a[l] : a[p];
        const end = forward ? b[p] : b[p] + b[l];
        const tries = [small[q] + small[m] / 2, big[q] + big[m] / 2, (lo + hi) / 2, lo + (hi - lo) * 0.25, lo + (hi - lo) * 0.75].filter((c) => c >= lo && c <= hi)
          .filter((c) => [from, to].every((k) => !(pointed(k) || (pictureOf(k) && !across)) || Math.abs(c - k[q] - k[m] / 2) < 1));
        // rather not through the name of a group
        const clear = (c: number) => { const [s, t]: Point[] = across ? [[start, c], [end, c]] : [[c, start], [c, end]]; return !heads.some((h) => crosses(s, t, h, 3)); };
        for (const c of [...tries.filter(clear), ...tries.filter((t) => !clear(t))]) {
          const [s, t]: Point[] = across ? [[start, c], [end, c]] : [[c, start], [c, end]];
          if (cards.some((k) => k !== from && k !== to && crosses(s, t, pictureOf(k) ? k : bodyOf(k), 5))) continue;
          if (segments.some((o) => parallel(o, s, t, 14) > 0)) continue;
          found = [s, t];
          break;
        }
        if (found) break;
      }
    }
    if (found) keep(edge, found);
    else later.push(edge);
  }

  /* ── the others, short ones first ── */
  const centre = (id: string) => { const r = arch.boxes.get(id)!; return [r.x + r.w / 2, r.y + r.h / 2]; };
  const far = (e: Edge) => { const [a, b] = [centre(e.from), centre(e.to)]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); };
  later.sort((a, b) => far(a) - far(b));
  const names = (e: Edge) => [e.from, e.to].map((id) => arch.boxes.get(id)!);

  const lines = (axis: 0 | 1) => {
    const [p, l] = axis ? (["y", "h"] as const) : (["x", "w"] as const);
    const edges = all.flatMap((b) => { const r = bodyOf(b); return [r[p] - KEEP - 1, r[p] + r[l] + KEEP + 1, ...(pictureOf(b) ? [b[p] - KEEP - 1, b[p] + b[l] + KEEP + 3] : [])]; });
    const sorted = [...new Set(edges.map((v) => Math.round(v)))].sort((x, y) => x - y);
    // and half way between them, where a line looks best
    return [...sorted, ...sorted.slice(1).map((v, i) => Math.round((v + sorted[i]) / 2))];
  };
  const [baseX, baseY] = [lines(0), lines(1)];

  for (const edge of later) {
    const strange = groups.filter((g) => !names(edge).some((b) => within(b, g)));
    const family = known.filter((e) => together(e, edge)).map((e) => bodyOf(arch.boxes.get(e.to)!));
    const [from, to] = [arch.boxes.get(edge.from)!, arch.boxes.get(edge.to)!];
    const [starts, ends] = [portsOf(from, edge.fromAt), portsOf(to, edge.toAt)];
    const others = cards.filter((c) => !(from.type === "group" && within(c, from)) && !(to.type === "group" && within(c, to)));
    const used = (p: Port) => segments.some((s) => [s.a, s.b].some((q) => Math.abs(q[0] - p.at[0]) + Math.abs(q[1] - p.at[1]) < 12) && !together(s.way.edge, edge)) ? 70 : 0;
    // branches of one tree start from the middle of the side that most of them are on
    const own = pictureOf(from) ? from : bodyOf(from);
    const sides = [
      family.filter((r) => r.x >= own.x + own.w).length, family.filter((r) => r.y >= own.y + own.h).length + 0.5,
      family.filter((r) => r.x + r.w <= own.x).length, family.filter((r) => r.y + r.h <= own.y).length + 0.5,
    ];
    const goal = bodyOf(to);
    const trunk = sides.indexOf(Math.max(...sides));
    const astray = (p: Port) => (family.length > 1 && (p.dir !== trunk || p.cost) ? 500 : 0);
    const out = (p: Port): Point => [p.at[0] + DIRS[p.dir][0] * p.far, p.at[1] + DIRS[p.dir][1] * p.far];
    const round = (list: number[]) => [...new Set(list)].sort((x, y) => x - y);
    const xs = round([...baseX, ...[...starts, ...ends].map((p) => out(p)[0])]);
    const ys = round([...baseY, ...[...starts, ...ends].map((p) => out(p)[1])]);
    const W = xs.length;
    const key = (i: number, j: number, d: number) => (j * W + i) * 4 + d;
    const best = new Map<number, number>();
    const cameFrom = new Map<number, number>();
    const startOf = new Map<number, Port>();
    const goals = new Map<number, Port>();
    for (const p of ends) { const o = out(p); goals.set(key(xs.indexOf(o[0]), ys.indexOf(o[1]), (p.dir + 2) % 4), p); }

    // a heap of [cost, state]
    const heap: [number, number][] = [];
    const push = (item: [number, number]) => {
      let i = heap.push(item) - 1;
      while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const up = (i - 1) >> 1; [heap[up], heap[i]] = [heap[i], heap[up]]; i = up; }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop()!;
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ;) {
          const [l, r] = [2 * i + 1, 2 * i + 2];
          const small = r < heap.length && heap[r][0] < heap[l][0] ? r : l;
          if (small >= heap.length || heap[small][0] >= heap[i][0]) break;
          [heap[small], heap[i]] = [heap[i], heap[small]];
          i = small;
        }
      }
      return top;
    };
    // what no line runs through, and how far it keeps away: worked out once, since this is asked very often
    const walls = others.flatMap((c): [Rect, number][] => {
      const size = pictureOf(c);
      return [[bodyOf(c), KEEP], ...(isPerson(c) ? [[c, 4] as [Rect, number]] : []), ...(size ? [[{ x: c.x, y: c.y + size, w: c.w, h: c.h - size }, 4] as [Rect, number]] : [])];
    });
    const costOf = (a: Point, b: Point) => {
      const length = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
      const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (walls.some(([r, by]) => inside(mid[0], mid[1], r, by))) return Infinity;
      let cost = length;
      for (const s of segments) {
        const same = together(s.way.edge, edge);
        const beside = parallel(s, a, b, same ? 1 : 10);
        if (beside) cost += same ? -beside * 0.6 : 40 + beside * 4;
        else if (same) cost += parallel(s, a, b, 10) * 4;
        if (!same && crossing(s, a, b)) cost += 26;
      }
      for (const h of heads) if (crosses(a, b, h)) cost += 60;
      // a tree branches close to where it starts
      if (family.length > 1 && (a[1] === b[1]) === (trunk % 2 === 1)) cost += Math.min(40, trunk % 2 ? Math.abs(a[1] - (trunk === 1 ? own.y + own.h : own.y)) : Math.abs(a[0] - (trunk === 0 ? own.x + own.w : own.x))) * 0.8;
      // and leaves each branch room for its number and its arrow
      if (family.length > 1 && (a[1] === b[1]) === (trunk % 2 === 1)) {
        const left = trunk % 2 ? (trunk === 1 ? goal.y - a[1] : a[1] - goal.y - goal.h) : trunk === 0 ? goal.x - a[0] : a[0] - goal.x - goal.w;
        if (left < 34) cost += Math.min(34, 34 - left) * 2;
      }
      for (const g of strange) if (inside(mid[0], mid[1], g)) cost += length * 0.35;
      // along the border of a group it could be taken for the border
      for (const g of groups) {
        if (a[0] === b[0] ? Math.min(Math.abs(g.x - a[0]), Math.abs(g.x + g.w - a[0])) < 5 : Math.min(Math.abs(g.y - a[1]), Math.abs(g.y + g.h - a[1])) < 5) cost += length;
      }
      return Math.max(cost, length * 0.4);
    };

    const priced = new Map<number, number>();
    const startCost = (p: Port) => p.cost + used(p) + astray(p);
    for (const p of starts) {
      const o = out(p);
      const s = key(xs.indexOf(o[0]), ys.indexOf(o[1]), p.dir);
      const c = startCost(p);
      if (c < (best.get(s) ?? Infinity)) { best.set(s, c); startOf.set(s, p); push([c, s]); }
    }
    let finish: { cost: number; state: number; port: Port } | undefined;
    const seen = new Set<number>();
    while (heap.length) {
      const [cost, state] = pop();
      if (finish && cost >= finish.cost) break;
      if (seen.has(state)) continue;
      seen.add(state);
      const port = goals.get(state);
      if (port) {
        const total = cost + port.cost + used(port);
        if (!finish || total < finish.cost) finish = { cost: total, state, port };
      }
      const d = state % 4;
      const i = (state >> 2) % W;
      const j = ((state >> 2) - i) / W;
      for (const turn of [0, 1, 3]) {
        const nd = (d + turn) % 4;
        const [ni, nj] = [i + DIRS[nd][0], j + DIRS[nd][1]];
        if (ni < 0 || nj < 0 || ni >= W || nj >= ys.length) continue;
        // the same piece is looked at from several sides
        const piece = (Math.min(j, nj) * W + Math.min(i, ni)) * 2 + (nd % 2);
        let step = priced.get(piece);
        if (step === undefined) priced.set(piece, (step = costOf([xs[i], ys[j]], [xs[ni], ys[nj]])));
        if (step === Infinity) continue;
        const next = key(ni, nj, nd);
        const total = cost + step + (turn ? 32 : 0);
        if (total < (best.get(next) ?? Infinity)) { best.set(next, total); cameFrom.set(next, state); push([total, next]); }
      }
    }
    if (!finish) continue; // no way at all: rather no line than one through a box
    const path: Point[] = [finish.port.at];
    let state: number | undefined = finish.state;
    let first = state;
    while (state !== undefined) {
      const i = (state >> 2) % W;
      path.push([xs[i], ys[((state >> 2) - i) / W]]);
      first = state;
      state = startOf.has(state) && best.get(state) === startCost(startOf.get(state)!) ? undefined : cameFrom.get(state);
    }
    path.push(startOf.get(first)!.at);
    path.reverse();
    // only the corners
    keep(edge, path.filter((p, n) => {
      const [a, b] = [path[n - 1], path[n + 1]];
      return !a || !b || !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
    }));
  }
  return known.flatMap((e) => ways.get(e) ?? []);
}

export interface Place { at: Point; vertical: boolean }

/* Where the numbers and names of all lines stand. One that would cover another, or the name of a group, slides along its line. */
export function markPlaces(arch: Architecture, ways: Way[]): Map<Way, Place> {
  const heads = headsOf([...arch.boxes.values()].filter((b) => b.type === "group"));
  const places = new Map<Way, Place>();
  const taken: Rect[] = [];
  for (const way of ways) {
    const { steps, label } = way.edge;
    if (!steps.length && !label) continue;
    const place = markPlace(way, ways, taken, heads);
    places.set(way, place);
    const [x, y] = place.at;
    if (steps.length) taken.push({ x: x - 10 * steps.length, y: y - 10, w: 20 * steps.length, h: 20 });
  }
  return places;
}

/* Where the number or the name of a line stands: the middle of its longest piece that it has for itself. */
function markPlace(way: Way, ways: Way[], taken: Rect[], heads: Rect[]): Place {
  const branch = ways.some((w) => w !== way && together(w.edge, way.edge));
  let best = { at: way.points[0], vertical: false, score: -Infinity };
  way.points.slice(1).forEach((b, i) => {
    const a = way.points[i];
    const vertical = a[0] === b[0];
    const j = vertical ? 1 : 0;
    let parts: [number, number][] = [[Math.min(a[j], b[j]), Math.max(a[j], b[j])]];
    for (const other of ways) {
      if (other === way) continue;
      other.points.slice(1).forEach((d, n) => {
        const c = other.points[n];
        const s = { a: c, b: d, way: other };
        const [lo, hi] = [Math.min(c[j], d[j]), Math.max(c[j], d[j])];
        if (parallel(s, a, b, 3)) parts = parts.flatMap(([x, y]) => [[x, Math.min(y, lo)], [Math.max(x, hi), y]] as [number, number][]).filter(([x, y]) => y - x > 1);
        // not on top of a line that goes across
        else if (crossing(s, a, b)) { const at = c[1 - j] === d[1 - j] ? c[j] : 0; if (at) parts = parts.flatMap(([x, y]) => (at > x && at < y ? [[x, at], [at, y]] : [[x, y]]) as [number, number][]); }
      });
    }
    for (const [lo, hi] of parts) {
      const mid = (lo + hi) / 2;
      const good = hi - lo + (i === way.points.length - 2 ? (branch && hi - lo > 34 ? 1000 : 12) : 0);
      for (let off = 0; off === 0 || off < (hi - lo) / 2 - 16; off += 13) for (const c of off ? [mid - off, mid + off] : [mid]) {
        const at: Point = vertical ? [a[0], c] : [c, a[1]];
        const covers = (r: Rect) => inside(at[0], at[1], r, 11);
        const score = good - off - (taken.some(covers) ? 3000 : 0) - (heads.some(covers) ? 1500 : 0);
        if (score > best.score) best = { at, vertical, score };
      }
    }
  });
  return best;
}
