export interface Findable { id: string; about: string; like: string }
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const SMALL = new Set("a an the of in on for with and or to is it my me i we that this how what show make image picture layout".split(" "));

/** The things that fit a question best, by their names first and then by what they are for. All of them, if nothing was asked. */
export function find<T extends Findable>(all: T[], question: string): T[] {
  const asked = words(question).filter((w) => !SMALL.has(w));
  if (!asked.length) return all;
  const hits = (list: string[], w: string) => (list.includes(w) ? 1 : w.length > 2 && list.some((x) => x.startsWith(w) || (x.length > 3 && w.startsWith(x))) ? 0.8 : 0);
  const scored = all.map((item) => ({ item, score: asked.reduce((n, w) => n + Math.max(hits(words(item.id), w) * 1.2, hits(words(item.like), w), hits(words(item.about), w) * 0.6), 0) }));
  const best = Math.max(...scored.map((s) => s.score));
  return best ? scored.filter((s) => s.score >= best * 0.5).sort((a, b) => b.score - a.score).map((s) => s.item) : [];
}
