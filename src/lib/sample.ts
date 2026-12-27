import { type Example, follow, isObj, type Media, type Obj, type Param, type Schema } from "./api.ts";
import { shapeOf } from "./shape.ts";

/* An example for everything that has none in the file. What is sent has no fields that only come back, and the other way round. */

export type Side = "send" | "answer";
const TEXTS: Record<string, string> = {
  "date-time": "2026-05-14T09:30:00Z", date: "2026-05-14", time: "09:30:00Z", duration: "P3D", email: "ada@example.com", "idn-email": "ada@example.com", uuid: "3f2b8c1e-7a4d-4e9b-9c55-0d6f1a2b3c4d", uri: "https://example.com", url: "https://example.com", "uri-reference": "/about", iri: "https://example.com",
  ipv4: "192.0.2.10", ipv6: "2001:db8::10", hostname: "example.com", byte: "aGVsbG8=", password: "a-long-secret", "json-pointer": "/name", regex: "^[a-z]+$",
};
export function sampleOf(root: Obj, schema: Schema | undefined, side: Side, choice = 0, open: unknown[] = [], name = ""): unknown {
  if (schema === undefined) return undefined;
  const { value } = follow(root, schema);
  const s = shapeOf(root, schema);
  if (s.examples.length) return s.examples[0];
  if (s.fixed) return s.fixed.value;
  if (s.default && s.default.value !== null && !s.props.length) return s.default.value;
  if (s.values?.length) return s.values[0].value;
  const inside = [...open, value];
  const loops = (x: unknown) => { const v = follow(root, x).value; return isObj(v) && open.length < 40 && inside.includes(v); };
  if (s.kind === "list") {
    if (s.places) return s.places.map((p) => sampleOf(root, p, side, 0, inside));
    if (s.items === undefined || loops(s.items) || open.length > 12) return [];
    return [sampleOf(root, s.items, side, 0, inside, name.replace(/s$/, ""))];
  }
  if (s.kind === "object") {
    let out: Obj = {};
    let only: unknown;
    for (const g of s.groups) {
      if (g.how === "depends") continue;
      const c = g.choices[Math.min(choice, g.choices.length - 1)];
      if (!c || loops(c.schema) || open.length > 12) continue;
      const got = sampleOf(root, c.schema, side, 0, inside, name);
      if (isObj(got)) out = { ...out, ...got, ...(g.by && !(g.by in got) && { [g.by]: c.label }) }; else only = got;
    }
    if (only !== undefined && !Object.keys(out).length && !s.props.length) return only;
    for (const p of s.props) {
      if (p.rule || Object.hasOwn(out, p.name)) continue;
      const f = shapeOf(root, p.schema);
      if (side === "send" ? f.readOnly : f.writeOnly) continue;
      // Something in itself ends where it may.
      if ((loops(p.schema) || (f.items !== undefined && loops(f.items)) || open.length > 12)) { if (p.required) out[p.name] = f.kind === "list" ? [] : null; continue; }
      if (f.deprecated && !p.required) continue;
      out[p.name] = sampleOf(root, p.schema, side, 0, inside, p.name);
    }
    if (!Object.keys(out).length && isObj(s.extra) && !loops(s.extra) && open.length < 12) out.key = sampleOf(root, s.extra, side, 0, inside);
    return out;
  }
  if (s.kind !== "value") return s.kind === "nothing" ? null : name ? "…" : {};
  const raw = isObj(value) ? value : {};
  if (s.type === "file") return "(file)";
  if (s.type.startsWith("true")) return true;
  if (s.type.startsWith("whole") || s.type.startsWith("number")) {
    const whole = s.type.startsWith("whole");
    const min = typeof raw.exclusiveMinimum === "number" ? raw.exclusiveMinimum + (whole ? 1 : 0.5) : typeof raw.minimum === "number" ? raw.minimum + (raw.exclusiveMinimum === true ? 1 : 0) : undefined;
    const max = typeof raw.maximum === "number" ? raw.maximum : typeof raw.exclusiveMaximum === "number" ? raw.exclusiveMaximum - (whole ? 1 : 0.5) : undefined;
    const wish = whole ? 10 : 9.5;
    const n = min !== undefined && wish < min ? min : max !== undefined && wish > max ? max : wish;
    return typeof raw.multipleOf === "number" && raw.multipleOf > 0 ? Number((Math.ceil(n / raw.multipleOf - 1e-9) * raw.multipleOf).toFixed(6)) : n;
  }
  let t = TEXTS[s.format ?? ""] ?? (name && !raw.pattern ? name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase() : "text");
  if (typeof raw.minLength === "number") while (t.length < Math.min(raw.minLength, 200)) t += " text";
  return typeof raw.maxLength === "number" ? t.slice(0, raw.maxLength) : t;
}

