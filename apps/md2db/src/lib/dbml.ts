import { Compiler, DEFAULT_ENTRY, MemoryProjectLayout } from "@dbml/parse";
import { type Column, DEFAULT_SCHEMA, type End, idOf, type Read, type Schema, type Table } from "./schema.ts";

/* DBML is read by its own parser (@dbml/parse, Apache-2.0). Here its answer is put into the shape that md2db shows. */

/* eslint-disable @typescript-eslint/no-explicit-any -- The parser's answer has no useful types. */
type Raw = any;
const text = (v: Raw): string | undefined => (typeof v === "string" ? v : v?.value)?.trim() || undefined;
const metaOf = (m: Raw): Record<string, string> => Object.fromEntries(Object.entries(m ?? {}).map(([k, v]: [string, Raw]) => [k, String(v?.value ?? v)]));
/** `@personal` (or `@pii`), `@secret` and `@public` in a note. A database keeps notes as comments, so this is where a migration can say it. */
const TAG = /(^|\s)@(personal|pii|secret|public)\b\.?/gi;
export function tagged(note: string | undefined): { note?: string; tag?: string } {
  const tag = note && [...note.matchAll(TAG)].at(-1)?.[2].toLowerCase();
  return tag ? { note: note.replace(TAG, "").trim() || undefined, tag } : { note };
}
const many = (relation: string) => relation.endsWith("*");
const optional = (relation: string) => relation.startsWith("0");
const COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const colorOf = (c: Raw) => (typeof c === "string" && COLOR.test(c) ? c : undefined);
const cell = (v: Raw) => (v?.value === null || v?.value === undefined ? "" : String(v.value));

export function readDbml(source: string): Read {
  const layout = new MemoryProjectLayout();
  layout.setSource(DEFAULT_ENTRY, source);
  const compiler = new Compiler(layout);
  const errors = compiler.parse.errors(DEFAULT_ENTRY);
  if (errors.length) {
    const problems = errors.map((e: Raw) => ({ line: e.nodeOrToken.startPos.line + 1, message: e.diagnostic as string }));
    return { problems: problems.sort((a, b) => a.line - b.line) };
  }
  const raw: Raw = compiler.parse.rawDb(DEFAULT_ENTRY);
  return raw ? { schema: schemaOf(raw) } : { problems: [{ line: 1, message: "This is not DBML." }] };
}

export function schemaOf(raw: Raw): Schema {
  const enums = (raw.enums ?? []).map((e: Raw) => ({ id: idOf(e.schemaName, e.name), name: e.name, schema: e.schemaName ?? DEFAULT_SCHEMA, values: e.values.map((v: Raw) => ({ name: v.name, note: text(v.note) })) }));
  const isEnum = new Set(enums.map((e: { id: string }) => e.id));
  const columnOf = (f: Raw): Column => {
    const id = idOf(f.type.schemaName, f.type.type_name);
    const d = f.dbdefault;
    const { note, tag } = tagged(text(f.note));
    return {
      name: f.name,
      type: id,
      pk: !!f.pk,
      unique: !!f.unique,
      notNull: !!f.not_null,
      increment: !!f.increment,
      default: d && (d.type === "string" ? `'${d.value}'` : String(d.value)),
      note,
      checks: (f.checks ?? []).map((c: Raw) => c.expression),
      enum: isEnum.has(id) ? id : undefined,
      meta: { ...(tag && { classification: tag }), ...metaOf(f.metadata) },
    };
  };
  const tables: Table[] = (raw.tables ?? []).map((t: Raw) => ({
    id: idOf(t.schemaName, t.name),
    schema: t.schemaName ?? DEFAULT_SCHEMA,
    name: t.name,
    alias: t.alias ?? undefined,
    note: text(t.note),
    color: colorOf(t.headerColor),
    columns: t.fields.map(columnOf),
    indexes: (t.indexes ?? []).map((i: Raw) => ({ name: i.name ?? undefined, columns: i.columns.map((c: Raw) => (c.type === "expression" ? `(${c.value})` : c.value)), unique: !!i.unique, pk: !!i.pk, type: i.type ?? undefined, note: text(i.note) })),
    checks: (t.checks ?? []).map((c: Raw) => c.expression),
    meta: metaOf(t.metadata),
  }));
  const by = new Map(tables.map((t) => [t.id, t]));
  for (const r of raw.records ?? []) {
    const t = by.get(idOf(r.schemaName, r.tableName));
    if (t) t.records = { columns: r.columns, rows: r.values.map((row: Raw[]) => row.map(cell)) };
  }
  for (const t of tables) {
    // A key of several columns is written as an index.
    for (const i of t.indexes) if (i.pk) for (const c of t.columns) if (i.columns.includes(c.name)) c.pk = true;
  }
  const groups = (raw.tableGroups ?? []).map((g: Raw) => {
    const inside = g.tables.map((t: Raw) => idOf(t.schemaName, t.name));
    for (const id of inside) if (by.has(id)) by.get(id)!.group = g.name;
    return { name: g.name, note: text(g.note), color: colorOf(g.color), tables: inside };
  });
  const refs = (raw.refs ?? []).map((r: Raw) => {
    const [a, b]: End[] = r.endpoints.map((e: Raw) => ({ table: idOf(e.schemaName, e.tableName), columns: e.fieldNames, many: many(e.relation), optional: optional(e.relation) }));
    // The key is on the side with many rows. With one on each side, it is where the column is not the primary key.
    const isKey = (e: End) => !!by.get(e.table)?.columns.filter((c) => e.columns.includes(c.name)).every((c) => c.pk);
    const flip = a.many === b.many ? isKey(a) && !isKey(b) : b.many;
    const [from, to] = flip ? [b, a] : [a, b];
    return { id: `${from.table}.${from.columns.join("+")}>${to.table}.${to.columns.join("+")}`, name: r.name ?? undefined, from, to, onDelete: r.onDelete ?? undefined, onUpdate: r.onUpdate ?? undefined, color: colorOf(r.color) };
  });
  return { name: raw.project?.name ?? undefined, database: raw.project?.database_type ?? undefined, note: text(raw.project?.note), tables, refs, enums, groups };
}
