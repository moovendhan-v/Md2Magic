import type { Column, Schema, Table } from "./schema.ts";

/* Writes DBML, and keeps what people wrote when the structure comes from the database again. */

const PLAIN = /^[A-Za-z_]\w*$/;
const name = (s: string) => (PLAIN.test(s) ? s : `"${s.replace(/"/g, "'")}"`);
const id = (s: string) => s.split(".").map(name).join(".");
const quote = (s: string) => (s.includes("\n") ? `'''\n${s.replace(/\\/g, "\\\\").replace(/'''/g, "\\'''").split("\n").map((l) => (l ? `    ${l}` : "")).join("\n")}\n  '''` : `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`);
const code = (s: string) => `\`${s.replace(/`/g, "'")}\``;
const list = (parts: (string | false | undefined)[]) => { const all = parts.filter(Boolean); return all.length ? ` [${all.join(", ")}]` : ""; };
const metas = (m: Record<string, string>) => Object.entries(m).map(([k, v]) => `${name(k)}: ${quote(v)}`);
const type = (t: string) => { const [, base, args = "", array = ""] = /^(.*?)(\([^()]*\))?((?:\[\])*)$/.exec(t)!; return `${base.split(".").every((p) => PLAIN.test(p)) ? base + array : `"${base}${array}"`}${args}`; };
const value = (d: string) => (/^'.*'$/s.test(d) ? quote(d.slice(1, -1)) : /^-?\d+(\.\d+)?$|^(true|false|null)$/i.test(d) ? d : code(d));

export function toText(s: Schema): string {
  const out: string[] = [];
  if (s.name || s.note || s.database) out.push(`Project ${name(s.name ?? "database")} {\n${[s.database && `  database_type: ${quote(s.database)}`, s.note && `  Note: ${quote(s.note)}`].filter(Boolean).join("\n")}\n}`);
  for (const e of s.enums) out.push(`Enum ${id(e.id)} {\n${e.values.map((v) => `  ${name(v.name)}${list([v.note && `note: ${quote(v.note)}`])}`).join("\n")}\n}`);
  for (const t of s.tables) {
    // A key of several columns is an index, and each column is only a part of it.
    const together = t.columns.filter((c) => c.pk).length > 1;
    const column = (c: Column) => `  ${name(c.name)} ${type(c.type)}${list([c.pk && !together && "pk", c.increment && "increment", c.unique && !c.pk && "unique", c.notNull && !c.pk && "not null", c.default !== undefined && `default: ${value(c.default)}`, ...c.checks.map((k) => `check: ${code(k)}`), c.note && `note: ${quote(c.note)}`, ...metas(c.meta)])}`;
    const indexes = [...(together && !t.indexes.some((i) => i.pk) ? [{ columns: t.columns.filter((c) => c.pk).map((c) => c.name), pk: true, unique: false, name: undefined, type: undefined, note: undefined }] : []), ...t.indexes];
    const parts = [t.columns.map(column).join("\n")];
    if (indexes.length) parts.push(`  indexes {\n${indexes.map((i) => `    (${i.columns.map((c) => (/^\(.*\)$/s.test(c) ? code(c.slice(1, -1)) : name(c))).join(", ")})${list([i.pk && "pk", i.unique && "unique", i.type && `type: ${i.type}`, i.name && `name: ${quote(i.name)}`, i.note && `note: ${quote(i.note)}`])}`).join("\n")}\n  }`);
    if (t.checks.length) parts.push(`  checks {\n${t.checks.map((c) => `    ${code(c)}`).join("\n")}\n  }`);
    if (t.note) parts.push(`  Note: ${quote(t.note)}`);
    out.push(`Table ${id(t.id)}${t.alias ? ` as ${name(t.alias)}` : ""}${list([t.color && `headercolor: ${t.color}`, ...metas(t.meta)])} {\n${parts.join("\n\n")}\n}`);
  }
  const refs = s.refs.map((r) => {
    const end = (e: typeof r.from) => `${id(e.table)}.${e.columns.length > 1 ? `(${e.columns.map(name).join(", ")})` : name(e.columns[0])}`;
    const sign = r.from.many ? (r.to.many ? "<>" : ">") : "-";
    return `Ref${r.name ? ` ${name(r.name)}` : ""}: ${end(r.from)} ${sign} ${end(r.to)}${list([r.onDelete && `delete: ${r.onDelete}`, r.onUpdate && `update: ${r.onUpdate}`, r.color && `color: ${r.color}`])}`;
  });
  if (refs.length) out.push(refs.join("\n"));
  for (const g of s.groups) out.push(`TableGroup ${name(g.name)}${list([g.color && `color: ${g.color}`, g.note && `note: ${quote(g.note)}`])} {\n${g.tables.map((t) => `  ${id(t)}`).join("\n")}\n}`);
  for (const t of s.tables) if (t.records) out.push(`records ${id(t.id)}(${t.records.columns.map(name).join(", ")}) {\n${t.records.rows.map((r) => `  ${r.map((v) => (v === "" ? "null" : /^-?\d+(\.\d+)?$|^(true|false)$/.test(v) ? v : quote(v))).join(", ")}`).join("\n")}\n}`);
  return `${out.join("\n\n")}\n`;
}

