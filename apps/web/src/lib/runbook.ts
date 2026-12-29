import { type Canvas, plain, remarks, type Topic } from "./canvas.ts";
import { valuesIn, type Value } from "./command.ts";
import { type Machine, machinesIn } from "./machine.ts";

/**
 * A runbook, read from Markdown as people write it. Which text is one:
 *   runbook: true          in the front matter, or `# Runbook: …`: the whole file
 *   <!-- runbook -->       on a line of its own: its topic. Above the first topic, the whole file
 *   ## Runbook: …          that topic
 * The steps of a topic are the first of these that it has: numbered headings, `- [ ]`, `1.`, and the topic itself if it
 * has a number. If no topic has any of them, all headings below the topics are the steps.
 * What is for one machine only: a topic or a heading `On Windows`, a line `On Windows:` before a part of a step, and
 * `Only on: Windows` in a step.
 */
export interface Step {
  /** Stays the same while its words do. */
  id: string;
  /** In plain text, for lists and for the report. */
  title: string;
  /** What to do, in Markdown. */
  lead: string;
  body: string;
  /** Stands above it, for this step and those after it. */
  before: string;
  /** Where it is in the file: the topic, and a heading below it. */
  under: string[];
  topic: string;
  /** Its number in its topic, which `go to step 5` means. */
  number: number;
  /** Commands that end well if there is nothing left to do here. */
  check: string[];
  expect: string[];
  ifNot: { text: string; /** A step or a topic to go to. */ step?: number; topic?: string }[];
}
export interface Runbook {
  id: string;
  title: string;
  /** What stands before the first step. */
  intro: string;
  steps: Step[];
  /** Topics without steps, to read on the way. */
  others: { id: string; title: string; md: string }[];
  values: Value[];
  /** Each place that is for some machines only. */
  machines: Machine[][];
}

