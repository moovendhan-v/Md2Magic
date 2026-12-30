import { type Api, at, follow, isObj, type Media, type Obj, type Operation, type Schema } from "./api.ts";
import { needWords, show, typeWords } from "./words.ts";
import { opens, shapeOf } from "./shape.ts";

/* What is different between two versions, and what of it can break a program that uses the API. */

export type Kind = "added" | "removed" | "changed";
export interface Change { kind: Kind; what: string; name: string; details: { label: string; was?: string; is?: string }[] }
export interface OpChange { id: string; title: string; kind: Kind; changes: Change[] }
export interface Risk { op?: string; what: string; why: string }
export interface Diff { ops: OpChange[]; other: Change[]; risks: Risk[]; count: Record<Kind, number> }

type Detail = Change["details"][number];
const details = (pairs: [string, string | undefined, string | undefined][]): Detail[] => pairs.filter(([, a, b]) => (a ?? "") !== (b ?? "")).map(([label, was, is]) => ({ label, was: was || undefined, is: is || undefined }));
const yes = (b: boolean) => (b ? "yes" : "no");
function both<T>(was: T[], is: T[], key: (x: T) => string) {
  const [before, now] = [new Map(was.map((x) => [key(x), x])), new Map(is.map((x) => [key(x), x]))];
  return { added: [...now].filter(([k]) => !before.has(k)).map(([, x]) => x), removed: [...before].filter(([k]) => !now.has(k)).map(([, x]) => x), kept: [...before].flatMap(([k, x]) => (now.has(k) ? [[x, now.get(k)!] as [T, T]] : [])) };
}

/** The parts that are named by a `$ref` and are the same in both versions, with all that is in them. In a large API that is nearly everything, and nobody has to look into it. */
function unchanged(a: Obj, b: Obj): (x: unknown) => boolean {
  const refsIn = (x: unknown) => { const out = new Set<string>(); const walk = (v: unknown) => { if (typeof v !== "object" || !v) return; if (isObj(v) && typeof v.$ref === "string") out.add(v.$ref); for (const y of Object.values(v)) walk(y); }; walk(x); return out; };
  // Each part once: is it the same by itself, and what does it point to?
  const parts = new Map<string, { same: boolean; to: Set<string> }>();
  const part = (ref: string) => {
    let p = parts.get(ref);
    if (!p) {
      const [x, y] = ref.startsWith("#/") ? [at(a, ref), at(b, ref)] : [undefined, undefined];
      p = x !== undefined && y !== undefined && JSON.stringify(x) === JSON.stringify(y) ? { same: true, to: refsIn(x) } : { same: false, to: new Set() };
      parts.set(ref, p);
    }
    return p;
  };
  const known = new Map<string, boolean>();
  const whole = (first: string) => {
    const old = known.get(first);
    if (old !== undefined) return old;
    const seen = new Set([first]);
    let yes = true;
    for (const ref of seen) { if (known.get(ref) === true) continue; const p = part(ref); if (!p.same || known.get(ref) === false) { yes = false; break; } for (const t of p.to) seen.add(t); }
    if (yes) for (const ref of seen) known.set(ref, true); else known.set(first, false);
    return yes;
  };
  return (x) => (typeof x === "string" ? whole(x) : [...refsIn(x)].every(whole));
}
type Still = ReturnType<typeof unchanged>;

