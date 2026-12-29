import type { Film, Scene } from "./film.ts";

/** What is different between two versions of a film, scene by scene. */
export interface Change { kind: "new" | "gone" | "changed"; was?: Scene; is?: Scene; what: string[] }
export interface Changes { settings: string[]; scenes: Change[]; same: number }

/** Numbers of lines move with every line above them, and say nothing about the scene. */
const bare = (v: unknown) => JSON.stringify(v, (k, x) => (/^(line|useLine|waitLines|holdLines|id)$/.test(k) ? undefined : x));
const kindOf = (s: Scene) => s.use ?? s.block?.app ?? (s.media ? "picture" : s.ref ? "another file" : undefined) ?? (s.code ? "code" : s.table ? "table" : s.columns ? "columns" : s.quote ? "quote" : s.items.length ? "list" : s.number ? "number" : "words");

/** The longest row of pairs that are the same and in the same order. */
function pairs<T>(a: T[], b: T[], same: (x: T, y: T) => boolean): [number, number][] {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let k = b.length - 1; k >= 0; k--) best[i][k] = same(a[i], b[k]) ? best[i + 1][k + 1] + 1 : Math.max(best[i + 1][k], best[i][k + 1]);
  const out: [number, number][] = [];
  for (let i = 0, k = 0; i < a.length && k < b.length; ) {
    if (same(a[i], b[k])) out.push([i++, k++]);
    else if (best[i + 1][k] >= best[i][k + 1]) i++;
    else k++;
  }
  return out;
}
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** The names of the boxes of a diagram. */
const boxes = (s: Scene) => (s.block?.app === "arch" ? [...s.block.md.matchAll(/^[ \t]*(?:(?:group|entity)[ \t]+)?[\w.-]+[ \t]+"([^"|]+)/gm)].map((m) => m[1]) : []);

function whatOf(a: Scene, b: Scene): string[] {
  const out: string[] = [];
  if (a.title !== b.title) out.push(`The heading was “${a.title}”`);
  if (kindOf(a) !== kindOf(b)) out.push("It is shown in another way");
  const [said, says] = [a.beats.map((x) => x.text), b.beats.map((x) => x.text)];
  const kept = pairs(said, says, (x, y) => x === y).length;
  const [less, more] = [said.length - kept, says.length - kept];
  const other = Math.min(less, more);
  if (less || more) out.push(`The voice: ${[other && `${many(other, "sentence")} changed`, more > other && `${more - other} new`, less > other && `${less - other} gone`].filter(Boolean).join(", ")}`);
  const calm = (s: Scene) => bare([s.beats.flatMap((x) => x.wait ?? []), s.hold ?? 0]);
  if (calm(a) !== calm(b)) out.push("The pauses changed");
  const camera = (s: Scene) => bare(s.beats.map(({ wait: _w, ...x }) => x));
  if (!less && !more && camera(a) !== camera(b)) out.push("The camera goes another way");
  const shown = ({ title: _t, beats: _b, use: _u, hold: _h, ...rest }: Scene) => bare(rest);
  const [had, has] = [boxes(a), boxes(b)];
  const [come, left] = [has.filter((n) => !had.includes(n)), had.filter((n) => !has.includes(n))];
  if (come.length || left.length) out.push(...[come.length && `New in the diagram: ${come.join(", ")}`, left.length && `Gone from the diagram: ${left.join(", ")}`].filter((w) => !!w).map(String));
  else if (shown(a) !== shown(b)) out.push(a.block && b.block ? (b.block.app === "arch" ? "The diagram changed" : "The slide changed") : "What is shown changed");
  return out;
}

export function changes(was: Film, is: Film): Changes {
  const [a, b] = [was.scenes, is.scenes];
  const partner = new Map<number, number>();
  const taken = new Set<number>();
  const pair = (i: number, k: number) => { partner.set(k, i); taken.add(i); };
  const same = pairs(a, b, (x, y) => bare(x) === bare(y));
  for (const [i, k] of same) pair(i, k);
  // Then those with the same name, and at last those in the same place between two known ones that show the same kind of thing.
  b.forEach((s, k) => {
    if (partner.has(k) || !s.title) return;
    const i = a.findIndex((x, n) => !taken.has(n) && x.title.toLowerCase() === s.title.toLowerCase());
    if (i >= 0) pair(i, k);
  });
  b.forEach((s, k) => {
    if (partner.has(k)) return;
    const i = k ? (partner.get(k - 1) ?? -2) + 1 : 0;
    if (i >= 0 && i < a.length && !taken.has(i) && kindOf(a[i]) === kindOf(s)) pair(i, k);
  });
  const exact = new Set(same.map(([, k]) => k));
  const out: Change[] = [];
  const gone = (from: number, to: number) => { for (let i = from; i < to; i++) if (!taken.has(i)) out.push({ kind: "gone", was: a[i], what: [] }); };
  let next = 0;
  b.forEach((s, k) => {
    const i = partner.get(k);
    if (i !== undefined && i >= next) { gone(next, i); next = i + 1; }
    if (i === undefined) out.push({ kind: "new", is: s, what: [] });
    else if (!exact.has(k)) { const what = whatOf(a[i], s); out.push({ kind: "changed", was: a[i], is: s, what: what.length ? what : ["It is in another place"] }); }
  });
  gone(next, a.length);
  const settings = (Object.keys(is.settings) as (keyof Film["settings"])[]).filter((n) => was.settings[n] !== is.settings[n]).map((n) => `${n}: ${was.settings[n]} → ${is.settings[n]}`);
  if (was.title !== is.title) settings.unshift(`title: ${was.title} → ${is.title}`);
  return { settings, scenes: out, same: same.length };
}
const nameOf = (s: Scene) => `“${s.title || `Scene ${s.id + 1}`}”`;
/** For the terminal and for AI. */
export function inWords({ settings, scenes, same }: Changes): string {
  if (!settings.length && !scenes.length) return "Nothing in the film changed.";
  return [...settings.map((s) => `~ ${s}`), ...scenes.map((c) => (c.kind === "new" ? `+ ${nameOf(c.is!)} is new` : c.kind === "gone" ? `- ${nameOf(c.was!)} is gone` : `~ ${nameOf(c.is!)}: ${c.what.join(". ")}`)), `${many(same, "scene")} stayed the same.`].join("\n");
}