const NAMED = /^runbook\s*(?:[:–—-]|$)/i;
const unnamed = (title: string) => title.replace(/^runbook\s*[:–—-]\s*/i, "").trim() || title;
/** Comments are left out, but not those in code. */
const CODE = /^[ \t]*(`{3,}|~{3,})[^\n]*\n(?:[\s\S]*?\n)?[ \t]*\1[`~]*[ \t]*$|(`+)[^`\n]+?\2(?!`)/;
const uncommented = (text: string) => text.replace(new RegExp(`${CODE.source}|<!--[\\s\\S]*?-->`, "gm"), (m) => (m.startsWith("<!--") ? "" : m));
const isMarked = (text: string) => /^[ \t]*<!--\s*runbook\s*-->/im.test(text.replace(new RegExp(CODE.source, "gm"), ""));

const BOX = /^(\s*)((?:[-*+]|\d{1,3}[.)])\s+)\[[ xX]?\]\s+(\S.*)$/;
const NUMBER = /^(\s*)((\d{1,3})[.)]\s+)(\S.*)$/;
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
/** "1. Check", "2) Check", "Step 3: Check". */
const COUNTED = /^(?:step\s+(\d{1,3})\s*(?:[.):–—-]\s*|$)|(\d{1,3})\s*[.):–—-]\s+)/i;
const uncounted = (title: string) => title.replace(COUNTED, "").trim() || title;
const countedAs = (title: string) => { const m = COUNTED.exec(title); return m ? Number(m[1] ?? m[2]) : undefined; };

interface Line { text: string; code: boolean; /** It begins an item that is in no other item. */ item?: boolean }
/** Its lines, and which of them are code. */
function linesOf(md: string): Line[] {
  let fence = "";
  return md.split("\n").map((text) => {
    const marks = /^\s*(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence) {
      if (marks && marks[1][0] === fence[0] && marks[1].length >= fence.length && !marks[2].trim()) fence = "";
      return { text, code: true };
    }
    if (marks && !(marks[1][0] === "`" && marks[2].includes("`"))) fence = marks[1];
    return { text, code: !!fence };
  });
}

/** The same, with the items that are in no other one: a list inside a step belongs to the step. */
function itemsOf(md: string): Line[] {
  let inside = 4;
  return linesOf(md).map((l) => {
    const [, space, mark] = (l.code ? null : /^(\s*)((?:[-*+]|\d{1,3}[.)])\s+)/.exec(l.text)) ?? [];
    if (mark === undefined) {
      if (/^\S/.test(l.text)) inside = 4;
      return l;
    }
    const item = space.length < inside;
    if (item) inside = space.length + mark.length;
    return { ...l, item };
  });
}

type Kind = "headings" | "boxes" | "numbers" | "topic" | "all headings" | "none";
/** What the steps of a topic are. */
function kindOf(t: Topic): Kind {
  const lines = itemsOf(uncommented(t.raw)).filter((l) => !l.code);
  if (lines.some((l) => COUNTED.test(plain(HEADING.exec(l.text)?.[2] ?? "")))) return "headings";
  if (lines.some((l) => l.item && BOX.test(l.text))) return "boxes";
  if (lines.some((l) => l.item && NUMBER.test(l.text))) return "numbers";
  return COUNTED.test(t.title) ? "topic" : "none";
}

/** Notations that stand on lines of their own, also in a list and in bold. */
const SAYS = /^\s*(?:[-*+]\s+)?[*_]{0,2}(expect(?:ed)?|if not)(?:[*_]{0,2}\s*:|[*_]{0,2}\s*,(?=.*\bstep\b|.*\]\())[*_]{0,2}\s*(\S.*)$/i;
/** `Check: `node --version``: only a command, so that "Check: the logs" stays a sentence. */
const CHECK = /^\s*(?:[-*+]\s+)?[*_]{0,2}check[*_]{0,2}\s*:[*_]{0,2}\s*(`+)([^`\n]+)\1\s*\.?\s*$/i;
/** `On Windows:`, with its text behind it or below it. */
const PART = /^(\s*)([-*+]\s+)?[*_]{0,2}([^:`*\n]{3,60}?)[*_]{0,2}\s*:[*_]{0,2}(?:\s+(\S.*))?\s*$/;
const ONLY = /^\s*(?:[-*+]\s+)?[*_]{0,2}only\s+(?:on|for)[*_]{0,2}\s*:?[*_]{0,2}\s*([^:`]+?)[*_.]*\s*$/i;
/** No line that says such a thing is long, and a very long one would take these long. */
const within = (test: RegExp, text: string) => (text.length < 600 ? test.exec(text) : null);
const onMachine = (text: string) => { const m = within(PART, text); return m && machinesIn(m[3]); };
/** What a line says about machines: `Only on: Windows`. */
const onlyIn = (text: string) => { const m = within(ONLY, text); return m && machinesIn(m[1]); };
const ANY_ITEM = /^\s*(?:[-*+]|\d{1,3}[.)])\s/;

/** Leaves out what is for other machines, and the lines that say so. Without a machine, all of it stays. */
function partsFor(lines: Line[], machine: Machine | undefined, seen: Machine[][]): Line[] {
  let part: { on: Machine[]; indent: number; /** Its list item. */ item: number; line: boolean } | null = null;
  return lines.flatMap((l) => {
    const { text, code } = l;
    if (!code) {
      const indent = /^\s*/.exec(text)![0].length;
      const h = HEADING.exec(text);
      const own = h ? null : within(PART, text);
      const on = h ? machinesIn(plain(h[2])) : own && machinesIn(own[3]);
      if (on) {
        if (on.length < 4) seen.push(on);
        part = { on, indent, item: own?.[2]?.length ?? 0, line: !!own?.[4] };
        if (machine) return own?.[4] && on.includes(machine) ? [{ ...l, text: `${own[1]}${own[2] ?? ""}${own[4]}` }] : [];
      } else if (part && text.trim() ? h || (indent <= part!.indent && (SAYS.test(text) || within(CHECK, text) || (part!.item && ANY_ITEM.test(text)))) : part?.line) part = null;
    }
    if (!machine || !part) return [l];
    return part.on.includes(machine) ? [part.item && !part.line ? { ...l, text: text.replace(new RegExp(`^\\s{1,${part.item}}`), "") } : l] : [];
  });
}
const partFor = (md: string, machine: Machine | undefined, seen: Machine[][]) => partsFor(linesOf(md), machine, seen).map((l) => l.text).join("\n");

/** Diagrams and slides have no place in a step. They stay on the page. */
const DRAWN = /^([ \t]*)(`{3,}|~{3,})[ \t]*(?:md2arch|arch|md2slides|slides|quiz|mermaid)\b[^\n]*\n[\s\S]*?^[ \t]*\2[`~]*[ \t]*$/gim;
/** `<SERVICE>` in a sentence would be left out as HTML. As code, it is shown and filled in. */
const named = (md: string) => linesOf(md).map(({ text, code }) => (code ? text : text.replace(/(`+)[^`\n]+?\1(?!`)|<[A-Z][A-Z\d_-]*>/g, (m) => (m.startsWith("<") ? `\`${m}\`` : m)))).join("\n");
export const readable = (md: string) => named(remarks(uncommented(md)).replace(DRAWN, "$1*There is a drawing here, which you find on the page.*")).replace(/\n{3,}/g, "\n\n").trim();