interface Leaf { name: string; type: string; required: boolean; nullable: boolean; rules: string; values?: string[]; note?: string; old: boolean; default?: string; min?: number; max?: number; /** The model that it is. */ ref?: string; /** What is in it was not read, because it did not change or is told elsewhere. */ skip?: boolean }
/** Every field of a schema by its path, such as items[].sku. The nearest come first, and with `still` each model is only opened once. */
function leaves(root: Obj, schema: Schema | undefined, still?: Still): Map<string, Leaf> {
  const out = new Map<string, Leaf>();
  if (schema === undefined) return out;
  const next: { raw: Schema; name: string; required: boolean; open: unknown[] }[] = [{ raw: schema, name: "", required: true, open: [] }];
  const opened = new Set<string>();
  for (let i = 0; i < next.length && out.size < 3000; i++) {
    const { raw, name, required, open } = next[i];
    const s = shapeOf(root, raw);
    const to = follow(root, raw).value;
    const bare = isObj(to) ? to : {};
    if (out.has(name)) continue;
    const ref = isObj(raw) && typeof raw.$ref === "string" && Object.keys(raw).length === 1 ? raw.$ref : undefined;
    const leaf: Leaf = { name, type: typeWords({ ...s, nullable: false }), required, nullable: s.nullable, rules: s.rules.join(", "), values: s.fixed ? [show(s.fixed.value)] : s.values?.map((v) => show(v.value)), note: s.note, old: s.deprecated, default: s.default && show(s.default.value), min: num(bare.minimum ?? bare.minLength ?? bare.minItems), max: num(bare.maximum ?? bare.maxLength ?? bare.maxItems), ref };
    out.set(name, leaf);
    const key = s.name ?? raw;
    if (!opens(root, s) || open.includes(key) || open.length > 12) continue;
    if (still && ref) { if (still(ref) || opened.has(ref)) { leaf.skip = true; continue; } opened.add(ref); }
    const inside = [...open, key];
    const dot = name ? `${name}.` : "";
    const add = (x: Schema, n: string, needed: boolean) => next.push({ raw: x, name: n, required: needed, open: inside });
    for (const p of s.props) add(p.schema, `${dot}${p.rule ? `(${p.name})` : p.name}`, p.required);
    if (isObj(s.extra)) add(s.extra, `${dot}(any name)`, false);
    if (s.items !== undefined) add(s.items, `${name}[]`, true);
    s.places?.forEach((p, n) => add(p, `${name}[${n}]`, true));
    for (const g of s.groups) for (const c of g.choices) add(c.schema, `${name}${name ? " " : ""}(${c.label})`, true);
  }
  return out;
}
const num = (x: unknown) => (typeof x === "number" ? x : undefined);
const parent = (name: string) => (/^[^.[\]()]+$/.test(name) ? "" : name.replace(/(\.[^.[\]()]+|\[\w*\]|\.?\([^)]*\)| \([^)]*\))$/, ""));

/** The fields of both. A model that was not opened on one side is not looked at on the other, when it is the same model. */
function pair(a: Obj, b: Obj, was: Schema | undefined, is: Schema | undefined, still: Still): [Map<string, Leaf>, Map<string, Leaf>] {
  const [x, y] = [leaves(a, was, still), leaves(b, is, still)];
  const shut = [...new Set([...x.values(), ...y.values()].filter((l) => l.skip).map((l) => l.name))];
  const half = new Set<string>();
  const [kindsX, kindsY] = [x, y].map((z) => new Set([...z.keys()].filter((k) => k.endsWith(")")).map(parent)));
  for (const n of shut) {
    const [l, m] = [x.get(n), y.get(n)];
    if (l && m) {
      if (l.ref !== m.ref) return [leaves(a, was), leaves(b, is)];
      if (!l.skip || !m.skip) half.add(n);
    } else if (n.endsWith(")")) {
      // It had one kind, and has several now. Then what is in them has to be compared.
      const up = parent(n);
      if ((l ? y : x).has(up) && !(l ? kindsY : kindsX).has(up)) return [leaves(a, was), leaves(b, is)];
    }
  }
  if (half.size) for (const z of [x, y]) for (const k of [...z.keys()]) for (let up = k; up;) { up = parent(up); if (half.has(up)) { z.delete(k); break; } }
  return [x, y];
}
/** When a thing had one kind and has several now, its fields are compared with the kind that is most like it. */
function alike(one: Map<string, Leaf>, many: Map<string, Leaf>): Map<string, Leaf> {
  let out = one;
  const kindsIn = (m: Map<string, Leaf>) => { const by = new Map<string, string[]>(); for (const k of m.keys()) if (k.endsWith(")")) { const up = parent(k); if (k.startsWith(up ? `${up} (` : "(")) by.set(up, [...(by.get(up) ?? []), k]); } return by; };
  const [split, own] = [kindsIn(many), kindsIn(one)];
  for (const name of one.keys()) {
    const kinds = split.get(name);
    if (!kinds || own.has(name)) continue;
    const dot = name ? `${name}.` : "";
    const inside = [...out.keys()].filter((k) => k !== name && k.startsWith(dot) && !k.startsWith("("));
    const [best] = kinds.map((k) => ({ k, n: inside.filter((x) => many.has(`${k}.${x.slice(dot.length)}`)).length })).sort((a, b) => b.n - a.n);
    if (!best.n) continue;
    const moved = new Map<string, Leaf>();
    for (const [k, l] of out) {
      if (inside.includes(k)) { const to = `${best.k}.${k.slice(dot.length)}`; moved.set(to, { ...l, name: to }); }
      else { moved.set(k, k === name ? { ...l, type: many.get(name)!.type } : l); if (k === name) moved.set(best.k, many.get(best.k)!); }
    }
    out = moved;
  }
  return out;
}

