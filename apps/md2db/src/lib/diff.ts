import type { Column, Index, Ref, Schema, Table } from "./schema.ts";

export type Kind = "added" | "removed" | "changed";
/** One thing that is different. `was` and `is` are what is shown of it. */
export interface Change { kind: Kind; what: "table" | "column" | "relation" | "index" | "enum" | "event" | "setting" | "group" | "note" | "check"; name: string; details: { label: string; was?: string; is?: string }[] }
/** All that changed in one table, or in what is outside of them. */
export interface TableChange { id: string; kind: Kind; changes: Change[] }
export interface Diff { tables: TableChange[]; other: Change[]; count: Record<Kind, number> }

type Detail = Change["details"][number];
const yes = (b: boolean) => (b ? "yes" : "no");
function details(pairs: [string, string | undefined, string | undefined][]): Detail[] {
  return pairs.filter(([, was, is]) => (was ?? "") !== (is ?? "")).map(([label, was, is]) => ({ label, was: was || undefined, is: is || undefined }));
}
const metas = (was: Record<string, string>, is: Record<string, string>): [string, string | undefined, string | undefined][] => [...new Set([...Object.keys(was), ...Object.keys(is)])].map((k) => [k, was[k], is[k]]);

function both<T>(was: T[], is: T[], key: (x: T) => string): { added: T[]; removed: T[]; kept: [T, T][] } {
  const before = new Map(was.map((x) => [key(x), x]));
  const now = new Map(is.map((x) => [key(x), x]));
  return { added: is.filter((x) => !before.has(key(x))), removed: was.filter((x) => !now.has(key(x))), kept: was.flatMap((x) => (now.has(key(x)) ? [[x, now.get(key(x))!] as [T, T]] : [])) };
}

const columnDetails = (was: Column, is: Column) => details([
  ["type", was.type, is.type], ["primary key", yes(was.pk), yes(is.pk)], ["required", yes(was.notNull || was.pk), yes(is.notNull || is.pk)], ["unique", yes(was.unique), yes(is.unique)],
  ["counts up", yes(was.increment), yes(is.increment)], ["default", was.default, is.default], ["check", was.checks.join(" and "), is.checks.join(" and ")], ["note", was.note, is.note], ...metas(was.meta, is.meta),
]);
const indexKey = (i: Index) => i.name ?? `(${i.columns.join(", ")})${i.pk ? " primary key" : ""}`;
const indexText = (i: Index) => `(${i.columns.join(", ")})${i.unique ? " unique" : ""}${i.type ? ` ${i.type}` : ""}`;
// Whether there may be none follows from the column, which is compared by itself.
const end = (n: Ref["from"]) => (n.many ? "many" : "one");
const refText = (r: Ref) => `${end(r.from)} to ${end(r.to)}`;
export const refName = (r: Ref) => `${r.from.columns.join(", ")} → ${r.to.table}.${r.to.columns.join(", ")}`;

function tableChanges(was: Table, is: Table, wasRefs: Ref[], isRefs: Ref[]): Change[] {
  const out: Change[] = [];
  const own = details([["note", was.note, is.note], ...metas(was.meta, is.meta)]);
  if (own.length) out.push({ kind: "changed", what: own.length === 1 && own[0].label === "note" ? "note" : "table", name: is.name, details: own });
  const columns = both(was.columns, is.columns, (c) => c.name);
  for (const c of columns.added) out.push({ kind: "added", what: "column", name: c.name, details: details([["type", undefined, c.type], ["note", undefined, c.note]]) });
  for (const c of columns.removed) out.push({ kind: "removed", what: "column", name: c.name, details: details([["type", c.type, undefined]]) });
  for (const [a, b] of columns.kept) {
    const d = columnDetails(a, b);
    if (d.length) out.push({ kind: "changed", what: "column", name: b.name, details: d });
  }
  const refs = both(wasRefs, isRefs, (r) => r.id);
  for (const r of refs.added) out.push({ kind: "added", what: "relation", name: refName(r), details: [] });
  for (const r of refs.removed) out.push({ kind: "removed", what: "relation", name: refName(r), details: [] });
  for (const [a, b] of refs.kept) {
    const d = details([["rows", refText(a), refText(b)], ["on delete", a.onDelete, b.onDelete], ["on update", a.onUpdate, b.onUpdate]]);
    if (d.length) out.push({ kind: "changed", what: "relation", name: refName(b), details: d });
  }
  const indexes = both(was.indexes, is.indexes, indexKey);
  for (const i of indexes.added) out.push({ kind: "added", what: "index", name: indexKey(i), details: i.name ? details([["columns", undefined, indexText(i)]]) : [] });
  for (const i of indexes.removed) out.push({ kind: "removed", what: "index", name: indexKey(i), details: [] });
  for (const [a, b] of indexes.kept) {
    const d = details([["columns", indexText(a), indexText(b)], ["note", a.note, b.note]]);
    if (d.length) out.push({ kind: "changed", what: "index", name: indexKey(b), details: d });
  }
  const checks = both(was.checks, is.checks, (c) => c);
  for (const c of checks.added) out.push({ kind: "added", what: "check", name: c, details: [] });
  for (const c of checks.removed) out.push({ kind: "removed", what: "check", name: c, details: [] });
  return out;
}

