import type { Beat, Film, Scene } from "./film.ts";

/** When everything is, in seconds. It depends only on the file and on how long the voice needs for each line. */
export interface TimedBeat extends Beat {
  from: number;
  to: number;
}
export interface TimedScene extends Scene {
  from: number;
  to: number;
  beats: TimedBeat[];
  /** The part of it that is there at the end: the name of what made the film. */
  credit?: boolean;
}
export interface Timed {
  film: Film;
  scenes: TimedScene[];
  length: number;
}

/** Whether a scene is only the next part of the picture or the video before it, so that nothing may begin again. */
export function goesOn(scenes: Scene[], i: number) {
  const [a, b] = [scenes[i - 1], scenes[i]];
  return !!a?.media && !!b?.media && a.media.src === b.media.src && b.enter?.name === "cut" && !a.beats.length && !b.beats.length && a.use === b.use;
}
/** How long the next scene takes to come in over the one before it. */
export const COME = 0.6;
const [LEAD, PAUSE, TAIL] = [0.75, 0.32, 0.85];
/** For a voice that isn't made yet, and for none at all. */
export const guess = (text: string) => 0.35 + text.length * 0.064;

const partsOf = (s: Scene) => s.items.length || s.code?.lines.length || (s.table ? s.table.length - 1 : 0) || (s.block ? 4 : s.media ? 3 : 0) || (s.columns?.reduce((n, c) => n + c.items.length + 1, 0) ?? 0);

export function timeFilm(film: Film, lengthOf: (text: string) => number | undefined = () => undefined): Timed {
  let at = 0;
  const scenes: TimedScene[] = film.scenes.map((s) => {
    const from = at;
    let t = from + LEAD;
    const beats = s.beats.map((b) => {
      const start = t + (b.wait ?? 0);
      const to = start + (b.text ? (lengthOf(b.text) ?? guess(b.text)) : 1.6);
      t = to + PAUSE;
      return { ...b, from: start, to };
    });
    // Without a voice there still has to be time to read it.
    const read = LEAD + 1.4 + Math.min(12, partsOf(s) * 0.8) + (s.text.length + (s.number?.text.length ?? 0) + (s.quote?.text.length ?? 0)) * 0.045;
    at = s.lasts ? Math.max(beats.length ? t - PAUSE + 0.3 : 0, from + s.lasts.seconds) : Math.max(beats.length ? t - PAUSE + TAIL : 0, from + (beats.length ? 2.6 : read)) + (s.hold ?? 0);
    return { ...s, from, to: at, beats };
  });
  if (film.settings.credit && scenes.length) {
    scenes.push({ id: scenes.length, line: 0, title: "", credit: true, beats: [], text: "", items: [], ordered: false, from: at, to: at + 2.8 });
    at += 2.8;
  }
  return { film, scenes, length: at };
}

const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
/** Words that are in every sentence say nothing about which part is meant. */
const SMALL = new Set("the a an and or of to in on for with is are be it its your you from by at as this that one".split(" "));

/** When `part` is first said in a scene, from `after` on, or undefined. */
export function saidAt(scene: TimedScene, part: string, after = -1): number | undefined {
  const wanted = words(part).filter((w) => !SMALL.has(w));
  if (!wanted.length) return;
  for (const b of scene.beats) {
    if (b.to <= after) continue;
    let best: { at: number; hits: number } | undefined;
    for (const m of b.text.toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)) {
      const w = m[0];
      const same = (x: string) => x === w || (x.length > 3 && w.length > 3 && (x.startsWith(w) || w.startsWith(x)));
      if (!wanted.some(same)) continue;
      const at = b.from + (b.to - b.from) * (m.index / Math.max(1, b.text.length));
      if (at <= after) continue;
      const near = words(b.text.slice(m.index, m.index + part.length + 14));
      const hits = wanted.filter((x) => near.some((n) => n === x || (x.length > 3 && n.length > 3 && (n.startsWith(x) || x.startsWith(n))))).length;
      if (!best || hits > best.hits) best = { at, hits };
    }
    if (best && best.hits >= Math.min(wanted.length, 2) / 2) return best.at;
  }
}