function fieldsOf(was: Map<string, Leaf>, is: Map<string, Leaf>, side: "send" | "answer", where: string, risks: Omit<Risk, "op">[]): Change[] {
  const out: Change[] = [];
  [was, is] = [alike(was, is), alike(is, was)];
  const all = both([...was.values()], [...is.values()], (l) => l.name);
  const call = (l: Leaf) => l.name || (side === "send" ? "the body" : "the answer");
  const risk = (what: string, why: string) => risks.push({ what: `${what}${where ? ` ${where}` : ""}`, why });
  // When a whole part is new or gone, what is in it does not have to be told too.
  const top = (l: Leaf, other: Map<string, Leaf>) => l.name === "" || other.has(parent(l.name)) || !parent(l.name);
  for (const l of all.added.filter((x) => top(x, was))) {
    if (!l.name && !was.size) continue;
    const choice = l.name.endsWith(")");
    out.push({ kind: "added", what: choice ? "kind" : "field", name: call(l), details: details([["type", undefined, l.type], ["required", undefined, l.required && !choice ? "yes" : undefined], ["note", undefined, l.note]]) });
    if (side === "send" && l.required && !choice && !l.name.endsWith("]")) risk(`${call(l)} is new, and has to be sent`, "Requests without it are refused.");
    if (side === "answer" && choice) risk(`An answer can be of a new kind, ${call(l)}`, "Programs that only know the old kinds may fail.");
  }
  for (const l of all.removed.filter((x) => top(x, is))) {
    if (!l.name && !is.size) continue;
    const choice = l.name.endsWith(")");
    out.push({ kind: "removed", what: choice ? "kind" : "field", name: call(l), details: details([["type", l.type, undefined]]) });
    if (side === "answer" && !choice) risk(`${call(l)} is gone from the answer`, "Programs that read it get nothing.");
    if (side === "send") risk(`${call(l)} is not known any more`, choice ? "Requests of this kind are refused." : "What is sent in it is lost, or the request is refused.");
  }
  for (const [a, b] of all.kept) {
    const d = details([["type", a.type, b.type], ["required", a.name ? yes(a.required) : undefined, b.name ? yes(b.required) : undefined], ["can be null", yes(a.nullable), yes(b.nullable)], ["rules", a.rules, b.rules], ["values", a.values?.join(", "), b.values?.join(", ")], ["if left out", a.default, b.default], ["marked as old", yes(a.old), yes(b.old)], ["note", a.note, b.note]]);
    if (d.length) out.push({ kind: "changed", what: "field", name: call(b), details: d });
    if (a.type !== b.type) risk(`${call(b)} was ${a.type} and is ${b.type} now`, side === "send" ? "Requests in the old form are refused." : "Programs that read the old form may fail.");
    if (side === "send") {
      if (!a.required && b.required) risk(`${call(b)} has to be sent now`, "Requests without it are refused.");
      if (a.nullable && !b.nullable) risk(`${call(b)} can't be null any more`, "Requests with null are refused.");
      const gone = b.values ? (a.values ?? []).filter((v) => !b.values!.includes(v)) : [];
      if (gone.length) risk(`${call(b)} can't be ${gone.join(" or ")} any more`, "Requests with it are refused.");
      else if (!a.values && b.values && a.type === b.type) risk(`${call(b)} only takes some values now`, `Everything but ${b.values.join(", ")} is refused.`);
      if ((b.max !== undefined && (a.max === undefined || b.max < a.max)) || (b.min !== undefined && b.min > 0 && (a.min === undefined || b.min > a.min))) risk(`${call(b)} has narrower limits`, `It is ${b.rules || "smaller"} now, and was ${a.rules || "without limits"}.`);
    } else {
      if (a.required && !b.required) risk(`${call(b)} may be missing in the answer now`, "Programs that count on it may fail.");
      if (!a.nullable && b.nullable) risk(`${call(b)} can be null in the answer now`, "Programs that count on a value may fail.");
      const fresh = a.values && b.values ? b.values.filter((v) => !a.values!.includes(v)) : [];
      if (fresh.length) risk(`${call(b)} can be ${fresh.join(" or ")} in the answer now`, "Programs that only know the old values may fail.");
    }
  }
  return out;
}
/** Many endpoints send or answer the same model, so it is only compared once. */
interface Pairs { get: (key: string, make: () => ReturnType<typeof pair>) => ReturnType<typeof pair> }
function remembered(): Pairs {
  const all = new Map<string, ReturnType<typeof pair>>();
  return { get: (key, make) => { let p = all.get(key); if (!p) all.set(key, (p = make())); return p; } };
}
function media(pairs: Pairs, still: Still, a: Obj, b: Obj, was: Media[], is: Media[], side: "send" | "answer", where: string, risks: Omit<Risk, "op">[]): Change[] {
  const m = both(was, is, (x) => x.type);
  const out: Change[] = [];
  for (const x of m.added) out.push({ kind: "added", what: "form", name: x.type, details: [] });
  for (const x of m.removed) { out.push({ kind: "removed", what: "form", name: x.type, details: [] }); risks.push({ what: `${side === "send" ? "It does not take" : "It does not answer with"} ${x.type} any more${where ? ` ${where}` : ""}`, why: "Programs that use this form fail." }); }
  // Two forms of the same thing change in the same way.
  const told = new Set<string>();
  for (const [x, y] of m.kept) {
    const own: Omit<Risk, "op">[] = [];
    const [p, q] = [x.schema ?? x.item, y.schema ?? y.item];
    const some = fieldsOf(...pairs.get(`${JSON.stringify(p)} ${JSON.stringify(q)}`, () => pair(a, b, p, q, still)), side, where, own);
    const key = JSON.stringify(some);
    if (told.has(key)) continue;
    told.add(key);
    out.push(...some);
    risks.push(...own);
  }
  return out;
}

