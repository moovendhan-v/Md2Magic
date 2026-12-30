import type { Column, Schema } from "./schema.ts";

/* What a change can break. It follows from the two versions alone: nobody has looked at the code or at the rows. */

export interface Risk { table?: string; what: string; why: string }

/** Whether each value of the first type is also one of the second. Undefined when that is not known. */
function fits(was: string, is: string): boolean | undefined {
  const parse = (t: string) => { const [, name, args] = /^([^(]+?)\s*(?:\(([^)]*)\))?$/.exec(t.toLowerCase().trim()) ?? [, t, undefined]; return { name: name!, args: args?.split(",").map(Number) }; };
  const [a, b] = [parse(was), parse(is)];
  const WHOLE = ["tinyint", "smallint", "int2", "smallserial", "int", "integer", "int4", "serial", "bigint", "int8", "bigserial"];
  const size = (n: string) => (n === "tinyint" ? 0 : /small|int2/.test(n) ? 1 : /big|int8/.test(n) ? 3 : 2);
  if (WHOLE.includes(a.name) && WHOLE.includes(b.name)) return size(a.name) <= size(b.name);
  const TEXT = /^(var)?char(acter)?( varying)?$|^n?varchar2?$/;
  if (TEXT.test(a.name) && b.name === "text") return true;
  if (TEXT.test(b.name) && (a.name === "text" || TEXT.test(a.name))) return !b.args || (!!a.args && a.args[0] <= b.args[0]);
  if (a.name === b.name && a.args && b.args) return a.args.every((n, i) => n <= (b.args![i] ?? 0));
  return undefined;
}

export function risks(was: Schema, is: Schema): Risk[] {
  const out: Risk[] = [];
  const now = new Map(is.tables.map((t) => [t.id, t]));
  for (const a of was.tables) {
    const b = now.get(a.id);
    const add = (what: string, why: string) => out.push({ table: a.id, what, why });
    if (!b) { add(`Table ${a.id} is gone`, "Its rows are lost, and code that still uses it fails. Was it renamed? Then the rows have to be moved."); continue; }
    const columns = new Map(b.columns.map((c) => [c.name, c]));
    const before = new Set(a.columns.map((c) => c.name));
    for (const c of a.columns) {
      const d = columns.get(c.name);
      if (!d) { add(`${c.name} is gone`, "What was in it is lost, and code that still reads or writes it fails."); continue; }
      if (c.type !== d.type) {
        const ok = fits(c.type, d.type);
        if (ok === false) add(`${c.name}: ${c.type} becomes ${d.type}`, "Values that are too large for it stop the change.");
        else if (ok === undefined) add(`${c.name}: ${c.type} becomes ${d.type}`, "Each value has to be converted, and code that expects the old type may fail.");
      }
      if (!needed(c) && needed(d)) add(`${c.name} must have a value now`, "Rows without one stop the change. Fill them first.");
      if (!c.unique && d.unique && !d.pk) add(`${c.name} must be unique now`, "Two rows with the same value stop the change.");
      if (c.default && !d.default && needed(d)) add(`${c.name} has no default any more`, "Code that leaves it out fails.");
    }
    for (const c of b.columns) if (!before.has(c.name) && needed(c) && !c.default && !c.increment) add(`${c.name} is new and must have a value`, "It fails if the table has rows, and code that adds rows without it fails. Give it a default, or fill it in two steps.");
    const had = new Set(a.indexes.map((i) => i.columns.join()));
    for (const i of b.indexes) if (i.unique && !had.has(i.columns.join()) && i.columns.every((c) => before.has(c))) add(`${i.columns.join(" and ")} must be unique ${i.columns.length > 1 ? "together " : ""}now`, "Two rows with the same values stop the change.");
    const refs = new Map(was.refs.filter((r) => r.from.table === a.id).map((r) => [r.id, r]));
    for (const r of is.refs.filter((x) => x.from.table === a.id)) {
      const old = refs.get(r.id);
      const name = r.from.columns.join(" and ");
      if (!old && r.from.columns.every((c) => before.has(c)) && was.tables.some((t) => t.id === r.to.table)) add(`${name} must exist in ${r.to.table} now`, `Rows that point to something that is not there stop the change.`);
      if (old && r.onDelete === "cascade" && old.onDelete !== "cascade") add(`Deleting from ${r.to.table} now deletes here too`, "Rows disappear that stayed before.");
    }
  }
  const enums = new Map(is.enums.map((e) => [e.id, e]));
  for (const e of was.enums) {
    const values = enums.get(e.id)?.values.map((v) => v.name);
    const gone = e.values.map((v) => v.name).filter((v) => values && !values.includes(v));
    if (gone.length) out.push({ what: `${e.id} has no ${gone.join(", ")} any more`, why: "Rows and code that still use it fail." });
  }
  const events = new Map(is.events?.map((e) => [e.name, e]));
  for (const e of was.events ?? []) {
    const now = events.get(e.name);
    if (!now) { out.push({ what: `Event ${e.name} is gone`, why: e.to.length ? `${e.to.join(" and ")} still wait${e.to.length === 1 ? "s" : ""} for it.` : "Look for who still waits for it." }); continue; }
    const gone = e.data.map((d) => d.name).filter((n) => !now.data.some((d) => d.name === n));
    if (gone.length) out.push({ what: `Event ${e.name} has no ${gone.join(", ")} any more`, why: `Those who listen may need it: ${now.to.join(", ") || "nobody is written down"}.` });
  }
  const before = new Map(was.settings?.map((s) => [s.name, s]));
  for (const s of was.settings ? is.settings ?? [] : []) if (!s.optional && (before.get(s.name)?.optional ?? true)) out.push({ what: `Setting ${s.name} is needed now`, why: "Set it everywhere before the new code runs." });
  return out;
}
const needed = (c: Column) => c.notNull || c.pk;
