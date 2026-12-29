import { isSecret } from "./command.ts";
import { isMachine, type Machine, nameOfMachine } from "./machine.ts";
import type { Runbook } from "./runbook.ts";

/** A runbook while someone goes through it. It is kept in this browser only, and is plain data. */
export type Result = "done" | "failed" | "skipped";
export interface Entry { id: string; number: number; title: string; at: number; took: number; result: Result }
export interface Run {
  v: 1;
  started: number;
  ended?: number;
  /** The step that is open, and since when. */
  step: string;
  since: number;
  log: Entry[];
  notes: Record<string, { title: string; number: number; at: number; text: string }>;
  values: Record<string, string>;
  /** What it is run on, where the runbook tells machines apart. */
  machine?: Machine;
}
export const RESULTS: Record<Result, string> = { done: "Done", failed: "Did not work", skipped: "Skipped" };
export const LONGEST = { note: 4000, value: 500 };

export const begin = (book: Runbook, now: number, values: Run["values"], machine?: Machine): Run => ({ v: 1, started: now, step: book.steps[0].id, since: now, log: [], notes: {}, values, ...(machine && { machine }) });

/** Where it is. The file may have changed, and the step may be gone. */
export const placeOf = (run: Run, book: Runbook) => Math.max(0, book.steps.findIndex((s) => s.id === run.step));
export const goTo = (run: Run, book: Runbook, at: number, now: number): Run => ({ ...run, step: book.steps[Math.max(0, Math.min(book.steps.length - 1, at))].id, since: now });
/** Says how the open step went. It stays open until `goTo`. */
export function mark(run: Run, book: Runbook, result: Result, now: number): Run {
  const at = placeOf(run, book);
  const { id, title } = book.steps[at];
  return { ...run, ended: undefined, log: [...run.log, { id, number: at + 1, title, at: now, took: Math.max(0, now - run.since), result }] };
}
/** These steps had nothing left to do. The first of the others is open then. */
export function alreadyDone(run: Run, book: Runbook, ids: string[], now: number): Run {
  const there = book.steps.flatMap((s, i) => (ids.includes(s.id) ? [{ id: s.id, title: s.title, number: i + 1, at: now }] : []));
  const next = book.steps.find((s) => !ids.includes(s.id)) ?? book.steps.at(-1)!;
  return {
    // Later than the entries, so that nothing offers to undo the last of them.
    ...run, step: next.id, since: now + 1,
    log: [...run.log, ...there.map((s) => ({ ...s, took: 0, result: "done" as const }))],
    notes: { ...run.notes, ...Object.fromEntries(there.map(({ id, ...s }) => [id, { ...s, text: "It was there already." }])) },
  };
}
/** The last answer was a slip: back to its step, with its time still running. */
export function undo(run: Run): Run {
  const last = run.log.at(-1);
  return last ? { ...run, ended: undefined, step: last.id, since: last.at - last.took, log: run.log.slice(0, -1) } : run;
}
/** How each step went, the last time. */
export const resultsOf = (run: Run) => new Map(run.log.map((e) => [e.id, e]));

/** What of the values is a secret is not kept, also not when someone wrote it into a note. */
const secretsOf = (values: Run["values"]) => Object.entries(values).filter(([k, v]) => v && isSecret(k, v)).map(([, v]) => v);
export function withoutSecrets(run: Run): Run {
  const secrets = secretsOf(run.values).filter((s) => s.length > 3).sort((a, b) => b.length - a.length);
  const hide = (text: string) => secrets.reduce((t, s) => t.replaceAll(s, "[hidden]"), text);
  return {
    ...run,
    values: Object.fromEntries(Object.entries(run.values).filter(([k, v]) => v && !isSecret(k, v))),
    notes: Object.fromEntries(Object.entries(run.notes).map(([id, n]) => [id, { ...n, text: hide(n.text) }])),
  };
}

const isTime = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && Math.abs(n) < 8.64e15;
const isObject = (o: unknown): o is Record<string, unknown> => typeof o === "object" && o !== null && !Array.isArray(o);
/** What was kept, or null if it can't be read. */
export function parseRun(raw: string | null): Run | null {
  try {
    const r: unknown = JSON.parse(raw ?? "null");
    if (!isObject(r) || r.v !== 1 || !isTime(r.started) || !isTime(r.since) || typeof r.step !== "string" || !Array.isArray(r.log) || !isObject(r.notes) || !isObject(r.values)) return null;
    const named = (e: unknown) => isObject(e) && typeof e.title === "string" && isTime(e.number) && isTime(e.at);
    if (!(r.log as unknown[]).every((e) => named(e) && isObject(e) && typeof e.id === "string" && isTime(e.took) && String(e.result) in RESULTS)) return null;
    if (!Object.values(r.notes).every((n) => named(n) && typeof (n as { text: unknown }).text === "string") || !Object.values(r.values).every((v) => typeof v === "string")) return null;
    return { ...(r as unknown as Run), ended: isTime(r.ended) ? r.ended : undefined, machine: isMachine(r.machine) ? r.machine : undefined };
  } catch {
    return null;
  }
}

