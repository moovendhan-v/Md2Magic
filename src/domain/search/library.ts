/**
 * Search over everything an AI can start a deck from: whole decks, layouts and blocks.
 * There are far too many to put into a model's context, so a search returns a few short
 * entries (no Markdown), and `get_example` returns the one that was chosen.
 * Plain TypeScript without the Wasm engine, so the MCP server and the website share it.
 */

import { withFrontMatter } from "@/domain/source/frontmatter";
import { alike, mix, type Meaning } from "./meaning";

export type LibraryKind = "deck" | "layout" | "block";
export const LIBRARY_KINDS: LibraryKind[] = ["deck", "layout", "block"];

export interface LibraryItem {
  id: string;
  kind: LibraryKind;
  name: string;
  category: string;
  description: string;
  markdown: string;
  /** Front matter that gives a deck its design. */
  look?: Record<string, string>;
  /** Layouts: what the slide can hold, e.g. `items[icon,title,text]`. */
  slots?: string[];
  /** What people call it in everyday words, from phrases.json. */
  phrases?: string[];
}

export interface LibraryHit {
  id: string;
  kind: LibraryKind;
  name: string;
  category: string;
  description?: string;
  slides?: number;
  /** The slide of the deck that fits best, when one stands out. */
  best_slide?: { number: number; title: string };
}

interface TemplateLike {
  id: string;
  name: string;
  cat: string;
  md: string;
  description?: string;
  code?: boolean;
  look?: object;
  config?: unknown;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function libraryItems(src: {
  templates: TemplateLike[];
  layouts: { id: string; config: { name: string; category: string; slots: string[]; description: string }; sample: string }[];
  blocks: { label: string; cat: string; md: string }[];
  /** From phrases.json: `id: "words; words"`. A new template works without; add some when people look for it by other words. */
  phrases?: Record<string, string>;
}): LibraryItem[] {
  const said = src.phrases ?? {};
  const used = new Set<string>();
  const own = (id: string) => {
    let free = id;
    for (let n = 2; used.has(free); n++) free = `${id}-${n}`;
    used.add(free);
    return free;
  };
  return [
    ...src.templates.map((t) => ({
      id: own(t.id.replace(/^community-/, "")),
      kind: (t.code ? "layout" : "deck") as LibraryKind,
      name: t.name,
      category: t.cat,
      description: t.description ?? "",
      markdown: t.md,
      ...(t.code || !t.look ? {} : { look: Object.fromEntries(Object.entries(t.look).map(([k, v]) => [k === "palette" ? "theme" : k, String(v)])) }),
      ...(t.code ? { slots: (t.config as { slots?: string[] } | undefined)?.slots ?? [] } : {}),
    })),
    ...src.layouts.map((l) => ({ id: own(l.id), kind: "layout" as const, name: l.config.name, category: l.config.category, description: l.config.description, markdown: l.sample, slots: l.config.slots })),
    ...src.blocks.map((b) => ({ id: own(`block-${slug(b.label)}`), kind: "block" as const, name: b.label, category: b.cat, description: "", markdown: b.md })),
  ].map((item) => (said[item.id] ? { ...item, phrases: said[item.id].split(";").map((w) => w.trim()) } : item));
}

/** The slides of a deck, as they are written. */
export const slidesOf = (markdown: string) => markdown.split(/^---\s*$/m).filter((s) => s.trim());

/** How much each sign counts, chosen with questions.txt. */
export const TUNE = { about: 0.5, phrase: 0.5, words: 0.1, fewWords: 0.3, named: 0.2, least: 0.3 };
/** What every request for slides says, so it tells nothing apart. */
const FILLER = /\b(?:(?:please|can you|could you|i (?:want|need)|we (?:want|need)|give me|find me|show me|make|create|generate|build|write|design)\b\s*)*(?:(?:a|an|the|me|us|some|one|single|nice|good)\s+)*(?:slides?|decks?|presentations?|templates?|talks?)(?:\s+(?:about|on|for|that|which|where|to|with|of|showing|explaining))?\b/gi;
/** From here on, a slide is about the question itself. */
const SAME_SLIDE = 0.45;

/** Words that say the same thing to a developer. A search for one also finds the others, a little lower. */
const SAME = [
  "k8s kubernetes cluster pod",
  "auth authentication login signin oauth session token password",
  "db database sql postgres mysql query",
  "ci cd pipeline deploy deployment release",
  "incident outage postmortem downtime",
  "oncall pager alert incident",
  "perf performance speed fast slow latency",
  "security secure vulnerability xss attack",
  "test testing tests tdd qa",
  "docker container containers image",
  "observability monitoring logs metrics traces",
  "frontend react css ui browser",
  "backend api server service",
  "ai llm agent rag model ml",
  "architecture system design diagram c4",
  "roadmap plan timeline quarter",
  "git branch commit merge",
  "bug debug debugging error",
  "onboarding newcomer hire welcome",
  "compare comparison versus vs difference",
  "chart graph numbers kpi stats metrics",
  "refactor refactoring cleanup debt legacy",
  "websocket realtime streaming",
  "cache caching redis cdn",
  "queue message kafka event events",
  "cost costs price budget",
].map((g) => g.split(" "));

const STOP = new Set("a an and are about as at be by can deck decks do for from get give how i in is it make me my need of on or our presentation please show slide slides some talk template templates that the their this to us want we what when which with you your explain create".split(" "));

const stem = (w: string) => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(?<=[^s])s$/, "") : w);
const words = (s: string) => (s.toLowerCase().replace(/\bon[- ]call\b/g, "oncall").match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !STOP.has(w)).map(stem);