export function diff(was: Schema, is: Schema): Diff {
  const tables: TableChange[] = [];
  const of = (s: Schema, id: string) => s.refs.filter((r) => r.from.table === id);
  const all = both(was.tables, is.tables, (t) => t.id);
  const kept = new Map(all.kept.map(([a, b]) => [b.id, tableChanges(a, b, of(was, a.id), of(is, b.id))]));
  for (const t of is.tables) {
    const changes = kept.get(t.id);
    if (!changes) tables.push({ id: t.id, kind: "added", changes: [] });
    else if (changes.length) tables.push({ id: t.id, kind: "changed", changes });
  }
  for (const t of all.removed) tables.push({ id: t.id, kind: "removed", changes: [] });

  const other: Change[] = [];
  const own = details([["name", was.name, is.name], ["database", was.database, is.database], ["note", was.note, is.note]]);
  if (own.length) other.push({ kind: "changed", what: "note", name: "The database", details: own });
  const enums = both(was.enums, is.enums, (e) => e.id);
  for (const e of enums.added) other.push({ kind: "added", what: "enum", name: e.id, details: [{ label: "values", is: e.values.map((v) => v.name).join(", ") }] });
  for (const e of enums.removed) other.push({ kind: "removed", what: "enum", name: e.id, details: [] });
  for (const [a, b] of enums.kept) {
    const names = (e: typeof a) => e.values.map((v) => v.name).join(", ");
    const notes = (e: typeof a) => e.values.filter((v) => v.note).map((v) => `${v.name}: ${v.note}`).join("; ");
    const d = details([["values", names(a), names(b)], ["notes", notes(a), notes(b)]]);
    if (d.length) other.push({ kind: "changed", what: "enum", name: b.id, details: d });
  }
  const groups = both(was.groups, is.groups, (g) => g.name);
  for (const g of groups.added) other.push({ kind: "added", what: "group", name: g.name, details: [{ label: "tables", is: g.tables.join(", ") }] });
  for (const g of groups.removed) other.push({ kind: "removed", what: "group", name: g.name, details: [] });
  for (const [a, b] of groups.kept) {
    const d = details([["tables", a.tables.join(", "), b.tables.join(", ")], ["note", a.note, b.note]]);
    if (d.length) other.push({ kind: "changed", what: "group", name: b.name, details: d });
  }
  const events = both(was.events ?? [], is.events ?? [], (e) => e.name);
  for (const e of events.added) other.push({ kind: "added", what: "event", name: e.name, details: details([["why", undefined, e.note]]) });
  for (const e of events.removed) other.push({ kind: "removed", what: "event", name: e.name, details: [] });
  for (const [a, b] of events.kept) {
    const data = (e: typeof a) => e.data.map((x) => `${x.name}${x.tag ? ` (${x.tag})` : ""}`).join(", ");
    const d = details([["why", a.note, b.note], ["from", a.from.join(", "), b.from.join(", ")], ["to", a.to.join(", "), b.to.join(", ")], ["data", data(a), data(b)]]);
    if (d.length) other.push({ kind: "changed", what: "event", name: b.name, details: d });
  }
  const settings = both(was.settings ?? [], is.settings ?? [], (s) => s.name);
  for (const s of settings.added) other.push({ kind: "added", what: "setting", name: s.name, details: details([["why", undefined, s.note]]) });
  for (const s of settings.removed) other.push({ kind: "removed", what: "setting", name: s.name, details: [] });
  for (const [a, b] of settings.kept) {
    const d = details([["why", a.note, b.note], ["required", yes(!a.optional), yes(!b.optional)], ["secret", yes(a.secret), yes(b.secret)]]);
    if (d.length) other.push({ kind: "changed", what: "setting", name: b.name, details: d });
  }
  const count = { added: 0, removed: 0, changed: 0 };
  for (const t of tables) count[t.kind]++;
  return { tables, other, count };
}
export const isSame = (d: Diff) => !d.tables.length && !d.other.length;

/** A version of the file with what was in it. */
export interface Past<V> { version: V; schema: Schema }
/** Since which version a table and its columns are there, from the versions in order, the oldest first. */
export function since<V>(past: Past<V>[], table: string): { table?: V; columns: Map<string, V>; changed: { version: V; change: TableChange }[] } {
  let born: V | undefined;
  let columns = new Map<string, V>();
  const changed: { version: V; change: TableChange }[] = [];
  past.forEach(({ version, schema }, i) => {
    const t = schema.tables.find((x) => x.id === table);
    if (!t) {
      // It was taken out, and may come back as something new.
      if (born !== undefined) changed.push({ version, change: { id: table, kind: "removed", changes: [] } });
      born = undefined;
      columns = new Map();
      return;
    }
    if (born === undefined) {
      born = version;
      changed.push({ version, change: { id: table, kind: "added", changes: [] } });
    } else {
      const change = diff(past[i - 1].schema, schema).tables.find((x) => x.id === table);
      if (change) changed.push({ version, change });
    }
    columns = new Map(t.columns.map((c) => [c.name, columns.get(c.name) ?? version]));
  });
  return { table: born, columns, changed: changed.reverse() };
}
