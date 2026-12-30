import type { Change, Diff } from "../src/lib/diff.ts";
import { coverage, facts, refsOf, sentence, why } from "../src/lib/explain.ts";
import { privateIn, privateOf } from "../src/lib/privacy.ts";
import type { Risk } from "../src/lib/risk.ts";
import type { Schema, Table } from "../src/lib/schema.ts";

/* The same answers as on the pages, as Markdown for a terminal, a pull request or an AI. */

export function overview(s: Schema, file: string): string {
  const c = coverage(s);
  const parts = [...s.groups.map((g) => ({ name: g.name, note: g.note, tables: s.tables.filter((t) => t.group === g.name) })), { name: s.groups.length ? "Other tables" : "Tables", note: undefined, tables: s.tables.filter((t) => !t.group) }].filter((p) => p.tables.length);
  return [
    `# ${s.name ?? file}`, `${s.tables.length} tables, ${s.refs.length} relations${s.database ? `, ${s.database}` : ""}. ${c.explained} of ${c.tables} tables say why they are there. File: ${file}`, s.note,
    ...parts.map((p) => [`## ${p.name}`, p.note, p.tables.map((t) => `- ${t.id}: ${why(t) || `(no reason written) ${facts(s, t).join(" ")}`}`).join("\n")].filter(Boolean).join("\n\n")),
    privateIn(s).length > 0 && "Some columns hold personal data or secrets. Never log, export or show them. The tool `private_data` lists them.",
    s.events?.length && `Events: ${s.events.map((e) => e.name).join(", ")}`, s.settings?.length && `Settings: ${s.settings.map((x) => x.name).join(", ")}`,
  ].filter(Boolean).join("\n\n");
}

export function table(s: Schema, t: Table): string {
  const { out, in: into } = refsOf(s, t.id);
  const mark = (x: string | undefined) => x?.replace(/\s*\n\s*/g, " ") ?? "";
  const columns = t.columns.map((c) => {
    const p = privateOf(c);
    const facts = [c.pk && "primary key", c.increment && "counts up", !c.notNull && !c.pk && "can be empty", c.unique && !c.pk && "unique", c.default !== undefined && `default ${c.default}`, ...c.checks, p && `**${p.label}${p.said ? "" : "?"}: never log or show it**`, ...out.filter((r) => r.from.columns.includes(c.name)).map((r) => `points to ${r.to.table}.${r.to.columns[r.from.columns.indexOf(c.name)] ?? r.to.columns[0]}`)].filter(Boolean).join(", ");
    return `- \`${c.name}\` ${c.type}${facts ? ` (${facts})` : ""}${c.note ? `: ${mark(c.note)}` : ""}`;
  });
  const events = s.events?.filter((e) => e.tables.includes(t.id)) ?? [];
  const lists = s.enums.filter((e) => t.columns.some((c) => c.enum === e.id));
  return [
    `# ${t.id}`, Object.entries(t.meta).map(([k, v]) => `${k}: ${v}`).join(", "),
    `## Why it is there`, t.note ?? `Nobody has written it down. What the structure tells: ${facts(s, t).join(" ")} Don't take this for the reason.`,
    "## Columns", columns.join("\n"),
    out.length + into.length > 0 && `## Relations\n\n${[...out.map((r) => sentence(s, r, "out")), ...into.map((r) => sentence(s, r, "in"))].map((x) => `- ${x}`).join("\n")}`,
    t.indexes.length > 0 && `## Indexes\n\n${t.indexes.map((i) => `- (${i.columns.join(", ")})${i.pk ? " primary key" : i.unique ? " unique" : ""}${i.name ? ` ${i.name}` : ""}${i.note ? `: ${i.note}` : ""}`).join("\n")}`,
    t.checks.length > 0 && `## Always true\n\n${t.checks.map((c) => `- ${c}`).join("\n")}`,
    lists.length > 0 && `## Values\n\n${lists.map((e) => `- ${e.id}: ${e.values.map((v) => v.name + (v.note ? ` (${v.note})` : "")).join(", ")}`).join("\n")}`,
    events.length > 0 && `## Events\n\n${events.map((e) => `- ${e.name}: from ${e.from.join(", ") || "?"} to ${e.to.join(", ") || "nobody"}`).join("\n")}`,
  ].filter(Boolean).join("\n\n");
}