/** What a column begins with when only the database says something about it. What a person writes is better. */
export const MADE = "Made from other columns: ";
/** The structure of the database, with what people wrote in the file. A comment in the database is newer than the file, so it wins. */
export function merge(file: Schema | undefined, db: Schema): Schema {
  if (!file) return db;
  const old = new Map(file.tables.map((t) => [t.id, t]));
  const there = new Set(db.tables.map((t) => t.id));
  const table = (t: Table): Table => {
    const o = old.get(t.id);
    if (!o) return t;
    return {
      ...t, note: t.note ?? o.note, meta: { ...o.meta, ...t.meta }, color: o.color, alias: o.alias, group: o.group, records: o.records,
      columns: t.columns.map((c) => { const p = o.columns.find((x) => x.name === c.name); return p ? { ...c, note: (c.note?.startsWith(MADE) ? undefined : c.note) ?? p.note ?? c.note, meta: { ...p.meta, ...c.meta } } : c; }),
      indexes: t.indexes.map((i) => ({ ...i, note: i.note ?? o.indexes.find((x) => x.name === i.name && x.columns.join() === i.columns.join())?.note })),
    };
  };
  // The order of the file stays, so that a commit shows only what changed.
  const place = new Map(file.tables.map((t, i) => [t.id, i]));
  const colors = new Map(file.refs.map((r) => [r.id, r.color]));
  return {
    ...file, database: db.database ?? file.database,
    tables: db.tables.map(table).sort((a, b) => (place.get(a.id) ?? 1e9) - (place.get(b.id) ?? 1e9)),
    refs: db.refs.map((r) => ({ ...r, color: colors.get(r.id) })),
    enums: db.enums.map((e) => { const o = file.enums.find((x) => x.id === e.id); return { ...e, values: e.values.map((v) => ({ ...v, note: v.note ?? o?.values.find((x) => x.name === v.name)?.note })) }; }),
    groups: file.groups.map((g) => ({ ...g, tables: g.tables.filter((t) => there.has(t)) })).filter((g) => g.tables.length),
  };
}

/** Puts new DBML into the `dbml` block of a Markdown file. All else stays as it is. */
export function intoMarkdown(md: string, dbml: string): string {
  const found = [...md.matchAll(/^( {0,3})(`{3,}|~{3,})[ \t]*dbml\b[^\n]*\n([\s\S]*?)^ {0,3}\2[`~]*[ \t]*$/gim)];
  if (found.length > 1) throw new Error("This file has several dbml blocks. Put them into one first.");
  if (!found.length) return `${md.trimEnd()}${md.trim() ? "\n\n" : ""}\`\`\`dbml\n${dbml.trim()}\n\`\`\`\n`;
  const [all, , mark] = found[0];
  const at = found[0].index;
  return `${md.slice(0, at)}${mark}dbml\n${dbml.trim()}\n${mark}${md.slice(at + all.length)}`;
}
