import { tagged } from "../src/lib/dbml.ts";
import type { Schema, Table } from "../src/lib/schema.ts";

/* Reads the structure of a MySQL or MariaDB database. It only asks information_schema, never a table with data. */

type Row = Record<string, string | number | null>;
export async function readMysql(url: string): Promise<Schema> {
  const mysql = await import("mysql2/promise");
  const db = await mysql.createConnection({ uri: url.replace(/^mariadb:/, "mysql:"), connectTimeout: 15_000 });
  try {
    const all = async (sql: string) => ((await db.query(sql))[0] as Row[]).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k.toLowerCase(), Buffer.isBuffer(v) ? String(v) : v])) as Row);
    const here = "table_schema = database()";
    const tables = await all(`select table_name, table_comment from information_schema.tables where ${here} and table_type = 'BASE TABLE' order by table_name`);
    const columns = await all(`select table_name, column_name, column_type, is_nullable, column_default, extra, column_comment from information_schema.columns where ${here} order by table_name, ordinal_position`);
    const parts = await all(`select table_name, index_name, column_name, non_unique, index_type, index_comment from information_schema.statistics where ${here} order by table_name, index_name, seq_in_index`);
    const keys = await all(`select k.table_name, k.constraint_name, k.column_name, k.referenced_table_name, k.referenced_column_name, r.delete_rule, r.update_rule from information_schema.key_column_usage k join information_schema.referential_constraints r on r.constraint_schema = k.constraint_schema and r.constraint_name = k.constraint_name and r.table_name = k.table_name where k.${here} and k.referenced_table_schema = database() order by k.table_name, k.constraint_name, k.ordinal_position`);
    const [{ v }] = await all("select version() v");
    const maria = /maria/i.test(String(v));

    const enums = new Map<string, string[]>();
    const out: Table[] = tables.map(({ table_name: name, table_comment: note }) => {
      const by = Map.groupBy(parts.filter((p) => p.table_name === name), (p) => String(p.index_name));
      const pk = by.get("PRIMARY")?.map((p) => String(p.column_name)) ?? [];
      const indexes = [...by].filter(([n]) => n !== "PRIMARY").map(([n, p]) => ({ name: n, columns: p.map((x) => String(x.column_name ?? "(expression)")), unique: !Number(p[0].non_unique), pk: false, note: String(p[0].index_comment ?? "") || undefined }));
      const own = new Set(keys.filter((k) => k.table_name === name).map((k) => String(k.constraint_name)));
      const fkColumns = (k: string) => keys.filter((x) => x.table_name === name && x.constraint_name === k).map((x) => String(x.column_name)).join();
      return {
        id: String(name), schema: "public", name: String(name), note: String(note ?? "").trim() || undefined, meta: {}, checks: [],
        columns: columns.filter((c) => c.table_name === name).map((c) => {
          const { note, tag } = tagged(String(c.column_comment ?? "") || undefined);
          const values = /^enum\((.*)\)$/i.exec(String(c.column_type))?.[1];
          const type = values ? `${name}_${c.column_name}` : String(c.column_type);
          if (values) enums.set(type, [...values.matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'")));
          const auto = /auto_increment/i.test(String(c.extra));
          const d = c.column_default === null ? undefined : String(c.column_default);
          // MariaDB gives text with its quotes, and NULL as a word. MySQL gives text without them.
          const value = d === undefined || d === "NULL" ? undefined : maria || /^-?[\d.]+$/.test(d) || /DEFAULT_GENERATED/i.test(String(c.extra)) || /^current_timestamp/i.test(d) ? d : `'${d}'`;
          return { name: String(c.column_name), type, pk: pk.includes(String(c.column_name)), unique: indexes.some((i) => i.unique && i.columns.length === 1 && i.columns[0] === c.column_name), notNull: c.is_nullable === "NO", increment: auto, default: value, note, checks: [], enum: values ? type : undefined, meta: tag ? { classification: tag } : ({} as Record<string, string>) };
        }),
        // MySQL makes an index for each key by itself. A unique column says so itself.
        indexes: [...(pk.length > 1 ? [{ columns: pk, unique: false, pk: true }] : []), ...indexes.filter((i) => !(!i.unique && [...own].some((k) => i.name === k || (i.name === i.columns[0] && fkColumns(k) === i.columns.join()))) && !(i.unique && i.columns.length === 1))],
      };
    });
    const refs = [...Map.groupBy(keys, (k) => `${k.table_name}\0${k.constraint_name}`).values()].map((k) => {
      const f = out.find((t) => t.id === k[0].table_name)!;
      const [from, to] = [k.map((x) => String(x.column_name)), k.map((x) => String(x.referenced_column_name))];
      const same = (a: string[]) => a.length === from.length && a.every((c) => from.includes(c));
      const single = same(f.columns.filter((c) => c.pk).map((c) => c.name)) || f.columns.some((c) => c.unique && same([c.name])) || f.indexes.some((i) => i.unique && same(i.columns));
      const rule = (r: unknown) => { const s = String(r).toLowerCase(); return /no action|restrict/.test(s) ? undefined : s; };
      return { id: `${f.id}.${from.join("+")}>${k[0].referenced_table_name}.${to.join("+")}`, from: { table: f.id, columns: from, many: !single, optional: false }, to: { table: String(k[0].referenced_table_name), columns: to, many: false, optional: false }, onDelete: rule(k[0].delete_rule), onUpdate: rule(k[0].update_rule) };
    });
    return { database: maria ? "MariaDB" : "MySQL", tables: out, refs, enums: [...enums].map(([name, values]) => ({ id: name, schema: "public", name, values: values.map((v) => ({ name: v })) })), groups: [] };
  } finally { await db.end(); }
}
