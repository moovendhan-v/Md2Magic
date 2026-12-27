import type { Client } from "pg";
import { tagged } from "../src/lib/dbml.ts";
import { MADE } from "../src/lib/write.ts";
import { DEFAULT_SCHEMA, idOf, type Schema, type Table } from "../src/lib/schema.ts";

/* Reads the structure of a Postgres database. It only asks the catalog, never a table with data. */

const RULE: Record<string, string | undefined> = { a: undefined, r: "restrict", c: "cascade", n: "set null", d: "set default" };
const OURS = `n.nspname not in ('pg_catalog','information_schema') and n.nspname !~ '^pg_(toast|temp)' and not exists (select 1 from pg_depend x where x.objid = c.oid and x.classid = 'pg_class'::regclass and x.deptype = 'e')`;

export async function readPostgres(url: string): Promise<Schema> {
  const { default: pg } = await import("pg");
  const db: Client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 15_000 });
  await db.connect();
  try {
    await db.query("begin transaction read only");
    const all = async <T>(sql: string) => (await db.query(sql)).rows as T[];
    const tables = await all<{ oid: number; schema: string; name: string; note: string | null }>(`select c.oid::int8::text oid, n.nspname schema, c.relname name, obj_description(c.oid, 'pg_class') note from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r','p') and not c.relispartition and ${OURS} order by n.nspname <> 'public', n.nspname, c.relname`);
    const columns = await all<{ oid: number; n: number; name: string; type: string; ts: string; tn: string; tt: string; required: boolean; value: string | null; identity: string; generated: string; note: string | null }>(`select a.attrelid::int8::text oid, a.attnum n, a.attname name, format_type(a.atttypid, a.atttypmod) type, tn.nspname ts, t.typname tn, t.typtype tt, a.attnotnull required, pg_get_expr(d.adbin, d.adrelid) value, a.attidentity identity, a.attgenerated generated, col_description(a.attrelid, a.attnum) note from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace join pg_type t on t.oid = a.atttypid join pg_namespace tn on tn.oid = t.typnamespace left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum where a.attnum > 0 and not a.attisdropped and c.relkind in ('r','p') and ${OURS} order by a.attrelid, a.attnum`);
    const rules = await all<{ oid: number; kind: string; name: string; keys: number[] | null; to: number | null; tokeys: number[] | null; del: string; upd: string; text: string }>(`select k.conrelid::int8::text oid, k.contype kind, k.conname name, k.conkey::int[] keys, nullif(k.confrelid, 0)::int8::text "to", k.confkey::int[] tokeys, k.confdeltype del, k.confupdtype upd, pg_get_constraintdef(k.oid, true) text from pg_constraint k join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace where k.contype in ('p','u','f','c') and k.conparentid = 0 and ${OURS} order by k.conname`);
    const indexes = await all<{ oid: number; name: string; uniq: boolean; method: string; parts: string[]; note: string | null; partial: string | null }>(`select i.indrelid::int8::text oid, ic.relname name, i.indisunique uniq, am.amname method, array(select pg_get_indexdef(i.indexrelid, g, true) from generate_series(1, i.indnkeyatts) g) parts, obj_description(i.indexrelid, 'pg_class') note, pg_get_expr(i.indpred, i.indrelid, true) partial from pg_index i join pg_class ic on ic.oid = i.indexrelid join pg_am am on am.oid = ic.relam join pg_class c on c.oid = i.indrelid join pg_namespace n on n.oid = c.relnamespace where not i.indisprimary and not exists (select 1 from pg_constraint k where k.conindid = i.indexrelid and k.contype = 'u') and ${OURS} order by ic.relname`);
    const enums = await all<{ schema: string; name: string; values: string[] }>(`select n.nspname schema, t.typname name, array_agg(e.enumlabel::text order by e.enumsortorder) "values" from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace where n.nspname not in ('pg_catalog','information_schema') and not exists (select 1 from pg_depend x where x.objid = t.oid and x.classid = 'pg_type'::regclass and x.deptype = 'e') group by 1, 2 order by 1, 2`);

    const of = <T extends { oid: number }>(rows: T[], oid: number) => rows.filter((r) => r.oid === oid);
    const byNumber = (oid: number, keys: number[] | null) => (keys ?? []).map((k) => columns.find((c) => c.oid === oid && c.n === k)!.name);
    const byOid = new Map(tables.map((t) => [t.oid, t]));
    const out: Table[] = tables.map((t) => {
      const mine = of(rules, t.oid);
      const pk = byNumber(t.oid, mine.find((r) => r.kind === "p")?.keys ?? null);
      const unique = mine.filter((r) => r.kind === "u").map((r) => ({ name: r.name, columns: byNumber(t.oid, r.keys) }));
      const checks = mine.filter((r) => r.kind === "c");
      return {
        id: idOf(t.schema, t.name), schema: t.schema, name: t.name, note: t.note?.trim() || undefined, meta: {}, checks: checks.map((c) => tidy(c.text.replace(/^CHECK \((.*)\)( NOT VALID)?$/s, "$1"))),
        columns: of(columns, t.oid).map((c) => {
          const serial = /^nextval\(/.test(c.value ?? "") || !!c.identity;
          const { note, tag } = tagged(c.note ?? undefined);
          return {
            name: c.name, type: c.tt === "e" ? idOf(c.ts, c.tn) : short(c.type), pk: pk.includes(c.name), unique: unique.some((u) => u.columns.length === 1 && u.columns[0] === c.name),
            notNull: c.required, increment: serial, default: serial || c.value === null ? undefined : c.generated ? undefined : plain(tidy(c.value)), note: note ?? (c.generated ? `${MADE}${tidy(c.value ?? "")}` : undefined), checks: [], enum: c.tt === "e" ? idOf(c.ts, c.tn) : undefined, meta: tag ? { classification: tag } : ({} as Record<string, string>),
          };
        }),
        indexes: [
          ...(pk.length > 1 ? [{ columns: pk, unique: false, pk: true }] : []),
          ...unique.filter((u) => u.columns.length > 1).map((u) => ({ ...u, unique: true, pk: false })),
          ...of(indexes, t.oid).map((i) => ({ name: i.name, columns: i.parts.map((p) => (/^[a-z_]\w*$/.test(p) ? p : /^"[^"]+"$/.test(p) ? p.slice(1, -1) : `(${tidy(p.replace(/^\((.*)\)$/s, "$1"))})`)), unique: i.uniq, pk: false, type: /^(btree|hash)$/.test(i.method) && i.method !== "btree" ? i.method : undefined, note: [i.note, i.partial && `Only for rows where ${tidy(i.partial)}.`].filter(Boolean).join(" ") || undefined })),
        ],
      };
    });
    const refs = rules.filter((r) => r.kind === "f" && byOid.has(r.oid) && byOid.has(r.to!)).map((r) => {
      const [f, t] = [out[tables.findIndex((x) => x.oid === r.oid)], out[tables.findIndex((x) => x.oid === r.to)]];
      const [from, to] = [byNumber(r.oid, r.keys), byNumber(r.to!, r.tokeys)];
      const pk = f.columns.filter((c) => c.pk).map((c) => c.name);
      const same = (a: string[]) => a.length === from.length && a.every((c) => from.includes(c));
      const single = same(pk) || (from.length === 1 && f.columns.some((c) => c.name === from[0] && c.unique)) || f.indexes.some((i) => i.unique && same(i.columns) && !i.note?.includes("Only for rows"));
      return { id: `${f.id}.${from.join("+")}>${t.id}.${to.join("+")}`, from: { table: f.id, columns: from, many: !single, optional: false }, to: { table: t.id, columns: to, many: false, optional: false }, onDelete: RULE[r.del], onUpdate: RULE[r.upd] };
    });
    return { database: "PostgreSQL", tables: out, refs, enums: enums.map((e) => ({ id: idOf(e.schema, e.name), schema: e.schema ?? DEFAULT_SCHEMA, name: e.name, values: e.values.map((name) => ({ name })) })), groups: [] };
  } finally { await db.end(); }
}
/** The short names that people write themselves. */
const short = (t: string) => t.replace("character varying", "varchar").replace(/^character\b/, "char").replace(/^timestamp(\(\d\))? with time zone/, "timestamptz$1").replace(/^timestamp(\(\d\))? without time zone/, "timestamp$1").replace(/^time(\(\d\))? with time zone/, "timetz$1").replace(/^time(\(\d\))? without time zone/, "time$1");
/** 'open'::order_status as 'open'. */
const plain = (v: string) => v.replace(/^('(?:[^']|'')*'|-?[\d.]+|true|false)::[\w. "]+(\(\d+(,\d+)?\))?(\[\])?$/, "$1").replace(/^'(.*)'$/s, (_, s: string) => `'${s.replace(/''/g, "'")}'`);
/** Postgres writes a type behind each value. `status = ANY (ARRAY['a'::text])` is `status in ('a')` to a reader. */
const tidy = (v: string) => v
  .replace(/::(?:character varying|timestamp with(?:out)? time zone|double precision|"?[a-z_]\w*"?(?:\."?[a-z_]\w*"?)?)(?:\(\d+(?:,\d+)?\))?(?:\[\])?/gi, "")
  .replace(/(?<![\w"])\((\w+)\) (?==|<>|!?~|IS)/g, "$1 ")
  .replace(/\(\((\w+)\)\)/g, "($1)")
  .replace(/= ANY \(\(?ARRAY\[((?:'[^']*'|[-\d.]+)(?:, (?:'[^']*'|[-\d.]+))*)\]\)?\)/g, "in ($1)");
