/**
 * Questions that a file asks its readers, in a block of code marked `quiz`:
 *   What can the router see?
 *   - [ ] The password
 *   - [x] Only noise
 *   > Why that is so. It can be left out.
 */
export interface Question {
  ask: string;
  answers: { text: string; right: boolean }[];
  why: string;
}
export interface Quiz {
  questions: Question[];
  /** What can't be asked, and what is wrong with it. */
  wrong: { ask: string; problem: string }[];
}

export const LEAST = 2;
export const MOST = 6;

/** An answer with its box. Few people and tools write it exactly alike. */
const BOXED = /^\s*(?:(?:[-*+]|\d{1,2}[.)])\s+)?\[\s*([xX✓✔]?)\s*\](?!\()\s*(.*)$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
/** Marks that people put before a question: a heading, a number, or Q. */
const LEAD = /^\s*(?:#{1,6}\s+)?(?:\d{1,2}[.)]\s+|Q(?:uestion)?\s*\d{0,2}\s*[:.]\s*)?/i;

const problemOf = ({ ask, answers }: Question) =>
  !ask ? "These answers have no question above them."
  : !answers.length ? "This question has no answers. Write each on its own line, such as “- [ ] An answer”."
  : answers.some((a) => !a.text) ? "One of the answers is empty."
  : answers.length < LEAST ? "This question has only one answer. It needs at least two."
  : answers.length > MOST ? `This question has ${answers.length} answers. It can have ${MOST} at most.`
  : !answers.some((a) => a.right) ? "No answer is marked as right. Write “- [x]” before it."
  : "";

export function quizOf(source: string): Quiz {
  const all: Question[] = [];
  /** The line above, which an indented line goes on. */
  let last: "ask" | "answer" | "why" | "" = "";
  /** The question that is being written, or a new one. */
  const open = () => all.at(-1) ?? all[all.push({ ask: "", answers: [], why: "" }) - 1];
  for (const line of source.split(/\r\n?|\n/)) {
    const text = line.trim();
    if (!text) {
      last = "";
      continue;
    }
    const [, mark, boxed] = BOXED.exec(line) ?? [];
    const answer = boxed ?? BULLET.exec(line)?.[1];
    if (answer !== undefined) {
      open().answers.push({ text: answer.trim(), right: !!mark });
      last = "answer";
    } else if (text.startsWith(">")) {
      const q = open();
      q.why = `${q.why} ${text.replace(/^>+\s*/, "")}`.trim();
      last = "why";
    } else if (last === "answer" && /^\s/.test(line)) {
      const a = open().answers.at(-1)!;
      a.text = `${a.text} ${text}`.trim();
    } else if (last === "why" && /^\s/.test(line)) open().why += ` ${text}`;
    else if (last === "ask") open().ask += ` ${text}`;
    else {
      all.push({ ask: text.replace(LEAD, ""), answers: [], why: "" });
      last = "ask";
    }
  }
  const wrong = all.flatMap((q) => (problemOf(q) ? [{ ask: q.ask, problem: problemOf(q) }] : []));
  if (!all.length) wrong.push({ ask: "", problem: "There is no question in this block." });
  return { questions: all.filter((q) => !problemOf(q)), wrong };
}

/** The answers that were chosen are the right ones, and no other. */
export const isRight = (q: Question, chosen: readonly number[]) => q.answers.every((a, i) => a.right === chosen.includes(i));

/** Code, bold and italics in a line. Everything else stays as it was written: an answer can be `<div>` or 2 * 3. */
export function inlineOf(text: string): { as?: "code" | "strong" | "em"; text: string }[] {
  const out: { as?: "code" | "strong" | "em"; text: string }[] = [];
  let from = 0;
  for (const m of text.matchAll(/(`+)(.+?)\1(?!`)|\*\*(?=\S)(.+?)(?<=\S)\*\*|(?<![\w*])\*(?=[^\s*])([^*]+?)(?<=\S)\*(?![\w*])/g)) {
    if (m.index > from) out.push({ text: text.slice(from, m.index) });
    out.push(m[2] !== undefined ? { as: "code", text: m[2].trim() || m[2] } : m[3] !== undefined ? { as: "strong", text: m[3] } : { as: "em", text: m[4] });
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from) });
  return out;
}
