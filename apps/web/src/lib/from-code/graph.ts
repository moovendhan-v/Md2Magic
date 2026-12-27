/**
 * What was found in someone's files: boxes, the frames around them, and arrows. Each reader makes one, and `write.ts`
 * turns it into Markdown. Values from the files never get in here, only names and kinds of things.
 */
export interface Box {
  id: string;
  name: string;
  /** What it is, under its name: `Deployment`, `SQS queue`. Boxes of one kind can be drawn as one. */
  kind: string;
  /** More about it: the image, the number of copies. */
  about?: string;
  icon: string;
  /** The frame it is in. */
  parent?: string;
  /** Stands for something outside of the files, and is never left out. */
  outside?: boolean;
}
export interface Frame { id: string; name: string; icon?: string; parent?: string }
export interface Arrow { from: string; to: string; label?: string; dashed?: boolean }
export interface Graph {
  /** `Docker Compose`, `Kubernetes`, `Terraform`. */
  of: string;
  /** The name that the files give to the whole. */
  name?: string;
  boxes: Box[];
  frames: Frame[];
  arrows: Arrow[];
  /** Said about the whole, first. */
  summary: string;
  /** Facts that an arrow can't show, in whole sentences. */
  notes: string[];
  /** What is in the files and not in the drawing, in whole sentences. */
  left: string[];
}

/** More than this is hard to read on one screen. */
export const MOST_BOXES = 25;
const MOST_ARROWS = 45;

/** Text from a file as a name: nothing that Markdown, HTML or the diagram's language gives a meaning. */
export const clean = (text: unknown, most = 60): string => {
  const plain = String(text ?? "").replace(/[^\p{L}\p{N} _.,:+()/-]+/gu, " ").replace(/\/{2,}/g, "/").replace(/-{2,}/g, "-").replace(/\s+/g, " ").trim();
  return plain.length > most ? `${plain.slice(0, most - 1).trimEnd()}…` : plain;
};

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const list = (items: string[], most = 6, more = "more"): string => {
  const some = items.length > most ? [...items.slice(0, most), `${items.length - most} ${more}`] : items;
  return some.length < 2 ? (some[0] ?? "") : `${some.slice(0, -1).join(", ")} and ${some.at(-1)}`;
};

/** Hands out ids that md2arch reads, one for each key: its first word, or all of it when that is taken. */
export function ids() {
  // Words that begin a line of another kind.
  const taken = new Set(["group", "entity", "diagram", "title", "direction"]);
  const given = new Map<string, string>();
  return (key: string): string => {
    const old = given.get(key);
    if (old) return old;
    const word = (text: string) => text.replace(/\W+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60).replace(/^(?![A-Za-z])/, "n_");
    const base = word(key);
    let id = word(key.split(" ")[0]);
    if (taken.has(id.toLowerCase())) id = base;
    for (let i = 2; taken.has(id.toLowerCase()); i++) id = `${base}_${i}`;
    taken.add(id.toLowerCase());
    given.set(key, id);
    return id;
  };
}

/** One arrow between two boxes, however often the files say it. The first words for it stay. */
export function arrows() {
  const all = new Map<string, Arrow>();
  return {
    all: () => [...all.values()],
    has: (from: string, to: string) => all.has(`${from} ${to}`),
    add(from: string, to: string, more: Omit<Arrow, "from" | "to"> = {}) {
      if (from === to) return;
      const old = all.get(`${from} ${to}`);
      if (!old) all.set(`${from} ${to}`, { from, to, ...more });
      else {
        old.label ??= more.label;
        if (!more.dashed) old.dashed = false;
      }
    },
  };
}

/** Everything drawn as one box takes over the arrows of its parts. */
function join(g: Graph, parts: Box[], as: Box): Graph {
  const gone = new Set(parts.map((b) => b.id));
  const to = (id: string) => (gone.has(id) ? as.id : id);
  const kept = arrows();
  for (const a of g.arrows) kept.add(to(a.from), to(a.to), { label: a.label, dashed: a.dashed });
  let placed = false;
  return {
    ...g,
    arrows: kept.all(),
    boxes: g.boxes.flatMap((b) => {
      if (!gone.has(b.id)) return [b];
      if (placed) return [];
      placed = true;
      return [as];
    }),
  };
}