function operation(pairs: Pairs, still: Still, a: Api, b: Api, was: Operation, is: Operation, risks: Omit<Risk, "op">[]): Change[] {
  // A webhook is sent by the API, so its body is read by those who use it.
  const turned = is.kind !== "endpoint";
  const [send, answer] = turned ? (["answer", "send"] as const) : (["send", "answer"] as const);
  const out: Change[] = [];
  const own = details([["path", was.path, is.path], ["summary", was.summary, is.summary], ["note", was.note, is.note], ["marked as old", yes(was.deprecated), yes(is.deprecated)], ["groups", was.tags.join(", "), is.tags.join(", ")], ["login", turned ? "" : needWords(a, was.needs), turned ? "" : needWords(b, is.needs)], ["operationId", was.name, is.name]]);
  if (own.length) out.push({ kind: "changed", what: "about", name: "the endpoint", details: own });
  if (!turned && (!was.needs.length || was.needs.some((n) => !n.length)) && is.needs.length && !is.needs.some((n) => !n.length)) risks.push({ what: "It needs a login now", why: "Requests without one are refused." });
  // The name of a value in the path is only for people.
  let place = 0;
  const key = (p: Operation["params"][number]) => (p.in === "path" ? `path ${place++}` : `${p.in} ${p.in === "header" ? p.name.toLowerCase() : p.name}`);
  const inOrder = (o: Operation) => { place = 0; return [...o.params].sort((x, y) => (x.in === "path" && y.in === "path" ? o.path.indexOf(`{${x.name}}`) - o.path.indexOf(`{${y.name}}`) : 0)).map((p) => ({ k: key(p), p })); };
  const params = both(inOrder(was), inOrder(is), (x) => x.k);
  const label = (p: Operation["params"][number]) => (p.in === "header" ? "header" : p.in === "cookie" ? "cookie" : p.in === "path" ? "path value" : "query value");
  for (const { p } of params.added) {
    const s = shapeOf(b.root, p.schema);
    out.push({ kind: "added", what: label(p), name: p.name, details: details([["type", undefined, typeWords(s)], ["required", undefined, p.required ? "yes" : undefined], ["note", undefined, p.note]]) });
    if (p.required && p.in !== "path") risks.push({ what: `The ${label(p)} ${p.name} is new, and has to be sent`, why: "Requests without it are refused." });
  }
  for (const { p } of params.removed) { out.push({ kind: "removed", what: label(p), name: p.name, details: [] }); risks.push({ what: `The ${label(p)} ${p.name} is not known any more`, why: "What is sent in it is not looked at, or the request is refused." }); }
  for (const [{ p: x }, { p: y }] of params.kept) {
    const [l, m] = pair(a.root, b.root, x.schema, y.schema, still);
    const [f, g] = [l.get("")!, m.get("")!];
    f.name = g.name = y.name;
    [f.required, g.required, f.note, g.note, f.old, g.old] = [x.required, y.required, x.note ?? f.note, y.note ?? g.note, x.deprecated || f.old, y.deprecated || g.old];
    const more = (z: typeof l, n: Leaf) => new Map([...z].map(([k, v]) => (k === "" ? [y.name, n] as const : [`${y.name}${/^[[ ]/.test(k) ? "" : "."}${k}`, { ...v, name: `${y.name}${/^[[ ]/.test(k) ? "" : "."}${k}` }] as const)));
    for (const c of fieldsOf(more(l, f), more(m, g), "send", "", risks)) out.push({ ...c, what: c.name === y.name ? label(y) : c.what });
    const form = (p: typeof x) => `${p.style}${p.explode ? ", each value by itself" : ""}`;
    if (form(x) !== form(y)) { out.push({ kind: "changed", what: label(y), name: y.name, details: details([["how it is written", form(x), form(y)]]) }); risks.push({ what: `${y.name} is written in another way`, why: "Lists and objects in the old form are not understood." }); }
  }
  if (is.body && !was.body) { out.push({ kind: "added", what: "body", name: is.body.media.map((m) => m.type).join(", "), details: details([["required", undefined, is.body.required ? "yes" : "no"]]) }); if (is.body.required && !turned) risks.push({ what: "It needs a body now", why: "Requests without one are refused." }); }
  else if (was.body && !is.body) { out.push({ kind: "removed", what: "body", name: was.body.media.map((m) => m.type).join(", "), details: [] }); risks.push({ what: turned ? "It has no body any more" : "It takes no body any more", why: "What was in it is lost." }); }
  else if (was.body && is.body) {
    if (was.body.required !== is.body.required) { out.push({ kind: "changed", what: "body", name: "the body", details: details([["required", yes(was.body.required), yes(is.body.required)]]) }); if (is.body.required && !turned) risks.push({ what: "The body has to be sent now", why: "Requests without one are refused." }); }
    out.push(...media(pairs, still, a.root, b.root, was.body.media, is.body.media, send, "", risks));
  }
  const answers = both(was.answers, is.answers, (x) => x.status.toUpperCase());
  for (const x of answers.added) out.push({ kind: "added", what: "answer", name: x.status, details: details([["note", undefined, x.note]]) });
  for (const x of answers.removed) { out.push({ kind: "removed", what: "answer", name: x.status, details: [] }); if (/^2/.test(x.status) && !turned) risks.push({ what: `It does not answer ${x.status} any more`, why: "Programs that wait for this status take it for a mistake." }); }
  for (const [x, y] of answers.kept) {
    const d = details([["note", x.note, y.note]]);
    if (d.length) out.push({ kind: "changed", what: "answer", name: y.status, details: d });
    const good = /^(2|default)/.test(y.status);
    const some = media(pairs, still, a.root, b.root, x.media, y.media, answer, good ? "" : `(answer ${y.status})`, risks);
    out.push(...some.map((c) => ({ ...c, what: `${c.what} in ${y.status}` })));
    const h = both(x.headers, y.headers, (p) => p.name.toLowerCase());
    for (const p of h.added) out.push({ kind: "added", what: `header in ${y.status}`, name: p.name, details: [] });
    for (const p of h.removed) { out.push({ kind: "removed", what: `header in ${y.status}`, name: p.name, details: [] }); risks.push({ what: `The header ${p.name} is gone from the answer`, why: "Programs that read it get nothing." }); }
  }
  return out;
}