/** The shortest way from one table to another, with what to join on. Tables that only join two others are part of it. */
export function path(s: Schema, a: string, b: string): string | undefined {
  const from = new Map<string, { id: string; on: string } | undefined>([[a, undefined]]);
  const next = [a];
  for (let id = next.shift(); id !== undefined && !from.has(b); id = next.shift()) for (const r of s.refs) {
    const other = r.from.table === id ? r.to.table : r.to.table === id ? r.from.table : undefined;
    if (!other || from.has(other)) continue;
    from.set(other, { id, on: r.from.columns.map((c, i) => `${r.from.table}.${c} = ${r.to.table}.${r.to.columns[i]}`).join(" and ") });
    next.push(other);
  }
  if (!from.has(b)) return undefined;
  const steps: string[] = [];
  for (let id = b; from.get(id); id = from.get(id)!.id) steps.unshift(`join ${id} on ${from.get(id)!.on}`);
  return [`from ${a}`, ...steps].join("\n");
}

export function search(s: Schema, words: string): string {
  const all = words.toLowerCase().split(/\s+/).filter(Boolean);
  const hits: { n: number; text: string }[] = [];
  const look = (name: string, note: string | undefined, text: string) => {
    const n = all.reduce((sum, w) => sum + (name.toLowerCase().includes(w) ? 3 : note?.toLowerCase().includes(w) ? 1 : 0), 0);
    if (n) hits.push({ n, text });
  };
  for (const t of s.tables) {
    look(t.id, t.note, `- ${t.id}: ${why(t) || "(no reason written)"}`);
    for (const c of t.columns) look(c.name, c.note, `- ${t.id}.${c.name} ${c.type}${c.note ? `: ${c.note.replace(/\s+/g, " ")}` : ""}`);
  }
  for (const e of s.events ?? []) look(e.name, e.note, `- event ${e.name}: ${e.note ?? ""}`);
  for (const x of s.settings ?? []) look(x.name, x.note, `- setting ${x.name}: ${x.note ?? ""}`);
  return hits.sort((x, y) => y.n - x.n).slice(0, 40).map((h) => h.text).join("\n") || "Nothing has that in its name or note.";
}

export function privateData(s: Schema): string {
  const all = privateIn(s);
  if (!all.length) return "No column is marked or looks like personal data or a secret.";
  return `Never log, export or show these, and never put them into test data.\n\n${all.map(({ table, column, is }) => `- ${table.id}.${column.name}: ${is.label}${is.said ? "" : " (guessed from its name)"}`).join("\n")}`;
}
export const events = (s: Schema) => s.events?.map((e) => `- **${e.name}**: ${e.note ?? "(no reason written)"}\n  from ${e.from.join(", ") || "?"} to ${e.to.join(", ") || "nobody"}${e.data.length ? `, carries ${e.data.map((d) => d.name + (d.tag ? ` (${d.tag})` : "")).join(", ")}` : ""}`).join("\n") || "No events are written down. In a Markdown file, they are in a block that starts with ```events.";
export const settings = (s: Schema) => s.settings?.map((x) => `- **${x.name}** (${x.optional ? "optional" : "required"}${x.secret ? ", secret: never print its value" : ""}): ${x.note ?? "(no reason written)"}`).join("\n") || "No settings are written down. In a Markdown file, they are in a block that starts with ```env.";

const SIGN = { added: "+", removed: "-", changed: "~" };
const line = (c: Change) => `${SIGN[c.kind]} ${c.what === "note" ? "why it is there" : `${c.what} ${c.name}`}${c.details.length ? `: ${c.details.map((d) => `${c.what === "note" ? "" : `${d.label} `}${d.was ? `“${d.was}”` : ""}${d.was && d.is ? " → " : ""}${d.is ? `“${d.is}”` : d.was ? " (taken out)" : ""}`).join("; ")}` : ""}`;
export function changes(d: Diff, risk: Risk[]): string {
  if (!d.tables.length && !d.other.length) return "The database is the same.";
  return [
    risk.length > 0 && `**Look at ${risk.length === 1 ? "this" : "these"} before you change a database that is in use**\n\n${risk.map((r) => `- ${r.table && !r.what.startsWith("Table ") ? `${r.table}: ` : ""}${r.what}. ${r.why}`).join("\n")}`,
    `**What changed**\n\n${[...d.tables.map((t) => [`- ${SIGN[t.kind]} ${t.id}${t.kind === "added" ? " is new" : t.kind === "removed" ? " is gone" : ""}`, ...t.changes.map((c) => `  - ${line(c)}`)].join("\n")), ...d.other.map((c) => `- ${line(c)}`)].join("\n")}`,
  ].filter(Boolean).join("\n\n");
}
