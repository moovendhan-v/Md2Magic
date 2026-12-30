import { alike, mix, type Meaning } from "./meaning.ts";

export interface Findable { id: string; about: string; like?: string }
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
const SMALL = new Set("a an the of in on for with and or to is it my me i we that this how what show make video animation scene".split(" "));

/** The things that fit a question best, by their words and, once the model is there, by what they mean. */
export function find<T extends Findable>(all: T[], question: string, meaning?: Meaning): { item: T; score: number }[] {
  const asked = [...words(question)].filter((w) => !SMALL.has(w));
  if (!asked.length) return all.map((item) => ({ item, score: 0 }));
  const goal = meaning?.(asked.join(" "));
  return all
    .map((item) => {
      const has = words(`${item.id} ${item.like ?? ""} ${item.about}`);
      const names = words(`${item.id} ${item.like ?? ""}`);
      const hit = asked.reduce((n, w) => n + (names.has(w) ? 1 : [...has].some((h) => h === w || (w.length > 3 && h.startsWith(w))) ? 0.5 : 0), 0) / asked.length;
      if (!goal || !meaning) return { item, score: hit };
      const phrases = [item.id, ...(item.like?.split(";") ?? [])].map((p) => alike(goal, meaning(p)));
      return { item, score: 0.35 * hit + 0.45 * Math.max(...phrases) + 0.2 * alike(goal, mix([[meaning(item.about), 1]])) };
    })
    .sort((a, b) => b.score - a.score);
}
