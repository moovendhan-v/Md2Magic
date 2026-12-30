import { follow, isObj, list, type Obj, type Schema } from "./api.ts";

/* A schema as people see it: what kind of value it is, what is in it, and its rules in words. */

export interface Prop { name: string; required: boolean; schema: Schema; /** The name is a rule, not a name. */ rule?: boolean }
export interface Choice { label: string; schema: Schema }
export interface Group { how: "one of" | "any of" | "depends"; choices: Choice[]; by?: string }
export interface Shape {
  /** In words, such as "string", "Parcel" or "list of Parcel". */
  type: string;
  kind: "object" | "list" | "value" | "any" | "nothing";
  name?: string; title?: string; note?: string; format?: string; nullable: boolean; deprecated: boolean; readOnly: boolean; writeOnly: boolean;
  /** Its rules in words, such as "1 to 40 characters". */
  rules: string[];
  values?: { value: unknown; note?: string }[]; fixed?: { value: unknown }; default?: { value: unknown }; examples: unknown[];
  props: Prop[]; /** What else may be in it. */ extra?: Schema; items?: Schema; places?: Schema[]; groups: Group[];
}

const inOne = (a: unknown, b: unknown) => (a === undefined ? b : b === undefined ? a : { allOf: [a, b] });
/** All parts of `allOf` in one schema. What they allow one of stays in "x-groups". */
function flat(root: Obj, raw: unknown, seen: ReadonlySet<unknown>): Obj | boolean {
  const { value } = follow(root, raw);
  if (typeof value === "boolean") return value;
  if (!isObj(value) || seen.has(value)) return { "x-groups": [] };
  const inside = new Set(seen).add(value);
  const { allOf, oneOf, anyOf, if: when, then, else: other, ...own } = value;
  const groups: Obj[] = [];
  if (Array.isArray(oneOf)) groups.push({ how: "one of", of: oneOf, by: own.discriminator });
  if (Array.isArray(anyOf)) groups.push({ how: "any of", of: anyOf, by: own.discriminator });
  if (when !== undefined && (then !== undefined || other !== undefined)) groups.push({ how: "depends", of: [then ?? true, other ?? true], when });
  let out: Obj = { ...own, "x-groups": groups };
  for (const part of list(allOf)) {
    const p = flat(root, part, inside);
    if (typeof p === "boolean") continue;
    const was = out;
    out = { ...p, ...was };
    // The words that are nearest count, and rules count together.
    if (was.properties || p.properties) out.properties = Object.fromEntries([...new Set([...Object.keys(p.properties ?? {}), ...Object.keys(was.properties ?? {})])].map((k) => [k, inOne(p.properties?.[k], was.properties?.[k])]));
    if (was.required || p.required) out.required = [...new Set([...list(p.required), ...list(was.required)])];
    if (Array.isArray(was.enum) && Array.isArray(p.enum)) out.enum = was.enum.filter((v) => p.enum.includes(v));
    for (const k of ["minimum", "minLength", "minItems", "minProperties"]) if (typeof was[k] === "number" && typeof p[k] === "number") out[k] = Math.max(was[k], p[k]);
    for (const k of ["maximum", "maxLength", "maxItems", "maxProperties"]) if (typeof was[k] === "number" && typeof p[k] === "number") out[k] = Math.min(was[k], p[k]);
    out["x-groups"] = [...p["x-groups"], ...was["x-groups"]];
  }
  return out;
}
const isNull = (s: unknown) => isObj(s) && (s.type === "null" || (Array.isArray(s.enum) && s.enum.length === 1 && s.enum[0] === null) || ("const" in s && s.const === null));