/** Frames with nothing in them would be empty rectangles. */
export function withoutEmpty(g: Graph): Graph {
  let frames = g.frames;
  for (;;) {
    const used = new Set([...g.boxes.map((b) => b.parent), ...frames.map((f) => f.parent)]);
    const next = frames.filter((f) => used.has(f.id));
    if (next.length === frames.length) return { ...g, frames };
    frames = next;
  }
}

/**
 * Makes a large graph readable, and says what it did. Alike boxes with the same neighbours become one, and after that
 * those with the fewest arrows are left out.
 */
export function readable(start: Graph): Graph {
  let g = withoutEmpty(start);
  const together: string[] = [];
  if (g.boxes.length > MOST_BOXES) {
    const alike = new Map<string, Box[]>();
    const near = new Map<string, string[]>(g.boxes.map((b) => [b.id, []]));
    for (const a of g.arrows) {
      near.get(a.from)?.push(`>${a.to}`);
      near.get(a.to)?.push(`<${a.from}`);
    }
    for (const b of g.boxes) {
      if (b.outside) continue;
      const key = JSON.stringify([b.kind, b.icon, b.parent, near.get(b.id)!.sort()]);
      alike.set(key, [...(alike.get(key) ?? []), b]);
    }
    for (const parts of [...alike.values()].filter((p) => p.length > 1).sort((a, b) => b.length - a.length)) {
      if (g.boxes.length <= MOST_BOXES) break;
      g = join(g, parts, { ...parts[0], name: `${parts.length} × ${parts[0].kind}`, kind: list(parts.map((p) => p.name), 3), about: undefined });
      together.push(`${count(parts.length, "box", "boxes")} of the kind ${parts[0].kind} (${list(parts.map((p) => p.name))})`);
    }
  }
  const out: Box[] = [];
  if (g.boxes.length > MOST_BOXES) {
    const ends = new Map<string, number>();
    for (const a of g.arrows) for (const id of [a.from, a.to]) ends.set(id, (ends.get(id) ?? 0) + 1);
    // Where people come in is the beginning of the story.
    const doors = new Set(g.arrows.filter((a) => g.boxes.some((b) => b.outside && b.id === a.from)).map((a) => a.to).slice(0, 5));
    // Of those with as many arrows, the later ones go first.
    const order = g.boxes.map((b, i) => ({ b, i, n: b.outside ? Infinity : (ends.get(b.id) ?? 0) + (doors.has(b.id) ? 1000 : 0) })).sort((x, y) => x.n - y.n || y.i - x.i);
    out.push(...order.slice(0, g.boxes.length - MOST_BOXES).map((o) => o.b));
    const gone = new Set(out.map((b) => b.id));
    g = { ...g, boxes: g.boxes.filter((b) => !gone.has(b.id)), arrows: g.arrows.filter((a) => !gone.has(a.from) && !gone.has(a.to)) };
  }
  const left = [...g.left];
  if (together.length) left.push(`Drawn as one box, to keep the drawing readable: ${list(together, 8)}.`);
  if (out.length) left.push(`${count(out.length, "box", "boxes")} with the fewest arrows, to stay at ${MOST_BOXES}: ${list(out.reverse().map((b) => b.name), 20)}.`);
  if (g.arrows.length > MOST_ARROWS) {
    // Arrows that say nothing about how things talk are the least loss.
    const kept = new Set([...g.arrows].sort((a, b) => Number(!!b.label) - Number(!!a.label)).slice(0, MOST_ARROWS));
    left.push(`${g.arrows.length - MOST_ARROWS} of ${g.arrows.length} arrows, to keep the drawing readable.`);
    g = { ...g, arrows: g.arrows.filter((a) => kept.has(a)) };
  }
  return withoutEmpty({ ...g, left });
}
