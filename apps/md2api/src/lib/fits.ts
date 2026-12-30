import { follow, isObj, type Obj, type Schema } from "./api.ts";
import type { Side } from "./sample.ts";
import { type Shape, shapeOf } from "./shape.ts";

/* Whether a value is what the file says. It only names what is surely wrong, and is quiet when the file is not clear. */

const MOST = 20;
const say = (v: unknown) => { const t = typeof v === "string" ? `“${v}”` : (JSON.stringify(v) ?? "nothing"); return t.length > 60 ? `${t.slice(0, 57)}…` : t; };
const kindOf = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "a list" : typeof v === "object" ? "an object" : typeof v === "string" ? "text" : typeof v === "boolean" ? "true or false" : Number.isInteger(v) ? "a whole number" : "a number");
/** Some patterns take for ever with the wrong text, so those are left out. */
const pattern = (p: unknown) => { if (typeof p !== "string" || p.length > 300 || /\([^()]*[+*}][^()]*\)[+*{]/.test(p)) return undefined; try { return new RegExp(p, "u"); } catch { return undefined; } };
const equal = (a: unknown, b: unknown): boolean => a === b || (typeof a === "object" && typeof b === "object" && JSON.stringify(a) === JSON.stringify(b));

export function misfits(root: Obj, schema: Schema | undefined, value: unknown, side: Side, name = "", deep = 0): string[] {
  if (schema === undefined || deep > 30) return [];
  const s = shapeOf(root, schema);
  const here = name || (side === "send" ? "The body" : "The answer");
  if (s.kind === "any") return [];
  if (value === null) return s.nullable || s.kind === "nothing" || s.values?.some((v) => v.value === null) || /nothing/.test(s.type) ? [] : [`${here} is null, and the file does not allow that`];
  if (s.fixed) return equal(s.fixed.value, value) ? [] : [`${here} is ${say(value)}, and should be ${say(s.fixed.value)}`];
  if (s.values?.length && !s.values.some((v) => equal(v.value, value))) return [`${here} is ${say(value)}, which is not one of ${s.values.slice(0, 8).map((v) => say(v.value)).join(", ")}${s.values.length > 8 ? " and others" : ""}`];
  const out: string[] = [];
  const at = (k: string) => (name ? `${name}.${k}` : k);
  if (s.kind === "list") {
    if (!Array.isArray(value)) return [`${here} is ${kindOf(value)}, and should be a list`];
    value.slice(0, 100).forEach((v, i) => { if (out.length < MOST) out.push(...misfits(root, s.places?.[i] ?? s.items, v, side, `${name}[${i}]`, deep + 1)); });
  } else if (s.kind === "object") {
    // What has no fields of its own can be anything that one of its kinds allows.
    if (s.props.length && !isObj(value) && !s.groups.length) return [`${here} is ${kindOf(value)}, and should be an object`];
    if (isObj(value)) for (const p of s.props) {
      if (p.rule || out.length >= MOST) continue;
      const f = shapeOf(root, p.schema);
      if (!Object.hasOwn(value, p.name)) { if (p.required && !(side === "send" ? f.readOnly : f.writeOnly)) out.push(`${at(p.name)} is missing`); } else out.push(...misfits(root, p.schema, value[p.name], side, at(p.name), deep + 1));
    }
    if (isObj(value) && isObj(s.extra)) for (const [k, v] of Object.entries(value).slice(0, 100)) if (!s.props.some((p) => p.name === k || p.rule) && out.length < MOST) out.push(...misfits(root, s.extra, v, side, at(k), deep + 1));
    for (const g of s.groups) {
      if (g.how === "depends") continue;
      const tries = g.choices.map((c) => ({ c, bad: misfits(root, c.schema, value, side, name, deep + 1) }));
      if (tries.some((t) => !t.bad.length)) continue;
      // The kind that it says it is, or else the one that is nearest.
      const says = g.by && isObj(value) ? tries.find((t) => t.c.label.split(" or ").includes(String(value[g.by!]))) : undefined;
      out.push(...(says ?? tries.sort((a, b) => a.bad.length - b.bad.length)[0]).bad);
    }
  } else if (s.kind === "value") out.push(...one(root, schema, s, value, here));
  return [...new Set(out)].slice(0, MOST);
}
function one(root: Obj, schema: Schema, s: Shape, value: unknown, here: string): string[] {
  if (s.type === "file") return [];
  const can = s.type.split(/, | or /);
  const is = typeof value === "string" ? ["text"] : typeof value === "boolean" ? ["true", "false"] : typeof value === "number" ? (Number.isInteger(value) ? ["whole number", "number"] : ["number"]) : [];
  if (!is.some((k) => can.includes(k))) return [`${here} is ${kindOf(value)}, and should be ${/^(text|true)/.test(s.type) ? s.type : `a ${s.type}`}`];
  const raw = follow(root, schema).value;
  if (!isObj(raw)) return [];
  const out: string[] = [];
  if (typeof value === "string") {
    const n = [...value].length;
    if (typeof raw.minLength === "number" && n < raw.minLength) out.push(`${here} has ${n} characters, and needs at least ${raw.minLength}`);
    if (typeof raw.maxLength === "number" && n > raw.maxLength) out.push(`${here} has ${n} characters, and may have ${raw.maxLength}`);
    const p = pattern(raw.pattern);
    if (p && n < 1000 && !p.test(value)) out.push(`${here} is ${say(value)}, which does not fit ${raw.pattern}`);
  }
  if (typeof value === "number") {
    if (typeof raw.minimum === "number" && (value < raw.minimum || (raw.exclusiveMinimum === true && value === raw.minimum))) out.push(`${here} is ${value}, and the smallest is ${raw.minimum}`);
    if (typeof raw.maximum === "number" && (value > raw.maximum || (raw.exclusiveMaximum === true && value === raw.maximum))) out.push(`${here} is ${value}, and the largest is ${raw.maximum}`);
    if (typeof raw.exclusiveMinimum === "number" && value <= raw.exclusiveMinimum) out.push(`${here} is ${value}, and has to be more than ${raw.exclusiveMinimum}`);
    if (typeof raw.exclusiveMaximum === "number" && value >= raw.exclusiveMaximum) out.push(`${here} is ${value}, and has to be less than ${raw.exclusiveMaximum}`);
  }
  return out;
}