const say = (v: unknown) => (typeof v === "string" ? `“${v}”` : JSON.stringify(v));
export const listed = (l: string[], word = "and") => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} ${word} ${l.at(-1)}`);
/** What an `if` asks, in words. */
function condition(root: Obj, raw: unknown): string {
  const s = flat(root, raw, new Set());
  if (typeof s === "boolean") return "always";
  const asks = Object.entries(s.properties ?? {}).flatMap(([k, p]) => {
    const f = flat(root, p, new Set());
    if (typeof f === "boolean") return [];
    if ("const" in f) return [`${k} is ${say(f.const)}`];
    if (Array.isArray(f.enum)) return [`${k} is ${listed(f.enum.map(say), "or")}`];
    return [`${k} fits`];
  });
  return asks.length ? asks.join(" and ") : list(s.required).length ? `${listed(list(s.required).map(String))} is there` : "a condition holds";
}

const count = (min: unknown, max: unknown, one: string, many: string) => {
  const [a, b] = [typeof min === "number" && min > 0 ? min : undefined, typeof max === "number" ? max : undefined];
  if (a === undefined && b === undefined) return undefined;
  if (a === b) return `exactly ${a} ${a === 1 ? one : many}`;
  return a === undefined ? `at most ${b} ${b === 1 ? one : many}` : b === undefined ? `at least ${a} ${a === 1 ? one : many}` : `${a} to ${b} ${many}`;
};
function rulesOf(s: Obj): string[] {
  const out: (string | false | undefined)[] = [];
  const [min, max] = [s.minimum, s.maximum];
  // In 3.0, "exclusive" is yes or no. Since 3.1 it is the number.
  const over = typeof s.exclusiveMinimum === "number" ? s.exclusiveMinimum : s.exclusiveMinimum === true ? min : undefined;
  const under = typeof s.exclusiveMaximum === "number" ? s.exclusiveMaximum : s.exclusiveMaximum === true ? max : undefined;
  if (over === undefined && under === undefined && typeof min === "number" && typeof max === "number") out.push(`${min} to ${max}`);
  else out.push(over !== undefined ? `more than ${over}` : typeof min === "number" && `at least ${min}`, under !== undefined ? `less than ${under}` : typeof max === "number" && `at most ${max}`);
  out.push(typeof s.multipleOf === "number" && (s.multipleOf === 0.01 ? "at most 2 decimals" : `a multiple of ${s.multipleOf}`));
  out.push(count(s.minLength, s.maxLength, "character", "characters"), count(s.minItems, s.maxItems, "item", "items"), count(s.minProperties, s.maxProperties, "field", "fields"));
  out.push(typeof s.pattern === "string" && `fits ${s.pattern}`, s.uniqueItems === true && "no item twice");
  out.push(s.contains !== undefined && `${count(s.minContains ?? 1, s.maxContains, "item", "items")} of a certain kind`);
  out.push(typeof s.contentEncoding === "string" && `written as ${s.contentEncoding}`, typeof s.contentMediaType === "string" && `holds ${s.contentMediaType}`);
  if (isObj(s.dependentRequired)) for (const [k, need] of Object.entries(s.dependentRequired)) out.push(`with ${k}, ${listed(list(need).map(String))} must be there too`);
  if (isObj(s.propertyNames) && typeof s.propertyNames.pattern === "string") out.push(`names fit ${s.propertyNames.pattern}`);
  if (isObj(s.not)) out.push(Array.isArray(s.not.enum) ? `not ${listed(s.not.enum.map(say), "or")}` : "const" in s.not ? `not ${say(s.not.const)}` : Array.isArray(s.not.required) ? `not together with ${listed(s.not.required.map(String))}` : "some values are not allowed");
  if (isObj(s.xml)) out.push(s.xml.attribute === true || s.xml.nodeType === "attribute" ? "an attribute in XML" : typeof s.xml.name === "string" && `“${s.xml.name}” in XML`);
  return out.filter((x) => typeof x === "string");
}

const WORDS: Record<string, string> = { boolean: "true or false", integer: "whole number", number: "number", string: "text", file: "file", null: "nothing" };
const isFile = (s: Obj) => s.type === "file" || s.format === "binary" || (s.contentMediaType !== undefined && s.contentEncoding === undefined && s.type === undefined);

/** The file does not change while it is read, so each schema is looked at once. */
const known = new WeakMap<Obj, WeakMap<object, Shape>>();
export function shapeOf(root: Obj, raw: unknown): Shape {
  if (typeof raw !== "object" || !raw) return look(root, raw);
  let all = known.get(root);
  if (!all) known.set(root, (all = new WeakMap()));
  const old = all.get(raw);
  if (old) return old;
  const s = look(root, raw);
  // Inside a list of lists, the words are cut short.
  if (!deep) all.set(raw, s);
  return s;
}
function look(root: Obj, raw: unknown): Shape {
  const { value, name } = follow(root, raw);
  const none: Shape = { type: "any value", kind: "any", name, nullable: false, deprecated: false, readOnly: false, writeOnly: false, rules: [], examples: [], props: [], groups: [] };
  if (value === false) return { ...none, type: "nothing", kind: "nothing" };
  let s = flat(root, value, new Set());
  if (typeof s === "boolean") return none;

  let nullable = s.nullable === true || s["x-nullable"] === true || (Array.isArray(s.type) && s.type.length > 1 && s.type.includes("null")) || (Array.isArray(s.enum) && s.enum.length > 1 && s.enum.includes(null));
  const groups: Group[] = [];
  let same: string | undefined;
  for (const g of s["x-groups"] as Obj[]) {
    const some = g.how === "depends" ? g.of : (g.of as unknown[]).filter((c) => { if (!isNull(follow(root, c).value)) return true; nullable = true; return false; });
    // "One of: this, or null" is this, which can be empty.
    if (some.length === 1 && g.how !== "depends") {
      const one = follow(root, some[0]);
      same ??= one.name;
      const inside = flat(root, { allOf: [some[0]] }, new Set());
      if (typeof inside !== "boolean") {
        const { "x-groups": more, ...rest } = inside;
        const { "x-groups": _, ...mine } = s;
        s = { ...rest, ...mine, "x-groups": [], ...(rest.properties && { properties: { ...rest.properties, ...s.properties } }) } as Obj;
        for (const m of more as Obj[]) groups.push(groupOf(root, m));
      }
    } else if (some.length) {
      // One of several fixed values is a list of values, and each can have its own words.
      const fixed = g.how === "depends" ? [] : some.map((c: unknown) => follow(root, c).value);
      if (fixed.length && !s.properties && fixed.every((c: unknown) => isObj(c) && (("const" in c && typeof c.const !== "object") || (Array.isArray(c.enum) && c.enum.length === 1)) && !c.properties)) {
        const all = fixed.map((c: Obj) => ("const" in c ? c.const : c.enum[0]));
        const words = fixed.map((c: Obj, i: number) => [c.title !== undefined && String(c.title) !== String(all[i]) && String(c.title), c.description].filter(Boolean).join(": ") || undefined);
        const own: unknown = s.enum;
        const left: unknown[] = Array.isArray(own) ? all.filter((v: unknown) => own.includes(v)) : all;
        s = { ...s, enum: left, "x-enum-descriptions": left.map((v: unknown) => words[all.indexOf(v)]), type: s.type ?? [...new Set(all.map(typeOf))] };
      } else groups.push(groupOf(root, { ...g, of: some }));
    }
  }
  const types = (Array.isArray(s.type) ? s.type : [s.type]).filter((t: unknown) => typeof t === "string" && t !== "null") as string[];
  if (!types.length && !isNull(s)) {
    if (s.properties || s.additionalProperties !== undefined || s.patternProperties || (list(s.required).length > 0 && !groups.length)) types.push("object");
    else if (s.items !== undefined || s.prefixItems) types.push("array");
    else if (["minLength", "maxLength", "pattern", "contentEncoding"].some((k) => s && (s as Obj)[k] !== undefined) || (typeof s.format === "string" && !/^(u?int|float|double|decimal)/.test(s.format))) types.push("string");
    else if (["minimum", "maximum", "multipleOf", "exclusiveMinimum", "exclusiveMaximum"].some((k) => (s as Obj)[k] !== undefined) || typeof s.format === "string") types.push("number");
    else if ("const" in s && s.const !== null) types.push(typeOf(s.const));
    else if (Array.isArray(s.enum)) types.push(...new Set(s.enum.filter((v) => v !== null).map(typeOf)));
  }
  const kind = types.includes("object") ? "object" : types.includes("array") ? "list" : types.length ? "value" : isNull(s) ? "nothing" : groups.length ? "object" : "any";
  const required = new Set(list(s.required).map(String));
  const props: Prop[] = [
    ...Object.entries(isObj(s.properties) ? s.properties : {}).map(([n, schema]) => ({ name: n, required: required.has(n), schema: schema as Schema })),
    // What is needed, but not described.
    ...[...required].filter((n) => !isObj(s) || !Object.hasOwn((s as Obj).properties ?? {}, n)).filter(() => !groups.length).map((n) => ({ name: n, required: true, schema: {} })),
    ...Object.entries(isObj(s.patternProperties) ? s.patternProperties : {}).map(([n, schema]) => ({ name: n, required: false, schema: schema as Schema, rule: true })),
  ];
  const extra = isObj(s.additionalProperties) ? s.additionalProperties : s.additionalProperties === true || (kind === "object" && !props.length && !groups.length && s.additionalProperties !== false) ? true : isObj(s.unevaluatedProperties) ? s.unevaluatedProperties : undefined;
  const places = Array.isArray(s.prefixItems) ? s.prefixItems : Array.isArray(s.items) ? s.items : undefined;
  const items = Array.isArray(s.items) ? undefined : isObj(s.items) || s.items === true ? (s.items as Schema) : undefined;
  const label = name ?? same;
  const names = list(s["x-enum-varnames"] ?? s["x-enumNames"]);
  const notes = s["x-enum-descriptions"] ?? s["x-enumDescriptions"];
  const file = isFile(s);
  let type: string;
  if (kind === "list") type = items !== undefined ? `list of ${shapeOfItem(root, items)}` : places ? `list with ${places.length} places` : "list";
  else if (kind === "object") type = label ?? (groups.length === 1 && !props.length ? (groups[0].how === "depends" ? "object" : `${groups[0].how} ${groups[0].choices.length}`) : "object");
  else if (kind === "any" || kind === "nothing") type = kind === "any" ? "any value" : "nothing";
  else type = file ? "file" : listed(types.map((t) => WORDS[t] ?? t), "or");
  return {
    type, kind, name: label, title: typeof s.title === "string" ? s.title : undefined, note: typeof s.description === "string" && s.description.trim() ? s.description.trim() : undefined,
    format: typeof s.format === "string" && !file ? s.format : undefined, nullable, deprecated: s.deprecated === true, readOnly: s.readOnly === true, writeOnly: s.writeOnly === true, rules: rulesOf(s),
    values: Array.isArray(s.enum) ? s.enum.filter((v) => v !== null).map((v, i) => ({ value: v, note: (isObj(notes) ? notes[String(v)] : list(notes)[i]) ?? (names[i] !== undefined && names[i] !== v ? String(names[i]) : undefined) })) : undefined,
    fixed: "const" in s && s.const !== null ? { value: s.const } : undefined, default: "default" in s ? { value: s.default } : undefined,
    examples: [...("example" in s ? [s.example] : []), ...list(s.examples)], props, extra: extra as Schema | undefined, items, places: places as Schema[] | undefined, groups,
  };
}
const typeOf = (v: unknown) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v);
let deep = 0;
function shapeOfItem(root: Obj, items: Schema): string {
  // A list of lists of itself has no end.
  if (deep > 4) return "values";
  deep++;
  try { return shapeOf(root, items).type; } finally { deep--; }
}

function groupOf(root: Obj, g: Obj): Group {
  if (g.how === "depends") {
    const when = condition(root, g.when);
    return { how: "depends", choices: [{ label: `When ${when}`, schema: g.of[0] }, { label: "Otherwise", schema: g.of[1] }].filter((c) => c.schema !== true) };
  }
  const by = isObj(g.by) && typeof g.by.propertyName === "string" ? g.by.propertyName : undefined;
  const mapping: Obj = isObj(g.by?.mapping) ? g.by.mapping : {};
  const used = new Map<string, number>();
  const choices = (g.of as unknown[]).map((c, i): Choice => {
    const { value, name, ref } = follow(root, c);
    const f = flat(root, value, new Set());
    const o: Obj = typeof f === "boolean" ? {} : f;
    const keys = Object.entries(mapping).filter(([, to]) => to === ref || to === name).map(([k]) => k);
    const fixed = by && isObj(o.properties?.[by]) ? follow(root, o.properties[by]).value : undefined;
    const own = isObj(fixed) ? ("const" in fixed ? String(fixed.const) : Array.isArray(fixed.enum) && fixed.enum.length === 1 ? String(fixed.enum[0]) : undefined) : undefined;
    let label = keys.join(" or ") || own || (typeof o.title === "string" ? o.title : undefined) || name;
    if (!label) { deep++; try { label = deep > 5 ? `Kind ${i + 1}` : "const" in o ? String(o.const) : shapeOf(root, c as Schema).type; } finally { deep--; } }
    const n = (used.get(label) ?? 0) + 1;
    used.set(label, n);
    return { label: n > 1 ? `${label} ${n}` : label, schema: c as Schema };
  });
  return { how: g.how, choices, by };
}
/** Whether there is something to open below it. */
export function opens(root: Obj, s: Shape): boolean {
  for (let i = 0; i < 6; i++) {
    if (s.props.length || s.groups.length || s.places?.length || isObj(s.extra)) return true;
    if (s.items === undefined) return false;
    s = shapeOf(root, s.items);
  }
  return false;
}
