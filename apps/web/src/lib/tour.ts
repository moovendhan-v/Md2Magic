import type { Showing } from "@/components/embed";
import type { Canvas, Part } from "./canvas.ts";

/** One thing the tour does: say a piece of the text, or show a diagram or the slides until they have played. */
export type Step = { topic: string; el: HTMLElement } & ({ say: string } | { show: Showing });

/** Text as someone would say it. */
export const spoken = (text: string) =>
  text
    .replace(/\s*(?:→|->|=>)\s*/g, " to ")
    .replace(/(\d)\s*[x×]\s*(?=\d)/g, "$1 times ")
    .replace(/\s×\s/g, " times ")
    .replace(/\s÷\s/g, " divided by ")
    .replace(/(\w)\/s\b/g, "$1 a second")
    .replace(/(?<=[a-z])_(?=[a-z])/gi, " ")
    .replace(/\p{Extended_Pictographic}\uFE0F?/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** Its first sentences, and one more where they are too short to say much. */
export function briefly(text: string, sentences = 2, most = 220): string {
  const all = text.split(/(?<=[.!?:])\s+(?=[\p{Lu}\d"“])/u);
  let out = all[0] ?? "";
  all.slice(1).forEach((s, i) => {
    if ((i + 1 < sentences || out.length < 45) && out.length + s.length < most) out += ` ${s}`;
  });
  return out.replace(/:$/, ".");
}

/** Long texts in short pieces, since several are made side by side: between sentences, then at commas, then between words. */
export function pieces(text: string, most = 130): string[] {
  const out: string[] = [];
  const add = (parts: string[], cut: RegExp[]) => {
    for (const s of parts.filter(Boolean)) {
      const last = out.at(-1);
      if (s.length > most) add(cut.length ? s.split(cut[0]) : (s.match(new RegExp(`\\S.{0,${most - 1}}(?=\\s|$)`, "g")) ?? []), cut.slice(1));
      else if (last !== undefined && last.length + s.length < most) out[out.length - 1] = `${last} ${s}`;
      else out.push(s);
    }
  };
  add([text], [/(?<=[.!?])\s+/, /(?<=[:;])\s+/, /(?<=,)\s+/]);
  return out;
}

export const showOf = (p: Exclude<Part, { kind: "text" }>): Showing => ({ app: p.kind === "slides" ? "slides" : p.app, name: p.name, md: p.md, mode: "present" });

/** An item without the lists inside it. */
const ownText = (el: Element) => [...el.childNodes].filter((n) => !(n instanceof HTMLUListElement || n instanceof HTMLOListElement)).map((n) => n.textContent).join("");

/** The way through a file, from what is on the page. `brief`: the beginning of each topic, and all diagrams and slides. */
export function stepsIn(root: HTMLElement, canvas: Canvas, brief: boolean): Step[] {
  const steps: Step[] = [];
  canvas.topics.forEach((topic, n) => {
    const section = [...root.querySelectorAll<HTMLElement>("[data-topic]")].find((s) => s.dataset.topic === topic.id);
    const title = section?.querySelector("h2");
    if (!section || !title) return;
    const say = (el: HTMLElement, text: string) => pieces(spoken(text)).forEach((piece) => steps.push({ topic: topic.id, el, say: piece }));
    say(title, n === 0 && topic.title === "Overview" ? canvas.title : topic.title);
    const shows = topic.parts.some((p) => p.kind !== "text");
    /** How much text there still is in a short tour. */
    let texts = brief ? 1 : Infinity;
    let points = brief ? (shows ? 2 : 4) : Infinity;
    for (const part of section.querySelectorAll<HTMLElement>("[data-parts] > .document, [data-parts] > [data-part]")) {
      const own = topic.parts[Number(part.dataset.part)];
      if (part.dataset.part !== undefined) {
        if (own && own.kind !== "text") steps.push({ topic: topic.id, el: part, show: showOf(own) });
        continue;
      }
      for (const el of part.children as Iterable<HTMLElement>) {
        const table = el.querySelector(":scope > table");
        if (table) {
          for (const row of table.querySelectorAll<HTMLElement>("tbody > tr")) {
            const cells = [...row.children].map((c) => (c.textContent ?? "").trim()).filter(Boolean);
            if (points-- > 0) say(row, `${(brief && cells.length > 2 ? [cells[0], cells.at(-1)] : cells).join(", ")}.`);
          }
        } else if (/^[UO]L$/.test(el.tagName)) {
          for (const item of el.querySelectorAll<HTMLElement>("li")) if (points-- > 0) say(item, brief ? briefly(ownText(item), 1) : ownText(item));
        } else if (el.tagName === "BLOCKQUOTE" && shows && /^\s*(Summary|Note)\b/.test(el.textContent ?? "")) {
          // The diagram says it itself.
        } else if (/^(P|BLOCKQUOTE)$/.test(el.tagName)) {
          if (texts-- > 0) say(el, brief ? briefly(el.textContent ?? "") : (el.textContent ?? ""));
        } else if (/^H\d$/.test(el.tagName) && !brief) say(el, el.textContent ?? "");
      }
    }
  });
  return steps;
}