const SYNONYMS = new Map<string, Set<string>>();
for (const group of SAME.map((g) => g.map(stem))) for (const w of group) SYNONYMS.set(w, new Set([...(SYNONYMS.get(w) ?? []), ...group.filter((o) => o !== w)]));

/** Only what a reader sees first: kickers, titles and column headings. */
const headings = (md: string) => (md.match(/^(?:\^|#{1,3})\s+.+$/gm) ?? []).join("\n");

export interface SearchOptions {
  kind?: LibraryKind;
  limit?: number;
}

const plainWords = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** What a slide says, without how it is drawn. */
const plain = (md: string) => md.replace(/<!--[^]*?-->|^```\w*.*$|^:::.*$|https?:\/\/\S+|\{[^}]*\}/gm, " ").replace(/[|*_`#>^=-]+/g, " ");
const titleOf = (slide: string) => /^#{1,3}\s+(.+)$/m.exec(slide)?.[1].replace(/[*_`=]|\{[^}]*\}/g, "").trim() ?? "";

interface Directions { about: Float32Array; phrases: Float32Array[]; slides: { number: number; title: string; at: Float32Array }[] }
function directionsOf(item: LibraryItem, meaning: Meaning): Directions {
  const slides = item.kind === "deck" ? slidesOf(item.markdown) : [];
  return {
    about: mix([[meaning(item.name), 1], [meaning(item.description), 1], [meaning(headings(item.markdown).split("\n").slice(0, 10).join(" ")), 0.25]]),
    phrases: (item.phrases ?? [item.name]).map(meaning),
    slides: slides.map((s, i) => ({ number: i + 1, title: titleOf(s), at: mix([[meaning(titleOf(s)), 1], [meaning(plain(s).slice(0, 400)), 1]]) })).filter((s) => s.title),
  };
}

export function createLibrary(items: LibraryItem[]) {
  const docs = items.map((item) => {
    const weight = new Map<string, number>();
    const add = (text: string, w: number) => new Set(words(text)).forEach((t) => weight.set(t, (weight.get(t) ?? 0) + w));
    add(item.name, 4);
    add(item.id.replace(/-/g, " "), 2);
    add(item.description, 2);
    add(item.category, 1);
    add(headings(item.markdown), 1);
    add((item.phrases ?? []).join(" "), 2);
    // Said word for word in a request, such as "sequence diagram", a name of two words or more is meant.
    const names = [item.name, ...(item.phrases ?? [])].map(plainWords).filter((n) => n.includes(" "));
    return { item, weight, names };
  });
  const seenIn = new Map<string, number>();
  for (const d of docs) for (const w of d.weight.keys()) seenIn.set(w, (seenIn.get(w) ?? 0) + 1);
  /** Rare words say more than common ones. */
  const rarity = (w: string) => Math.log(1 + docs.length / (1 + (seenIn.get(w) ?? 0)));

  const score = (weight: Map<string, number>, w: string) => {
    let best = (weight.get(w) ?? 0) * rarity(w);
    for (const s of SYNONYMS.get(w) ?? []) best = Math.max(best, 0.4 * (weight.get(s) ?? 0) * rarity(s));
    // "kube" finds "kubernetes".
    if (!best && w.length > 3) for (const [have, n] of weight) if (have.startsWith(w)) best = Math.max(best, 0.5 * n * rarity(have));
    return best;
  };

  /** Set once the model is there. Until then, and without it, the search goes by words. */
  let meaning: Meaning | undefined;
  let directions: Directions[] = [];

  /** How well each entry fits, by the words it shares with the question. The best one has 1. */
  const byWords = (query: string) => {
    const asked = [...new Set(words(query))];
    const scores = docs.map((d) => {
      const each = asked.map((w) => score(d.weight, w));
      return (each.reduce((a, b) => a + b, 0) * each.filter((s) => s > 0).length) / Math.max(1, asked.length);
    });
    const most = Math.max(...scores, 1e-9);
    return { asked, scores: scores.map((s) => s / most) };
  };

  return {
    size: items.length,
    get: (id: string) => items.find((i) => i.id === id.trim().toLowerCase().replace(/^(?:community|custom)[-:]/, "")),
    /** From now on, also find what says the same in other words. */
    understand(model: Meaning) {
      directions = docs.map((d) => directionsOf(d.item, model));
      meaning = model;
    },
    /** All entries that fit, best first. */
    rank(query: string) {
      const { asked, scores } = byWords(query);
      const to = asked.length ? meaning?.(query.replace(FILLER, " ").trim() || query) : undefined;
      const known = to?.some((x) => x !== 0);
      // One or two words are often a name, such as k8s, and then the word itself says the most.
      const wordy = asked.length <= 2 ? TUNE.fewWords : TUNE.words;
      const spoken = ` ${plainWords(query)} `;
      return docs
        .map((d, i) => {
          if (!known) return { item: d.item, score: scores[i], slide: undefined };
          const { about, phrases, slides } = directions[i];
          const slide = slides.map((s) => ({ ...s, fit: alike(s.at, to!) })).sort((a, b) => b.fit - a.fit)[0];
          const fit = TUNE.about * alike(about, to!) + TUNE.phrase * Math.max(...phrases.map((p) => alike(p, to!)));
          return { item: d.item, score: fit + wordy * scores[i] + (d.names.some((n) => spoken.includes(` ${n} `)) ? TUNE.named : 0), slide: slide?.fit >= SAME_SLIDE ? slide : undefined };
        })
        .filter((d) => d.score > (known ? TUNE.least : 0))
        .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
    },
    search(query: string, { kind, limit = 5 }: SearchOptions = {}): LibraryHit[] {
      const most = Math.min(20, Math.max(1, Math.floor(limit) || 5));
      return this.rank(query)
        .filter((d) => !kind || d.item.kind === kind)
        .slice(0, most)
        .map(({ item, slide }) => ({
          id: item.id,
          kind: item.kind,
          name: item.name,
          category: item.category,
          ...(item.description ? { description: item.description } : {}),
          ...(item.kind === "deck" ? { slides: slidesOf(item.markdown).length } : {}),
          ...(slide ? { best_slide: { number: slide.number, title: slide.title } } : {}),
        }));
    },
  };
}

export type Library = ReturnType<typeof createLibrary>;

/** One entry in full, or one slide of a deck, with how to use it. */
export function example(library: Library, id: string, slide?: number) {
  const item = library.get(id);
  if (!item) return null;
  if (slide && item.kind === "deck") {
    const all = slidesOf(item.markdown);
    const one = all[slide - 1];
    if (!one) return null;
    return { id: item.id, kind: item.kind, name: item.name, slide, slides: all.length, use: "One slide of this deck. Put it into yours between two lines with ---, and replace every text and number. Leave slide out for the whole deck.", markdown: one.trim() };
  }
  const use = {
    deck: "A whole deck. Keep the structure that fits, and replace every text and number with the user's own. The front matter holds its design: change `style`, `bgColor`, `textColor`, `accent` and `headingFont` for another one.",
    layout: `One slide. Keep the line <!-- layout: custom:${item.id} --> and replace the content.`,
    block: "Put this Markdown on a slide and replace the content.",
  }[item.kind];
  return { id: item.id, kind: item.kind, name: item.name, description: item.description, ...(item.slots?.length ? { slots: item.slots } : {}), use, markdown: item.look ? withFrontMatter(item.look, item.markdown) : item.markdown };
}
