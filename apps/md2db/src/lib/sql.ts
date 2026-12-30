import { exporter, importer } from "@dbml/core";
import { readDbml } from "./dbml.ts";
import type { Problem, Read } from "./schema.ts";

export const DIALECTS = [["postgres", "PostgreSQL"], ["mysql", "MySQL"], ["mssql", "SQL Server"], ["oracle", "Oracle"]] as const;
export type Dialect = (typeof DIALECTS)[number][0];

/** The words that only one of them has come first. */
function likely(sql: string): Dialect[] {
  const all: Dialect[] = ["postgres", "mysql", "mssql", "oracle"];
  const first: Dialect = /`\w+`|\bauto_increment\b|\bengine\s*=/i.test(sql) ? "mysql" : /\[\w+\]\.?\[?|\bidentity\s*\(|\bnvarchar\b|^\s*go\s*$/im.test(sql) ? "mssql" : /\bvarchar2\b|\bnumber\s*\(/i.test(sql) ? "oracle" : "postgres";
  return [first, ...all.filter((d) => d !== first)];
}

function problemsOf(e: unknown): Problem[] {
  const list = (e as { diags?: { message: string; location?: { start?: { line: number } } }[] }).diags;
  return list?.length ? list.slice(0, 20).map((d) => ({ line: d.location?.start?.line ?? 1, message: d.message })) : [{ line: 1, message: e instanceof Error ? e.message : String(e) }];
}

export function toDbml(sql: string): { dbml: string; dialect: Dialect } | { problems: Problem[] } {
  let problems: Problem[] | undefined;
  for (const dialect of likely(sql)) {
    try {
      const dbml = importer.import(sql, dialect);
      if (/^\s*Table\b/m.test(dbml)) return { dbml, dialect };
      problems ??= [{ line: 1, message: "There is no CREATE TABLE in it." }];
    } catch (e) {
      problems ??= problemsOf(e);
    }
  }
  return { problems: problems! };
}

export function readSql(sql: string): Read {
  const got = toDbml(sql);
  if ("problems" in got) return got;
  const read = readDbml(got.dbml);
  return read.schema ? { schema: { ...read.schema, database: DIALECTS.find(([d]) => d === got.dialect)![1] } } : read;
}

export const toSql = (dbml: string, dialect: Dialect): string => exporter.export(dbml, dialect);
