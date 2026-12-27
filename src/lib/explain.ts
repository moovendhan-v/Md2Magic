import { type Column, firstSentence, type Ref, type Schema, type Table } from "./schema.ts";

/* Says in plain sentences what the structure alone tells. It never makes up a reason: that is for a person to write. */

export const refsOf = (schema: Schema, id: string) => ({
  /** What this table points to. */
  out: schema.refs.filter((r) => r.from.table === id),
  /** What points to this table. */
  in: schema.refs.filter((r) => r.to.table === id && r.from.table !== id),
});

/** `order_items` as "order item". Names that don't look like English words stay as they are. */
export function one(table: string): string {
  const words = table.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase().trim();
  if (/(ss|us|is|news|data|series)$/.test(words)) return words;
  if (/[^aeiou]ies$/.test(words)) return words.replace(/ies$/, "y");
  if (/(ch|sh|x|ss|z)es$/.test(words)) return words.slice(0, -2);
  return words.replace(/s$/, "");
}
export function many(table: string): string {
  const w = one(table);
  if (/[^aeiou]y$/.test(w)) return w.replace(/y$/, "ies");
  if (/(data|series|news)$/.test(w)) return w;
  return /(s|x|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
}
const a = (word: string) => `${/^[aeio]/.test(word) ? "an" : "a"} ${word}`;
const nameOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);
const columnsOf = (schema: Schema, id: string, names: string[]) => schema.tables.find((t) => t.id === id)?.columns.filter((c) => names.includes(c.name)) ?? [];

/** Whether a row can be without what this key points to. */
export const mayBeEmpty = (schema: Schema, r: Ref) => r.to.optional || columnsOf(schema, r.from.table, r.from.columns).some((c) => !c.notNull && !c.pk);

const DELETED: Record<string, (from: string, to: string, all: string) => string> = {
  cascade: (from, to, all) => `If the ${to} is deleted, its ${all === from ? `${from} is` : `${all} are`} deleted too.`,
  "set null": (from, to, all) => `If the ${to} is deleted, the ${all === from ? `${from} stays` : `${all} stay`} without it.`,
  "set default": (from, to, all) => `If the ${to} is deleted, the ${all === from ? `${from} gets` : `${all} get`} the default one.`,
  restrict: (from, to) => `The ${to} can't be deleted while it has ${a(from)}.`,
  "no action": (from, to) => `The ${to} can't be deleted while it has ${a(from)}.`,
};
/** One relation in words, as seen from the table that has the key, or from the one it points to. */
export function sentence(schema: Schema, r: Ref, from: "out" | "in"): string {
  const [f, t] = [one(nameOf(r.from.table)), one(nameOf(r.to.table))];
  if (r.from.table === r.to.table) return `${cap(a(f))} can belong to another ${t}.`;
  if (r.to.many) return from === "out" ? `${cap(a(f))} can have many ${many(nameOf(r.to.table))}, and the other way round.` : `${cap(a(t))} can have many ${many(nameOf(r.from.table))}, and the other way round.`;
  const all = r.from.many ? many(nameOf(r.from.table)) : f;
  const deleted = DELETED[r.onDelete?.toLowerCase() ?? ""]?.(f, t, all) ?? "";
  // `user_id` says it already. `approved_by` says what the other one is for this row.
  const as = r.from.columns.length === 1 && !plain(t).endsWith(plain(r.from.columns[0]) || t) ? ` as “${r.from.columns[0]}”` : "";
  const belongs = as
    ? `Each ${f} ${mayBeEmpty(schema, r) ? "can have" : "has"} ${a(t)}${as}.`
    : `Each ${f} ${mayBeEmpty(schema, r) ? `can belong to ${a(t)}, or to none` : `belongs to one ${t}`}.`;
  const has = `${cap(a(t))} can have ${r.from.many ? all : `one ${f}`}${as}.`.replace("can have ", r.from.many ? "can have many " : "can have ");
  return [from === "out" ? belongs : has, deleted].filter(Boolean).join(" ");
}
const plain = (s: string) => s.replace(/_?id$/i, "").replace(/[_\s-]+/g, "").toLowerCase();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Two keys and little else: it is there to join two tables. */
export function joins(schema: Schema, t: Table): [string, string] | undefined {
  const out = refsOf(schema, t.id).out.filter((r) => !r.to.many);
  if (out.length !== 2 || out[0].to.table === out[1].to.table) return undefined;
  const keys = new Set(out.flatMap((r) => r.from.columns));
  const own = t.columns.filter((c) => !keys.has(c.name) && !isUsual(c));
  return own.length === 0 ? [out[0].to.table, out[1].to.table] : undefined;
}

