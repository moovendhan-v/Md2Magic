/** A database as md2db shows it. Everything else is made from this. */
export interface Column {
  name: string;
  type: string;
  pk: boolean;
  unique: boolean;
  notNull: boolean;
  increment: boolean;
  /** As it is written: `now()` is code, 'open' is text. */
  default?: string;
  note?: string;
  checks: string[];
  /** The id of its enum. */
  enum?: string;
  meta: Record<string, string>;
}
export interface Index { name?: string; columns: string[]; unique: boolean; pk: boolean; type?: string; note?: string }
export interface Table {
  /** `core.users`, or `users` in the default schema. */
  id: string;
  schema: string;
  name: string;
  alias?: string;
  note?: string;
  color?: string;
  columns: Column[];
  indexes: Index[];
  checks: string[];
  group?: string;
  meta: Record<string, string>;
  records?: { columns: string[]; rows: string[][] };
}
/** How many rows can be on this side: one, or many; and whether there may be none. */
export interface End { table: string; columns: string[]; many: boolean; optional: boolean }
/** `from` holds the key that points to `to`. */
export interface Ref { id: string; name?: string; from: End; to: End; onDelete?: string; onUpdate?: string; color?: string }
export interface Enum { id: string; name: string; schema: string; values: { name: string; note?: string }[] }
export interface Group { name: string; note?: string; color?: string; tables: string[] }
/** Something one part of the system tells the others. */
export interface Event { name: string; note?: string; from: string[]; to: string[]; tables: string[]; data: { name: string; tag?: string }[]; line: number }
/** The name of an environment variable. Its value is never kept. */
export interface Setting { name: string; note?: string; optional: boolean; secret: boolean; line: number; /** There is something behind the =, and it looks like a secret. */ hasValue: boolean }
export interface Schema {
  name?: string;
  database?: string;
  note?: string;
  tables: Table[];
  refs: Ref[];
  enums: Enum[];
  groups: Group[];
  events?: Event[];
  settings?: Setting[];
}
export interface Problem { line: number; message: string }
export type Read = { schema: Schema; problems?: undefined } | { schema?: undefined; problems: Problem[] };

export const DEFAULT_SCHEMA = "public";
export const idOf = (schema: string | null | undefined, name: string) => (schema && schema !== DEFAULT_SCHEMA ? `${schema}.${name}` : name);
export const empty = (): Schema => ({ tables: [], refs: [], enums: [], groups: [] });

/** The first sentence of a note, as plain text. */
export function firstSentence(note: string | undefined): string {
  const line = (note ?? "").split(/\n\s*\n/).map((p) => p.replace(/^#+ .*$/gm, "").trim()).find(Boolean) ?? "";
  const plain = line.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|`)/g, "").replace(/^[-*>] /gm, "").replace(/\s+/g, " ").trim();
  return /^.*?[.!?](?=\s|$)/.exec(plain)?.[0] ?? plain;
}
