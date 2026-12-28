import type { Showing } from "@/components/embed";
import { type Canvas, isShown, onlyAsks, REMARK, type Shown } from "./canvas.ts";
import { spokenDecision } from "./decision.ts";
import { lettersIn } from "./languages.ts";

/** One thing the tour does: say a piece of the text, or show a diagram or the slides until they have played. */
export type Step = { topic: string; el: HTMLElement } & ({ say: string } | { show: Showing });

const inEnglish = (text: string) =>
  text
    .replace(/\s*(?:→|->|=>)\s*/g, " to ")
    .replace(/(\d)\s*[x×]\s*(?=\d)/g, "$1 times ")
    .replace(/\s×\s/g, " times ")
    .replace(/\s÷\s/g, " divided by ")
    .replace(/(\w)\/s\b/g, "$1 a second");
/** Text as someone would say it. `lang`: another language than English, into which no English word may come. */
export const spoken = (text: string, lang?: string | null) =>
  (lang ? text.replace(/\s*(?:→|->|=>)\s*/g, ", ") : inEnglish(text))
    .replace(/(?<=[a-z])_(?=[a-z])/gi, " ")
    .replace(/\p{Extended_Pictographic}\uFE0F?/gu, "")
    .replaceAll(REMARK, "")
    .replace(/\s+/g, " ")
    .trim();

/** After these marks there may be no space, as in Chinese and Japanese. */
const WIDE = "。！？；：，、";
const CLOSING = "」』”）";
/** Where a text can be cut: after `marks` with a space, or after `wide` ones. */
const after = (marks: string, wide: string, next = "") => new RegExp(`(?<=[${marks}])\\s+${next}|(?<=[${wide}][${CLOSING}]*)(?![${WIDE}${CLOSING}])`, "u");
const joined = (a: string, b: string) => (new RegExp(`[${WIDE}${CLOSING}]$`).test(a) ? a + b : `${a} ${b}`);

/** Its first sentences, and one more where they are too short to say much. */
export function briefly(text: string, sentences = 2, most = 220): string {
  const all = text.split(after(".!?:।॥؟۔", "。！？", "(?=[\\p{Lu}\\p{Lo}\\d\"“„«¿¡])")).filter(Boolean);
  let out = all[0] ?? "";
  all.slice(1).forEach((s, i) => {
    if ((i + 1 < sentences || lettersIn(out) < 45) && lettersIn(out + s) < most) out = joined(out, s);
  });
  return out.replace(/:$/, ".");
}

/** Between words. Some languages write them without spaces, and a word that is too long by itself is cut. */
function cutWords(text: string, most: number): string[] {
  let words: string[] = text.match(/\S+\s*/g) ?? [];
  if (words.some((w) => lettersIn(w.trim()) > most)) words = [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)].flatMap(({ segment }) => segment.match(new RegExp(`.{1,${most}}`, "gsu")) ?? []);
  const out: string[] = [];
  for (const w of words) {
    if (out.length && lettersIn((out.at(-1) + w).trim()) <= most) out[out.length - 1] += w;
    else out.push(w);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Long texts in short pieces, since several are made side by side: between sentences, then at commas, then between words. */
export function pieces(text: string, most = 130): string[] {
  const out: string[] = [];
  const add = (parts: string[], cut: RegExp[]) => {
    for (const s of parts.filter(Boolean)) {
      const last = out.at(-1);
      if (lettersIn(s) > most) add(cut.length ? s.split(cut[0]) : cutWords(s, most), cut.slice(1));
      else if (last !== undefined && lettersIn(last + s) < most) out[out.length - 1] = joined(last, s);
      else out.push(s);
    }
  };
  add([text], [after(".!?।॥؟۔", "。！？"), after(":;؛", "：；"), after(",،", "，、")]);
  return out;
}

export const showOf = (p: Shown): Showing => ({ app: p.kind === "slides" ? "slides" : p.app, name: p.name, md: p.md, mode: "present" });

/** What stands there. A live card has words for a voice, which are not the ones on it. */
const wordsOf = (n: Node): string => (n instanceof HTMLElement && n.dataset.say) || (n instanceof HTMLElement && n.querySelector("[data-say]") ? [...n.childNodes].map(wordsOf).join("") : (n.textContent ?? ""));
/** An item without the lists inside it. */
const ownText = (el: Element) => [...el.childNodes].filter((n) => !(n instanceof HTMLUListElement || n instanceof HTMLOListElement)).map(wordsOf).join("");

/** The way through a file, from what is on the page. `brief`: the beginning of each topic, and all diagrams and slides. */
export function stepsIn(root: HTMLElement, canvas: Canvas, brief: boolean, lang?: string | null): Step[] {
  const steps: Step[] = [];
  canvas.topics.forEach((topic, n) => {
    const section = [...root.querySelectorAll<HTMLElement>("[data-topic]")].find((s) => s.dataset.topic === topic.id);
    const title = section?.querySelector("h2");
    if (!section || !title || onlyAsks(topic)) return;
    const say = (el: HTMLElement, text: string) => pieces(spoken(text, lang)).forEach((piece) => steps.push({ topic: topic.id, el, say: piece }));
    say(title, n === 0 && topic.title === "Overview" ? canvas.title : topic.title);
    const shows = topic.parts.some(isShown);
    /** How much text there still is in a short tour. */
    let texts = brief ? 1 : Infinity;
    let points = brief ? (shows ? 2 : 4) : Infinity;
    for (const part of section.querySelectorAll<HTMLElement>("[data-parts] > .document, [data-parts] > [data-part]")) {
      const own = topic.parts[Number(part.dataset.part)];
      if (part.dataset.part !== undefined) {
        if (own && isShown(own)) steps.push({ topic: topic.id, el: part, show: showOf(own) });
        else if (own?.kind === "decision") say(part, spokenDecision(own.decision, brief, !lang));
        continue;
      }
      for (const el of part.children as Iterable<HTMLElement>) {
        const table = el.querySelector(":scope > table");
        if (table) {
          for (const row of table.querySelectorAll<HTMLElement>("tbody > tr")) {
            const cells = [...row.children].map((c) => wordsOf(c).trim()).filter(Boolean);
            if (points-- > 0) say(row, `${(brief && cells.length > 2 ? [cells[0], cells.at(-1)] : cells).join(", ")}.`);
          }
        } else if (/^[UO]L$/.test(el.tagName)) {
          for (const item of el.querySelectorAll<HTMLElement>("li")) if (points-- > 0) say(item, brief ? briefly(ownText(item), 1) : ownText(item));
        } else if (el.tagName === "BLOCKQUOTE" && shows && /^\s*((Summary|Note)\b|Down ·|\u2063)/.test(el.textContent ?? "")) {
          // The diagram says it itself.
        } else if (/^(P|BLOCKQUOTE)$/.test(el.tagName)) {
          if (texts-- > 0) say(el, brief ? briefly(wordsOf(el)) : wordsOf(el));
        } else if (/^H\d$/.test(el.tagName) && !brief) say(el, wordsOf(el));
        else if (el.dataset.say && texts > 0) say(el, el.dataset.say);
      }
    }
  });
  return steps;
}