/** What can be said about a table without knowing why it is there. */
export function facts(schema: Schema, t: Table): string[] {
  const { out, in: into } = refsOf(schema, t.id);
  const both = joins(schema, t);
  const found: string[] = [];
  if (both) found.push(`It joins ${both.map((id) => many(nameOf(id))).join(" and ")}: each row is one pair.`);
  const users = [...new Set(into.map((r) => r.from.table))];
  if (users.length) found.push(`${users.length === 1 ? "One other table needs" : `${users.length} other tables need`} it: ${listed(users)}.`);
  else if (!both) found.push("No other table points to it.");
  const needs = [...new Set(out.filter((r) => r.to.table !== t.id).map((r) => r.to.table))];
  if (needs.length && !both) found.push(`It points to ${listed(needs)}.`);
  return found;
}
const listed = (ids: string[]) => (ids.length > 5 ? `${ids.slice(0, 5).join(", ")} and ${ids.length - 5} more` : ids.length > 1 ? `${ids.slice(0, -1).join(", ")} and ${ids.at(-1)}` : ids[0]);

const USUAL = /^(id|uuid|created_?at|updated_?at|deleted_?at|created_?on|updated_?on|created|updated)$/i;
/** Everyone knows what `id` and `created_at` are for. */
export const isUsual = (c: Column) => USUAL.test(c.name);
/** A key says itself what it is for. */
export const needsNote = (schema: Schema, t: Table, c: Column) => !c.note && !isUsual(c) && !schema.refs.some((r) => r.from.table === t.id && r.from.columns.includes(c.name));

export interface Coverage { tables: number; explained: number; columns: number; columnsExplained: number; missing: Table[] }
export function coverage(schema: Schema): Coverage {
  const missing = schema.tables.filter((t) => !t.note);
  let columns = 0;
  let without = 0;
  for (const t of schema.tables) for (const c of t.columns) {
    columns++;
    if (needsNote(schema, t, c)) without++;
  }
  // Those that most others need come first: they explain the most.
  const weight = new Map(schema.tables.map((t) => [t.id, refsOf(schema, t.id).in.length]));
  return { tables: schema.tables.length, explained: schema.tables.length - missing.length, columns, columnsExplained: columns - without, missing: missing.sort((x, y) => weight.get(y.id)! - weight.get(x.id)!) };
}

/** For the reader's own AI, which can read the code that uses the tables. */
export function askAi(schema: Schema, tables: Table[], file: string): string {
  const lines = tables.map((t) => {
    const columns = t.columns.filter((c) => needsNote(schema, t, c)).map((c) => c.name);
    return `- ${t.id}${columns.length ? ` (columns without a note: ${columns.join(", ")})` : ""}`;
  });
  return `The file \`${file}\` describes our database. Nobody can tell from it why these tables are there:

${lines.join("\n")}

Please write a note for each table and column in the list:

1. Find where the table is used in this repository: migrations and their comments, models, queries, tests, and the Git history (\`git log -S name\`).
2. Say **why** it is there in one or two short sentences: what would not work without it. Not only what it holds. "Keeps the price at the time of the order, because prices change later" is good. "Stores order items" is not.
3. If you can't find the reason, don't make one up. Leave the note out, and give me a list of questions for the team.
4. Change nothing but notes. In DBML, a table has \`Note: '...'\` inside its braces, and a column has \`[note: '...']\`. In SQL, use \`COMMENT ON TABLE\` and \`COMMENT ON COLUMN\`.
`;
}
/** The first sentence, and the ones after it while it is still very short. */
export function why(t: { note?: string }): string {
  let [text, rest] = ["", (t.note ?? "").split(/\n\s*\n/).find((p) => firstSentence(p)) ?? ""];
  for (let s = firstSentence(rest); s && text.length < 45; s = firstSentence(rest)) {
    text = `${text} ${s}`.trim();
    const at = rest.search(/[.!?](\s|$)/);
    rest = at < 0 ? "" : rest.slice(at + 1);
  }
  return text;
}