const same = (o: Operation) => `${o.kind} ${o.method} ${o.path.replace(/\{[^}]+\}/g, "{}").replace(/(.)\/$/, "$1")}`;
export function diff(was: Api, is: Api): Diff {
  const all = both(was.operations, is.operations, same);
  const [ops, other, risks]: [OpChange[], Change[], Risk[]] = [[], [], []];
  const kept = new Map(all.kept.map(([a, b]) => [b, a]));
  const fresh = new Set(all.added);
  const still = unchanged(was.root, is.root);
  const pairs = remembered();
  const logins = JSON.stringify(was.schemes) === JSON.stringify(is.schemes);
  for (const o of is.operations) {
    if (fresh.has(o)) { ops.push({ id: o.id, title: o.title, kind: "added", changes: [] }); continue; }
    const old = kept.get(o);
    if (!old) continue;
    if (logins && JSON.stringify(old) === JSON.stringify(o) && still(o)) continue;
    const own: Omit<Risk, "op">[] = [];
    const changes = operation(pairs, still, was, is, old, o, own);
    if (changes.length) ops.push({ id: o.id, title: o.title, kind: "changed", changes });
    // The same field of the same model can be at many places. It is said once, with the shortest path.
    const said = new Map<string, { r: Omit<Risk, "op">; n: number }>();
    for (const r of new Map(own.map((x) => [x.what, x])).values()) {
      const key = r.what.replace(/^(An answer can be of a new kind, )?.*?([^.\s]+|\([^)]*\))(?= (is|was|has|can|may)\b|$)/, "$1$2") + r.why;
      const old = said.get(key);
      said.set(key, { r: old && old.r.what.length <= r.what.length ? old.r : r, n: (old?.n ?? 0) + 1 });
    }
    risks.push(...[...said.values()].map(({ r, n }) => ({ op: o.id, what: n > 1 ? `${r.what} (and at ${n - 1} more ${n > 2 ? "places" : "place"})` : r.what, why: r.why })));
  }
  for (const o of all.removed) { ops.push({ id: o.id, title: o.title, kind: "removed", changes: [] }); risks.push({ op: o.id, what: o.kind === "webhook" ? "It is not sent any more" : "It is gone", why: o.deprecated ? "It was marked as old before. Look for who still uses it." : "Every program that uses it fails. Mark an endpoint as old first, and give people time." }); }
  const about = details([["name", was.title, is.title], ["version", was.version, is.version], ["summary", was.summary, is.summary], ["note", was.note, is.note], ["servers", was.servers.map((s) => s.url).join(", "), is.servers.map((s) => s.url).join(", ")], ["written in", was.spec, is.spec]]);
  if (about.length) other.push({ kind: "changed", what: "about", name: "the API", details: about });
  const gone = was.servers.filter((s) => !is.servers.some((x) => x.url === s.url));
  if (gone.length && is.servers.length) risks.push({ what: `The server ${gone.map((s) => s.url).join(", ")} is not named any more`, why: "Programs that ask there have to move." });
  const schemes = both(was.schemes, is.schemes, (s) => s.id);
  for (const s of schemes.added) other.push({ kind: "added", what: "login", name: s.id, details: [] });
  for (const s of schemes.removed) other.push({ kind: "removed", what: "login", name: s.id, details: [] });
  for (const [a, b] of schemes.kept) { const d = details([["kind", [a.type, a.scheme, a.in, a.name].filter(Boolean).join(" "), [b.type, b.scheme, b.in, b.name].filter(Boolean).join(" ")], ["note", a.note, b.note]]); if (d.length) other.push({ kind: "changed", what: "login", name: b.id, details: d }); if (d.some((x) => x.label === "kind")) risks.push({ what: `The login ${b.id} works in another way`, why: "Programs have to log in differently." }); }
  const count = { added: 0, removed: 0, changed: 0 };
  for (const o of ops) count[o.kind]++;
  return { ops, other, risks, count };
}
export const isSame = (d: Diff) => !d.ops.length && !d.other.length;

export interface Past<V> { version: V; api: Api }
/** The versions in which an endpoint changed, the newest first. The versions come with the oldest first. */
export function historyOf<V>(diffs: { version: V; diff?: Diff; api: Api }[], id: string): { version: V; change: OpChange }[] {
  const out: { version: V; change: OpChange }[] = [];
  let now = id;
  for (const d of diffs.toReversed()) {
    const o = d.api.operations.find((x) => x.id === now);
    if (!o) break;
    const change = d.diff?.ops.find((x) => x.id === now);
    if (change) out.push({ version: d.version, change });
    if (change?.kind === "added") break;
    if (!d.diff) { out.push({ version: d.version, change: { id: now, title: o.title, kind: "added", changes: [] } }); break; }
    // The name of a value in its path may have been another one.
    const path = change?.changes.find((c) => c.what === "about")?.details.find((x) => x.label === "path")?.was;
    if (path) now = `${o.kind === "webhook" ? "webhook " : ""}${o.method} ${path}`;
  }
  return out;
}