/** When each part of a scene appears: just as the voice comes to it, and evenly in between where it does not name it. */
export function reveals(scene: TimedScene, parts: string[]): number[] {
  const first = scene.from + COME * 0.7;
  if (!scene.beats.some((b) => b.text)) return parts.map((_, i) => first + 0.25 + i * Math.min(0.6, Math.max(0.05, (scene.to - first - 2) / Math.max(1, parts.length))));
  // One sentence for each part, perhaps with one before them.
  const extra = scene.beats.length - parts.length;
  if (parts.length > 1 && (extra === 0 || extra === 1)) return parts.map((_, i) => Math.max(first, scene.beats[i + extra].from - 0.2));
  let after = first - 0.01;
  const known = parts.map((p) => {
    const at = saidAt(scene, p, after);
    if (at !== undefined) after = at;
    return at;
  });
  const last = scene.beats.at(-1)!.to;
  return known.map((at, i) => {
    if (at !== undefined) return Math.max(first, at - 0.2);
    let a = i;
    while (a >= 0 && known[a] === undefined) a--;
    let b = i;
    while (b < known.length && known[b] === undefined) b++;
    const from = a < 0 ? first : known[a]!;
    const to = b < known.length ? known[b]! : Math.max(from + 0.1, Math.min(last - 0.8, from + 2.4 * (b - a)));
    return from + ((to - from) * (i - a)) / (b - a);
  });
}

export const sceneAt = (timed: Timed, t: number) => Math.max(0, timed.scenes.findLastIndex((s) => s.from <= t));

export interface Words {
  /** The words on the screen, and how many of them were said. */
  words: string[];
  said: number;
}
/** A sentence in short pieces, each of no more than `most` letters. */
function piecesOf(text: string, most: number): string[][] {
  const count = Math.max(1, Math.ceil(text.length / most));
  const goal = text.length / count;
  const pieces: string[][] = [[]];
  let size = 0;
  for (const w of text.split(" ")) {
    if (pieces.at(-1)!.length && (size + w.length > most || (size > goal * 0.9 && pieces.length < count))) {
      pieces.push([]);
      size = 0;
    }
    pieces.at(-1)!.push(w);
    size += w.length + 1;
  }
  return pieces;
}
/** The subtitle at a moment: a few words of the sentence, no more than `most` letters. */
export function subtitleAt(scene: TimedScene, t: number, most: number): Words | null {
  const b = scene.beats.find((x) => x.text && t >= x.from - 0.05 && t < x.to + 0.25);
  if (!b) return null;
  const pieces = piecesOf(b.text, most);
  const letters = Math.min(1, Math.max(0, (t - b.from) / Math.max(0.1, b.to - b.from))) * b.text.length;
  let passed = 0;
  for (const [i, p] of pieces.entries()) {
    const long = p.join(" ").length + 1;
    if (letters < passed + long || i === pieces.length - 1) {
      let said = 0;
      for (let c = passed; said < p.length && c <= letters; said++) c += p[said].length + 1;
      return { words: p, said: Math.max(1, said) };
    }
    passed += long;
  }
  return null;
}

const clock = (t: number) => {
  const ms = Math.round(Math.max(0, t) * 1000);
  const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return `${two(ms / 3_600_000)}:${two((ms / 60_000) % 60)}:${two((ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`;
};
/** All that is said, as a subtitle file (.srt) for YouTube, LinkedIn and players. 42 letters is what they show in one line. */
export function srtOf(timed: Timed, most = 42): string {
  const cues = timed.scenes.flatMap((s) => s.beats.filter((b) => b.text).flatMap((b) => {
    let passed = 0;
    return piecesOf(b.text, most).map((p) => {
      const text = p.join(" ");
      const at = (letters: number) => b.from + (b.to - b.from) * Math.min(1, letters / b.text.length);
      const from = at(passed);
      passed += text.length + 1;
      return { from, to: at(passed), text };
    });
  }));
  return cues.map((c, i) => `${i + 1}\n${clock(c.from)} --> ${clock(c.to)}\n${c.text}\n`).join("\n");
}