const isXml = (type: string) => /[/+]xml\b/i.test(type);
export const isJson = (type: string) => /[/+]json\b|json-seq|jsonl|ndjson/i.test(type);
/** Many things, one after the other. */
export const isStream = (type: string) => /event-stream|jsonl|ndjson|json-seq|multipart\/mixed/i.test(type);
const esc = (v: unknown) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function toXml(root: Obj, schema: Schema | undefined, value: unknown, name: string, pad = ""): string {
  const { value: raw, name: model } = follow(root, schema);
  const x: Obj = isObj(raw) && isObj(raw.xml) ? raw.xml : {};
  const tag = `${x.prefix ? `${x.prefix}:` : ""}${x.name ?? name ?? model ?? "root"}`;
  const s = shapeOf(root, schema ?? {});
  if (Array.isArray(value)) {
    const inner = follow(root, s.items).value;
    const one = isObj(inner) && isObj(inner.xml) && inner.xml.name ? inner.xml.name : x.wrapped ? name : tag;
    const all = value.map((v) => toXml(root, s.items, v, one, x.wrapped ? `${pad}  ` : pad)).join("\n");
    return x.wrapped || x.nodeType === "element" ? `${pad}<${tag}>\n${all}\n${pad}</${tag}>` : all;
  }
  if (!isObj(value)) return `${pad}<${tag}>${esc(value)}</${tag}>`;
  const of = (k: string) => s.props.find((p) => p.name === k)?.schema;
  const isAttribute = (k: string) => { const v = follow(root, of(k)).value; return isObj(v) && isObj(v.xml) && (v.xml.attribute === true || v.xml.nodeType === "attribute"); };
  const attrs = Object.entries(value).filter(([k]) => isAttribute(k)).map(([k, v]) => ` ${(follow(root, of(k)).value as Obj).xml.name ?? k}="${esc(v)}"`).join("");
  const kids = Object.entries(value).filter(([k]) => !isAttribute(k)).map(([k, v]) => toXml(root, of(k), v, k, `${pad}  `));
  const space = x.namespace ? ` xmlns${x.prefix ? `:${x.prefix}` : ""}="${esc(x.namespace)}"` : "";
  return kids.length ? `${pad}<${tag}${space}${attrs}>\n${kids.join("\n")}\n${pad}</${tag}>` : `${pad}<${tag}${space}${attrs}/>`;
}
/** A value as it is sent. */
export function asText(root: Obj, media: Media, value: unknown, raw = false): string {
  if (raw || (typeof value === "string" && !isJson(media.type))) return String(value);
  if (isXml(media.type) && isObj(value)) return `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(root, media.schema, value, follow(root, media.schema).name ?? "root")}`;
  if (/event-stream/i.test(media.type)) {
    const one = (v: unknown) => (isObj(v) && ("data" in v || "event" in v) ? Object.entries(v).map(([k, x]) => `${k}: ${typeof x === "string" ? x : JSON.stringify(x)}`).join("\n") : `data: ${JSON.stringify(v)}`);
    return (Array.isArray(value) ? value : [value]).map(one).join("\n\n");
  }
  if (/jsonl|ndjson|json-seq/i.test(media.type)) return (Array.isArray(value) ? value : [value]).map((v) => JSON.stringify(v)).join("\n");
  return JSON.stringify(value, null, 2) ?? "";
}
/** The examples somebody wrote, or else one that is made from the schema; for each kind, when there are several. */
export function samplesOf(root: Obj, media: Media, side: Side): (Example & { made?: boolean })[] {
  if (media.examples.length) return media.examples;
  const schema = media.schema ?? media.item;
  if (schema === undefined) return [];
  const s = shapeOf(root, schema);
  const g = s.examples.length ? undefined : s.groups.find((x) => x.how !== "depends");
  if (s.examples.length > 1) return s.examples.map((value, i) => ({ name: `Example ${i + 1}`, value }));
  if (g && g.choices.length > 1) return g.choices.map((c, i) => ({ name: c.label, value: sampleOf(root, schema, side, i), made: true }));
  return [{ name: "Example", value: sampleOf(root, schema, side), made: !s.examples.length }];
}
export const paramSample = (root: Obj, p: Param): unknown => (p.examples.length ? p.examples[0].value : sampleOf(root, p.schema, "send", 0, [], p.in === "path" ? "" : p.name));
