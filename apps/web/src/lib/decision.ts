/**
 * Why something is as it is, in a block of code marked `decision`:
 *   Postgres instead of DynamoDB
 *   status: accepted
 *   date: 2026-03-14
 *   about: Orders DB, Order API
 *   Why: Orders need transactions across three tables.
 *   Instead of: DynamoDB, MySQL
 *   But: We have to look after failover ourselves.
 * Only the first line is needed. `replaced by: <title>` names the decision that came after it.
 */
export const STATUSES = ["proposed", "accepted", "replaced", "rejected", "deprecated"] as const;
export type Status = (typeof STATUSES)[number];
/** What came after it: a title, or a link to another file. */
export interface After {
  title: string;
  href?: string;
}
export interface Decision {
  title: string;
  status: Status;
  /** Such as 2026-03-14, or "". */
  date: string;
  /** Boxes of the diagrams, as they are called there. */
  about: string[];
  why: string;
  instead: string[];
  /** What it costs. */
  but: string;
  by?: After;
}
export interface DecisionBlock {
  decision: Decision;
  /** What could not be understood, for the one who writes it. */
  hints: string[];
}

/** Few people and tools write it exactly alike, and those who know ADRs use their words. */
const KEYS: Record<string, "title" | "status" | "date" | "about" | "why" | "instead" | "but" | "by"> = {
  title: "title", decision: "title",
  status: "status", state: "status",
  date: "date", decided: "date", when: "date",
  about: "about", boxes: "about", box: "about", affects: "about",
  why: "why", because: "why", reason: "why", reasons: "why", context: "why",
  "instead of": "instead", instead: "instead", alternatives: "instead", alternative: "instead", options: "instead",
  but: "but", price: "but", cost: "but", costs: "but", consequences: "but", downside: "but", downsides: "but",
  "replaced by": "by", "superseded by": "by", "superceded by": "by",
};
const STATUS: Record<string, Status> = {
  proposed: "proposed", proposal: "proposed", draft: "proposed", open: "proposed", pending: "proposed",
  accepted: "accepted", approved: "accepted", decided: "accepted", agreed: "accepted",
  replaced: "replaced", superseded: "replaced", superceded: "replaced",
  rejected: "rejected", declined: "rejected",
  deprecated: "deprecated",
};
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** A date as 2026-03-14, or "" for what is none, or could be two. */
export function dateOf(text: string): string {
  const t = text.trim().replace(/^["']|["']$/g, "");
  const [, year, month, day] = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ]\d.*)?$/.exec(t) ?? [];
  const [, d1, m1, y1] = /^(\d{1,2})\.? ([a-z]{3})[a-z]*\.?,? (\d{4})$/i.exec(t) ?? [];
  const [, m2, d2, y2] = /^([a-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/i.exec(t) ?? [];
  const [y, m, d] = year ? [year, month, day] : [y1 ?? y2, String(MONTHS.indexOf((m1 ?? m2 ?? "").toLowerCase()) + 1), d1 ?? d2 ?? ""];
  const iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  // The 31st of February is none.
  const at = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().startsWith(iso) ? iso : "";
}

/** `accepted`, or `replaced by: Aurora`, also as a link. */
function statusOf(text: string): { status: Status; by?: After } | null {
  const [, word, rest] = /^[\s"'*_]*([a-z]+)[*_]*(.*)$/i.exec(text) ?? [];
  const status = STATUS[word?.toLowerCase() ?? ""];
  if (!status) return null;
  const after = /^\s*by\b[\s:]*(.+)$/i.exec(rest)?.[1];
  return { status, ...(status === "replaced" && after && { by: afterOf(after) }) };
}
function afterOf(text: string): After {
  const [, title, href] = /\[([^\]]+)\]\(([^)\s]+)[^)]*\)/.exec(text) ?? [];
  return title ? { title: title.trim(), href } : { title: text.trim().replace(/^["'“]|["'”]$/g, "").trim() };
}

const BULLET = /^\s*[-*+]\s+(.*)$/;
/** At commas, but not at one in brackets. */
const listOf = (text: string) => text.split(/[,;](?![^(]*\))/).map((s) => s.trim().replace(/\.$/, "")).filter(Boolean);

export function decisionOf(source: string): DecisionBlock {
  const d: Decision = { title: "", status: "accepted", date: "", about: [], why: "", instead: [], but: "" };
  const hints: string[] = [];
  /** What a line without a name of its own goes on. */
  let last: "title" | "about" | "why" | "instead" | "but" | "" = "";
  /** What it says about something that can hold more than one line. */
  const add = (key: "about" | "why" | "instead" | "but", line: string) => {
    const item = BULLET.exec(line)?.[1];
    if (key === "about" || key === "instead") d[key].push(...(item === undefined ? listOf(line) : [item.trim()].filter(Boolean)));
    else d[key] = `${d[key]} ${item ?? line.trim()}`.trim();
  };
  for (const line of source.split(/\r\n?|\n/)) {
    const text = line.trim();
    if (!text) continue;
    const [, name, value] = /^(?:[-*+]\s+)?\**([a-z]+(?: [a-z]+)?)\**\s*:\**(?:\s+(.*))?$/i.exec(text) ?? [];
    const key = name && Object.hasOwn(KEYS, name.toLowerCase()) ? KEYS[name.toLowerCase()] : undefined;
    const said = value?.trim() ?? "";
    if (key === "title") {
      d.title ||= said;
      last = "title";
    } else if (key === "status") {
      const read = statusOf(said);
      if (read) {
        d.status = read.status;
        if (read.by) d.by = read.by;
      } else if (said) {
        d.status = "proposed";
        hints.push(`The status “${said}” is not known. Write ${STATUSES.slice(0, 3).join(", ")} or ${STATUSES[3]}.`);
      }
      last = "";
    } else if (key === "date") {
      d.date = dateOf(said);
      if (said && !d.date) hints.push(`The date “${said}” can’t be read. Write it like 2026-03-14.`);
      last = "";
    } else if (key === "by") {
      if (said) d.by = afterOf(said);
      last = "";
    } else if (key) {
      if (said) add(key, said);
      last = key;
    } else if (!d.title && !last) {
      d.title = text.replace(/^#{1,6}\s+/, "").replace(/^\d{1,4}\.\s+/, "");
      last = "title";
    } else if (name && !/^\s/.test(line) && !BULLET.test(line)) {
      hints.push(`The line “${text.length > 60 ? `${text.slice(0, 60)}…` : text}” begins with a word that is not known. Use status, date, about, why, instead of, but, or replaced by.`);
      last = "";
    } else if (last === "title" || !last) {
      hints.push(`The line “${text.length > 60 ? `${text.slice(0, 60)}…` : text}” stands alone. Write what it is before it, such as “Why:”.`);
      last = "";
    } else add(last, line);
  }
  if (d.by) d.status = "replaced";
  else if (d.status === "replaced") hints.push("Say what came after it: “replaced by: ” and the title of the other decision.");
  if (!d.title) hints.unshift(source.trim() ? "It has no title. Write what was decided on the first line." : "There is no decision in this block.");
  return { decision: d, hints };
}

/** Two ways to write the same name. */
export const sameName = (name: string) => name.toLowerCase().replace(/\s*\|\s*/g, " | ").replace(/[\s`*"“”]+/g, " ").trim().replace(/\.$/, "");

/** The newest first. Those without a date come last, as they stand in the file. */
export const byDate = <T extends { decision: Decision }>(all: readonly T[]): T[] => [...all].sort((a, b) => (a.decision.date < b.decision.date ? 1 : a.decision.date > b.decision.date ? -1 : 0));

/** The boxes that decisions are about, each once, as it was first written. */
export function boxesOf(all: readonly { decision: Decision }[]): string[] {
  const names = new Map<string, string>();
  for (const { decision } of all) for (const name of decision.about) if (!names.has(sameName(name))) names.set(sameName(name), name);
  return [...names.values()];
}
export const isAbout = (d: Decision, names: readonly string[]) => d.about.some((a) => names.some((n) => sameName(n) === sameName(a)));

/** What replaced it, if that is in the same file. */
export const replacementOf = <T extends { decision: Decision }>(d: Decision, all: readonly T[]): T | undefined => (d.by && !d.by.href ? all.find((o) => o.decision !== d && sameName(o.decision.title) === sameName(d.by!.title)) : undefined);

/** `Orders | Aurora` is how md2arch writes a name with small text below. */
export const boxName = (name: string) => name.replace(/\s*\|\s*/g, " · ");

/** Words that only ask to do something. “Cache” or “Store” could also be things. */
const DO = /^(use|keep|write|run|move|send|split|replace|make|let|put|save|adopt|add|remove|do not|don[’']t)\b/i;
/** What a tour says about it: what was decided, and why. Nothing about what is not so, or not any more. Around another language than English no words are added. */
export function spokenDecision({ title, status, why }: Decision, brief: boolean, english = true): string {
  if (status !== "accepted" || !title) return "";
  const what = title.replace(/[.!]+$/, "");
  const sentences = why.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{Lo}\d“"])/u);
  const reason = sentences.slice(0, brief ? 1 : 2).join(" ");
  const end = reason && !/[.!?]$/.test(reason) ? "." : "";
  const said = DO.exec(what)?.[1].toLowerCase();
  const first = !english ? `${what}.` : !said ? `The decision was: ${what}.` : /^do/.test(said) ? `We decided not to${what.slice(said.length)}.` : `We decided to ${what[0].toLowerCase()}${what.slice(1)}.`;
  return `${first} ${reason}${end}`.replace(/[`*]/g, "").trim();
}

/** A file that is one decision, as many repositories keep them ("ADR"). */
export interface Adr {
  status?: Status;
  date: string;
  by?: After;
}

/**
 * Reads such a file, in the way of Nygard ("## Status" with a word below) or of MADR (`status:` at the beginning).
 * `front` is its front matter. Null for any other file: it needs a context, a decision, and one thing more.
 */
export function adrOf(front: string, headings: readonly { title: string; text: string }[], intro: string): Adr | null {
  const at = (re: RegExp) => headings.find((h) => re.test(h.title));
  if (!at(/^context\b/i) || !at(/^decision(?! drivers)\b/i)) return null;
  /** `status: accepted`, `* Status: accepted` or `**Status:** accepted`. */
  const line = (name: string) => {
    const re = new RegExp(`^[ \\t]*(?:[-*+][ \\t]+)?\\**${name}\\**[ \\t]*:\\**[ \\t]*(\\S.*)$`, "im");
    return (re.exec(front) ?? re.exec(intro))?.[1] ?? "";
  };
  const section = at(/^status$/i);
  if (!section && !line("status") && !at(/^(consequences|considered options)\b/i)) return null;
  const lines = section ? section.text.split("\n").map((l) => l.replace(/^[\s>*+-]+/, "").trim()).filter(Boolean) : [line("status")];
  const read = lines.map(statusOf).filter((s) => s !== null);
  // The last word counts: adr-tools writes "Superseded by" below "Accepted".
  const now = read.find((s) => s.by) ?? read[0];
  return { status: now?.status, date: dateOf(line("date")) || dateOf(at(/^date$/i)?.text.trim() ?? ""), by: now?.by };
}