/** The first thing to do, which is shown large, apart from the rest. */
function leadOf(first: string): { lead: string; rest: string } {
  const bold = /^(\*\*|__)(?=\S)(.+?)\1[ \t]*([.:–—-]?)[ \t]*(.*)$/s.exec(first);
  // Not `**Clean up** the old logs`, where the sentence goes on.
  if (bold && (!bold[4] || bold[3] || /[.:!?]$/.test(bold[2]))) return { lead: bold[2].replace(/[.:]$/, ""), rest: bold[4] };
  if (first.length <= 110) return { lead: first, rest: "" };
  const cut = /^(.{12,140}?[.!?:])\s+(?=[\p{Lu}\d`*[])/su.exec(first);
  return cut ? { lead: cut[1], rest: first.slice(cut[0].length) } : { lead: first, rest: "" };
}

interface Draft { on?: Machine[]; number: number; under: string[]; before: string; first: string; lines: string[] }

/** The steps as they stand in a topic, and the text that belongs to none. */
function draftsOf(t: Topic, kind: Kind, whole: boolean): { drafts: Draft[]; before: string } {
  const lines = itemsOf(uncommented(t.raw));
  const top = whole ? [uncounted(t.title)] : [];
  if (kind === "none") return { drafts: [], before: t.raw };
  if (kind === "topic") return { drafts: [{ number: countedAs(t.title)!, under: [], before: "", first: uncounted(t.title), lines: ["", ...lines.map((l) => l.text)] }], before: "" };
  const drafts: Draft[] = [];
  let before: string[] = [];
  let heading = "";
  let now: (Draft & { indent: number }) | null = null;
  const begin = (number: number | undefined, first: string, indent: number, under = heading ? [...top, heading] : top) => {
    const last = drafts.at(-1)?.number ?? 0;
    now = { on: machinesIn(heading) ?? undefined, number: number !== undefined && number > last ? number : last + 1, under, before: before.join("\n"), first, lines: indent ? [] : [""], indent };
    before = [];
    drafts.push(now);
  };
  const least = Math.min(...lines.flatMap((l) => (l.code ? [] : HEADING.exec(l.text)?.[1].length ?? [])));
  for (const { text, code, item: own } of lines) {
    const h = code ? null : HEADING.exec(text);
    const name = h ? plain(h[2]) : "";
    if (kind === "headings" || kind === "all headings") {
      if (h && (kind === "headings" ? COUNTED.test(name) : h[1].length === least)) begin(countedAs(name), uncounted(name), 0, top);
      else (now ? (now as Draft).lines : before).push(text);
      continue;
    }
    const indent: number = (now as { indent: number } | null)?.indent ?? 4;
    const item = !own ? null : (kind === "boxes" ? BOX : NUMBER).exec(text);
    if (h) {
      heading = name;
      now = null;
      // It is above the next step. Text below it that no step follows goes to the step before.
      before.push(text);
    } else if (item) {
      // The heading itself is shown above the step.
      before = before.filter((l) => plain(HEADING.exec(l)?.[2] ?? "") !== heading || !heading);
      if (kind === "boxes") begin(Number(/^\d+/.exec(item[2])?.[0] ?? 0) || undefined, item[3], item[1].length + item[2].length);
      else begin(Number(item[3]), item[4], item[1].length + item[2].length);
    } else if (now) (now as Draft).lines.push(text.replace(new RegExp(`^\\s{1,${indent}}`), ""));
    else before.push(text);
  }
  if (drafts.length && before.some((l) => l.trim())) drafts.at(-1)!.lines.push("", ...before);
  return { drafts, before: "" };
}

/** Takes the paragraph that a step begins with, and what it says about checking it. */
function read(d: Draft, topic: string, machine: Machine | undefined, seen: Machine[][]): Omit<Step, "id"> | null {
  const all = linesOf(d.lines.join("\n"));
  const only = all.find((l) => !l.code && onlyIn(l.text));
  const on = [only && onlyIn(only.text), d.on].filter((o) => !!o);
  seen.push(...on.filter((o) => o.length < 4));
  if (machine && on.some((o) => !o.includes(machine))) return null;
  const rest = partsFor(all.filter((l) => l !== only), machine, seen);
  const first = [d.first];
  // The first sentence can go on in the next line.
  while (rest.length && !rest[0].code && rest[0].text.trim() && !ANY_ITEM.test(rest[0].text) && !SAYS.test(rest[0].text) && !within(CHECK, rest[0].text) && !onMachine(rest[0].text) && !HEADING.test(rest[0].text) && !/^\s*[>|]/.test(rest[0].text)) first.push(rest.shift()!.text.trim());
  const check: string[] = [];
  const expect: string[] = [];
  const ifNot: Step["ifNot"] = [];
  const body: string[] = [];
  /** The line above, which the next line can go on. */
  let more: ((text: string) => void) | null = null;
  for (const { text, code } of rest) {
    const [, what, said] = (code ? null : SAYS.exec(text)) ?? [];
    const asked = code ? null : within(CHECK, text);
    if (asked) {
      check.push(asked[2].trim());
      more = null;
    } else if (said) {
      if (/^if/i.test(what)) {
        const it = { text: named(said) };
        ifNot.push(it);
        more = (t) => { it.text += ` ${named(t)}`; };
      } else {
        expect.push(named(said));
        more = (t) => { expect[expect.length - 1] += ` ${named(t)}`; };
      }
    } else if (more && !code && text.trim() && !ANY_ITEM.test(text)) more(text.trim());
    else {
      more = null;
      body.push(text);
    }
  }
  const { lead, rest: after } = leadOf(first.join(" "));
  return { title: plain(lead).replace(/[:.]$/, ""), lead: named(lead), body: readable(`${after}\n\n${body.join("\n")}`), before: readable(partFor(d.before, machine, seen)), under: d.under, topic, number: d.number, check, expect, ifNot };
}

const decoded = (id: string) => {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
};
const loose = (id: string) => decoded(id).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
/** The topic that `#a-heading` leads to. GitHub writes these a little differently. */
export const topicAt = (canvas: Canvas, href: string) => (href.startsWith("#") ? canvas.topics.find((t) => t.id === loose(href.slice(1)) || loose(t.title) === loose(href.slice(1)))?.id : undefined);

function make(canvas: Canvas, topics: Topic[], id: string, title: string, whole: boolean, machine?: Machine): Runbook {
  const seen: Machine[][] = [];
  /** Steps for other machines, which `go to step 5` still counts. */
  const places: (Step | null)[] = [];
  const gone = new Set<string>();
  const kinds: Kind[] = topics.map(kindOf);
  if (!kinds.some((k) => k !== "none")) kinds.forEach((_, i) => { if (linesOf(uncommented(topics[i].raw)).some((l) => !l.code && HEADING.test(l.text))) kinds[i] = "all headings"; });
  const steps: Step[] = [];
  const others: Runbook["others"] = [];
  const intro: string[] = [];
  const taken = new Map<string, number>();
  topics.forEach((t, i) => {
    const on = machinesIn(t.title);
    if (on && on.length < 4) seen.push(on);
    const { drafts, before } = draftsOf(t, kinds[i], whole && topics.length > 1 && !(i === 0 && t.title === "Overview"));
    if (!drafts.length) {
      const md = readable(partFor(before, machine, seen));
      if (!md || (machine && on && !on.includes(machine))) return;
      if (steps.length) others.push({ id: t.id, title: t.title, md });
      else intro.push(t.title === "Overview" || !whole ? md : `## ${t.title}\n\n${md}`);
    }
    // `Only on: Windows` above the first step is for all of them below that heading.
    const above = drafts[0]?.before.split("\n").find(onlyIn);
    if (above) {
      const { under } = drafts[0];
      for (const d of drafts) if (d.under.join("\n") === under.join("\n")) d.on = onlyIn(above)!;
      drafts[0].before = drafts[0].before.replace(above, "");
    }
    for (const d of drafts) {
      const step = machine && on && !on.includes(machine) ? null : read({ ...d, on: d.on ?? on ?? undefined }, t.id, machine, seen);
      if (!step) {
        places.push(null);
        gone.add(`${t.id}/${d.number}`);
        continue;
      }
      const key = `${t.id}/${step.title}`;
      taken.set(key, (taken.get(key) ?? 0) + 1);
      if (!steps.length && step.before) {
        intro.push(step.before);
        step.before = "";
      }
      const made = { id: taken.get(key)! > 1 ? `${key}/${taken.get(key)}` : key, ...step };
      steps.push(made);
      places.push(made);
    }
  });
  for (const s of steps) {
    for (const n of s.ifNot) {
      const number = Number(/\bstep\s+(\d{1,3})\b/i.exec(plain(n.text))?.[1] ?? 0);
      const near = steps.findIndex((o) => o.topic === s.topic && o.number === number);
      const step = near >= 0 ? near : gone.has(`${s.topic}/${number}`) ? -1 : steps.indexOf(places[number - 1]!);
      const to = /\]\((#[^)\s]+)\)/.exec(n.text)?.[1];
      if (number && steps[step] && steps[step] !== s) n.step = step;
      else if (to) {
        const topic = topicAt(canvas, to);
        const there = steps.findIndex((o) => o.topic === topic);
        if (topic && there >= 0 && topic !== s.topic) n.step = there;
        else if (topic) n.topic = topic;
      }
    }
  }
  return { id, title, intro: intro.join("\n\n"), steps, others, values: valuesIn(steps.flatMap(commandsIn)), machines: seen };
}

/** All commands of a step: in blocks, and in a sentence. */
export const commandsIn = (s: Pick<Step, "lead" | "body" | "check" | "expect" | "ifNot" | "before">) => [...s.check.map((c) => `\`\` ${c} \`\``), s.before, s.lead, s.body, ...s.expect, ...s.ifNot.map((n) => n.text)].flatMap(codeIn);
export function codeIn(md: string): { source: string; language: string; inline: boolean }[] {
  const out: { source: string; language: string; inline: boolean }[] = [];
  let open = false;
  for (const { text, code } of linesOf(md)) {
    if (!code) {
      open = false;
      out.push(...[...text.matchAll(/(`+)([^`\n]+?)\1(?!`)/g)].map((m) => ({ source: m[2].trim(), language: "", inline: true })));
    } else if (!open) {
      out.push({ source: "", language: /^\s*[`~]+[ \t]*([^\s`]*)/.exec(text)![1].toLowerCase(), inline: false });
      open = true;
    } else {
      if (/^\s*(`{3,}|~{3,})\s*$/.test(text)) open = false;
      else out.at(-1)!.source += `${text}\n`;
    }
  }
  return out;
}

/** The whole file as a runbook, if it is one. If it only says so and has no steps, someone forgot them. */
export function runbookOf(canvas: Canvas, machine?: Machine): Runbook | null {
  const first = canvas.topics[0];
  const said = !!first && (!!canvas.runbook || (first.title === "Overview" && isMarked(first.raw)));
  if (!said && !NAMED.test(canvas.title)) return null;
  const book = make(canvas, canvas.topics, "file", unnamed(canvas.title), true, machine);
  return said || book.steps.length ? book : null;
}

/** One topic as a runbook, if it is one and the file is not. */
export function runbookIn(canvas: Canvas, t: Topic, machine?: Machine): Runbook | null {
  const said = isMarked(t.raw);
  if (!(said || NAMED.test(t.title)) || runbookOf(canvas)) return null;
  const book = make(canvas, [t], t.id, unnamed(t.title), false, machine);
  return said || book.steps.length ? book : null;
}

/** The same runbook for one machine: without the steps, commands and topics that are for others. */
export function runbookFor(canvas: Canvas, id: string, machine: Machine): Runbook | null {
  const topic = canvas.topics.find((t) => t.id === id);
  return id === "file" ? runbookOf(canvas, machine) : topic ? runbookIn(canvas, topic, machine) : null;
}