/** A short name for a text that has no address. */
export function shortHash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

/** 7:05, or 1:07:05. */
export function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  return s < 3600 ? `${Math.floor(s / 60)}:${two(s % 60)}` : `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}
/** 42 s, 7 min 5 s, 1 h 7 min. */
export function lasted(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${Math.floor(s / 3600)} h${Math.floor(s / 60) % 60 ? ` ${Math.floor(s / 60) % 60} min` : ""}`;
}

/**
 * What happened, as Markdown to fill in. It only holds what someone did and wrote: the rest are headings.
 * `ahead` is how many minutes the clock there is ahead of UTC.
 */
export function reportOf(full: Run, book: Runbook, { source, now, ahead }: { source?: string; now: number; ahead: number }): string {
  const run = withoutSecrets(full);
  const local = (ms: number) => new Date(ms + ahead * 60_000).toISOString();
  const day = (ms: number) => local(ms).slice(0, 10);
  const time = (ms: number) => local(ms).slice(11, 19);
  const zone = `UTC${ahead < 0 ? "-" : "+"}${String(Math.floor(Math.abs(ahead) / 60)).padStart(2, "0")}:${String(Math.abs(ahead) % 60).padStart(2, "0")}`;
  const when = (ms: number) => (day(ms) === day(run.started) ? time(ms) : `${day(ms)} ${time(ms)}`);
  // `<SERVICE>` would be gone as HTML.
  const safe = (s: string) => s.replace(/[<\\|]/g, "\\$&");
  const code = (s: string) => (s.includes("`") ? `\`\` ${s} \`\`` : `\`${s}\``);
  const quote = (s: string) => s.trim().split(/\r?\n/).map((l) => `  > ${l}`.trimEnd()).join("\n");
  const typed = book.values.filter((v) => run.values[v.key]).map((v) => `${code(v.name)} is ${code(run.values[v.key])}`);
  const secret = book.values.filter((v) => full.values[v.key] && !run.values[v.key]).map((v) => code(v.name));

  const last = new Map(run.log.map((e, i) => [e.id, i]));
  const rows = run.log.map((e, i) => {
    const note = last.get(e.id) === i && run.notes[e.id]?.text.trim();
    return { at: e.at, text: `- **${when(e.at)}** Step ${e.number}, ${safe(e.title)}: **${RESULTS[e.result].toLowerCase()}** after ${lasted(e.took)}${note ? `\n${quote(note)}` : ""}` };
  });
  // A note can be written before the step is over.
  for (const [id, n] of Object.entries(run.notes)) if (n.text.trim() && !last.has(id)) rows.push({ at: n.at, text: `- **${when(n.at)}** Step ${n.number}, ${safe(n.title)}: note\n${quote(n.text)}` });
  rows.sort((a, b) => a.at - b.at);
  const open = book.steps.flatMap((s, i) => (last.has(s.id) ? [] : [`- Step ${i + 1}, ${safe(s.title)}`]));
  const todo = (what: string) => `_${what}_`;
  return `# Incident: ${safe(book.title)}

- **Started:** ${day(run.started)} ${time(run.started)} (${zone})
- **Ended:** ${run.ended ? when(run.ended) : `not yet, as of ${when(now)}`}
- **Total time:** ${lasted((run.ended ?? now) - run.started)}
${source ? `- **Runbook:** ${source}\n` : ""}${run.machine && book.machines.length ? `- **Machine:** ${nameOfMachine(run.machine, book.machines)}\n` : ""}${typed.length ? `- **Values:** ${typed.join(", ")}\n` : ""}${secret.length ? `- **Left out, because they may be secret:** ${secret.join(", ")}\n` : ""}
## What happened

${todo("To fill in: what people noticed, and who was affected.")}

## Timeline

- **${time(run.started)}** Started
${rows.map((r) => `${r.text}\n`).join("")}${run.ended ? `- **${when(run.ended)}** Ended\n` : ""}
${open.length ? `### Steps without a result\n\n${open.join("\n")}\n\n` : ""}## Cause

${todo("To fill in: why it happened, and how you know.")}

## What we change

${todo("To fill in: what, who and by when. Also what was wrong or missing in the runbook.")}
`;
}
