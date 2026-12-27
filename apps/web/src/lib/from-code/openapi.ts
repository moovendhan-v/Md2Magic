import { count } from "./graph.ts";
import { a, capital, looksSecret, oneOf, prose, singular, wordsOf } from "./words.ts";
import { isValues, listOf, textOf, Unreadable, type Values, valuesOf } from "./yaml.ts";

/**
 * Reads OpenAPI 3 and Swagger 2 into the calls of an API: what each one needs and what it gives back. Only references
 * inside of the file are followed. Examples stay in the schemas here, and `api-page.ts` decides what is shown of them.
 */
export interface Need {
  /** As it is written: `orderId`. */
  name: string;
  in: "path" | "query" | "header" | "body";
  /** Whose it is: `order`. */
  of: string;
  /** An id, or else the name of another field, such as `username`. */
  kind: string;
}
export interface Given {
  name: string;
  /** Where in the answer: `data[].id`. */
  at: string;
  of: string;
  kind: string;
  /** The answer has a list of them. */
  many: boolean;
}
/** Which call can come next, and where in the answer the values of its parameters are. */
export interface Link { to: string; gives: Record<string, string> }
/** A call that the API makes to you. `address` is the field in which you said where to. */
export interface Message { name: string; says: string; address?: string }
export type Kind = "create" | "list" | "read" | "change" | "delete" | "action" | "other";
export interface Param { name: string; in: string; schema: Values }
export interface Body { type: "json" | "form" | "files" | "other"; schema: Values; example?: unknown }
export interface Call {
  key: string;
  method: string;
  path: string;
  id?: string;
  tag: string;
  says: string;
  deprecated: boolean;
  /** What it is about: `order`. */
  thing: string;
  kind: Kind;
  /** What an action does: `pay`. */
  verb?: string;
  needs: Need[];
  gives: Given[];
  /** Where the answer has a token. */
  token?: string;
  links: Link[];
  callbacks: Message[];
  /** The schemes that it needs together. Empty when it can be called without any. */
  security: string[];
  params: Param[];
  body?: Body;
}
/** `from` is where OAuth gives a token, and `way` is how. */
export interface Scheme { type: "bearer" | "basic" | "header" | "query" | "cookie" | "other"; name?: string; from?: string; way?: string }
export interface Field { name: string; schema: Values; required: boolean }
export interface Api {
  title: string;
  about: string;
  server?: string;
  calls: Call[];
  webhooks: Message[];
  schemes: Map<string, Scheme>;
  /** What is not in the page, in whole sentences. */
  left: string[];
  fieldsOf(schema: unknown): Field[];
  follow(value: unknown): Values;
}

export const isApi = (v: Values) => ("openapi" in v || "swagger" in v) && [v.paths, v.webhooks, v["x-webhooks"], v.info].some(isValues);

const METHODS = ["get", "post", "put", "patch", "delete", "head", "options", "trace"];
/** Far more than an API that people read about has. */
const MOST_CALLS = 1500;
const DEEPEST = 12;

const ID = new Set(["id", "ids", "uuid", "guid", "slug", "ref", "reference", "number"]);
export const SAME = "id";
const VERBS: [Kind, Set<string>][] = [
  ["create", new Set(["create", "add", "new", "register", "place", "submit", "insert"])],
  ["list", new Set(["list", "search", "query", "all", "browse"])],
  ["read", new Set(["get", "read", "fetch", "find", "show", "retrieve", "view"])],
  ["change", new Set(["update", "edit", "change", "modify", "patch", "replace"])],
  ["delete", new Set(["delete", "remove", "destroy"])],
];
const verbKind = (word = "") => VERBS.find(([, w]) => w.has(word))?.[0];
/** `CreateOrderResponse` is about an order. */
const WRAPS = new Set(["response", "result", "results", "dto", "list", "page", "view", "model", "output", "out", "body", "payload", "details", "detail", "summary", "full", "collection", "object", "entity", "resource", "info", "create", "created", "get", "read", "new", "v1", "v2"]);
/** Names around the real answer. */
const ENVELOPE = new Set(["data", "result", "results", "item", "items", "content", "payload", "response", "records", "rows", "value", "values", "entries", "attributes", "list"]);
const TOKEN = /^((access|id|auth|session|bearer)?_?token|jwt)$/i;

type Part = { text: string; param: boolean };
const partsOf = (path: string): Part[] =>
  path.split("/").flatMap((s): Part[] => {
    // `{id}:cancel` names an action too.
    const m = /^\{([^}]*)\}(?::(.+))?$/.exec(s);
    if (m) return [{ text: m[1], param: true }, ...(m[2] ? [{ text: m[2], param: false }] : [])];
    return s.split(":").filter(Boolean).map((text) => ({ text, param: false }));
  }).filter((p) => p.param || !/^(v?\d[\d.]*|v\d\w*|api|rest)$/i.test(p.text));

/** The same thing, also as `shipping address` and `address`. */
export const alike = (x: string, y: string) => x === y || x.endsWith(` ${y}`) || y.endsWith(` ${x}`);

/** What a call does, when nobody wrote it down. */
const told = (kind: Kind, thing: string, verb = "", one = true) =>
  !thing || kind === "other" ? "" : capital(kind === "list" ? `list each ${thing}` : `${kind === "action" ? verb : kind} ${one ? a(thing) : thing}`);

const decode = (text: string) => {
  try { return decodeURIComponent(text); } catch { return text; }
};
const unescaped = (piece: string) => decode(piece).replace(/~1/g, "/").replace(/~0/g, "~");

/** A path as it can stand in Markdown and in a diagram. */
export const cleanPath = (path: string) => path.replace(/[^\p{L}\p{N}/{}_.:~@,=+-]+/gu, "").replace(/-{2,}/g, "-").split("/").map((s) => (looksSecret(s) && !s.startsWith("{") ? "…" : s)).join("/").slice(0, 120);

/** An address without a name, a password or a question in it. */
function addressOf(text: string): string | undefined {
  if (!/^https?:\/\//i.test(text)) return undefined;
  try {
    const u = new URL(text);
    const path = u.pathname.replace(/\/$/, "");
    return /^[\w.:[\]-]+$/.test(u.host) && /^[\w./~+%-]*$/.test(path) && !looksSecret(`${u.host.replaceAll(".", " ")} ${path}`) ? `${u.protocol}//${u.host}${path}` : undefined;
  } catch {
    return undefined;
  }
}
function serverOf(doc: Values, old: boolean): string | undefined {
  if (old) {
    const known = listOf(doc.schemes);
    return typeof doc.host === "string" ? addressOf(`${known.length && !known.includes("https") ? "http" : "https"}://${doc.host}${textOf(doc.basePath) ?? ""}`) : undefined;
  }
  const s = valuesOf(listOf(doc.servers)[0]);
  const url = (textOf(s.url) ?? "").replace(/\{([^}]*)\}/g, (_, name: string) => textOf(valuesOf(valuesOf(s.variables)[name]).default) ?? name);
  return addressOf(url.startsWith("/") ? `https://api.example.com${url}` : url);
}

function schemeOf(s: Values, old: boolean): Scheme {
  const type = String(s.type).toLowerCase();
  const how = String(s.scheme).toLowerCase();
  const name = textOf(s.name)?.replace(/[^\w-]/g, "").slice(0, 40);
  if (type === "http") return { type: how === "basic" || how === "bearer" ? how : "other" };
  if (type === "basic") return { type: "basic" };
  if (type === "apikey" && name && ["header", "query", "cookie"].includes(String(s.in))) return { type: s.in as "header", name };
  if (type === "openidconnect") return { type: "bearer", way: "OpenID Connect" };
  if (type !== "oauth2") return { type: "other" };
  const [way, flow] = old ? [s.flow, s] : (Object.entries(valuesOf(s.flows))[0] ?? []);
  return { type: "bearer", way: `OAuth 2.0 ${wordsOf(textOf(way) ?? "").join(" ").slice(0, 40)}`.trim(), from: addressOf(textOf(valuesOf(flow).tokenUrl) ?? "") };
}

export function readApi(doc: Values): Api {
  const version = textOf(doc.openapi ?? doc.swagger) ?? "";
  if (!/^[23](\.|$)/.test(version)) throw new Unreadable("This version of OpenAPI cannot be read. Use 3.0, 3.1 or Swagger 2.");
  const old = version.startsWith("2");
  const elsewhere = new Set<string>();
  const missing = new Set<string>();

  /** Follows `$ref` inside of the file, also from one to the next. Nothing is ever loaded. */
  const follow = (value: unknown): Values => {
    const seen = new Set<string>();
    let at = value;
    while (isValues(at) && typeof at.$ref === "string") {
      const ref = at.$ref;
      if (!ref.startsWith("#")) {
        elsewhere.add(ref);
        return {};
      }
      if (seen.has(ref)) return {};
      seen.add(ref);
      at = doc;
      for (const key of ref.slice(1).split("/").slice(1).map(unescaped)) at = typeof at === "object" && at !== null && Object.hasOwn(at, key) ? (at as Values)[key] : undefined;
      if (at === undefined) missing.add(ref);
    }
    return valuesOf(at);
  };

  /** The fields of an object, also when it is put together from parts. A schema that has itself in it ends there. */
  const known = new WeakMap<Values, Field[]>();
  const fieldsOf = (schema: unknown, depth = 0): Field[] => {
    const s = follow(schema);
    const done = known.get(s);
    if (done || depth > DEEPEST) return done ?? [];
    known.set(s, []);
    const required = new Set(listOf(s.required));
    // Of several forms that it can have, the first one is as good as any.
    const parts = [...listOf(s.allOf), ...[s.oneOf, s.anyOf].flatMap((o) => listOf(o).filter((x) => follow(x).type !== "null").slice(0, 1))].flatMap((x) => fieldsOf(x, depth + 1));
    const own = Object.entries(valuesOf(s.properties)).map(([name, v]) => ({ name, schema: valuesOf(v), required: false }));
    const all = new Map<string, Field>();
    for (const f of [...parts, ...own]) all.set(f.name, { ...f, required: f.required || required.has(f.name) || !!all.get(f.name)?.required });
    const out = [...all.values()];
    known.set(s, out);
    return out;
  };
  const isList = (s: Values) => s.type === "array" || listOf(s.type).includes("array") || "items" in s;
  const contentOf = (holder: Values): { type: string; schema: unknown; example?: unknown } | undefined => {
    const all = Object.entries(valuesOf(holder.content));
    const [type, media] = all.find(([t]) => /json/i.test(t)) ?? all.find(([t]) => /form|\*\/\*/i.test(t)) ?? all[0] ?? [];
    const m = valuesOf(media);
    return type ? { type, schema: m.schema, example: m.example ?? follow(Object.values(valuesOf(m.examples))[0]).value } : undefined;
  };

  const paths = Object.entries(valuesOf(doc.paths)).filter(([p]) => p.startsWith("/"));
  const parts = new Map(paths.map(([p]) => [p, partsOf(p)]));
  /** Names with one of them below: `/orders`, when there is `/orders/{id}`. */
  const collections = new Set([...parts.values()].flatMap((ps) => ps.flatMap((p, i) => (p.param && i && !ps[i - 1].param ? [ps[i - 1].text] : []))));
  const things = new Set([...parts.values()].flatMap((ps) => ps.filter((p) => !p.param).flatMap((p) => {
    const w = wordsOf(p.text);
    return [oneOf(w), ...(verbKind(w[0]) && w.length > 1 ? [oneOf(w.slice(1))] : [])];
  })));
  const isThing = (name: string) => things.has(name) || [...things].some((t) => alike(t, name));

  /** What a name is the id of. */
  const idOf = (name: string, own: string): { of: string; kind: string } => {
    const w = wordsOf(name);
    if (!ID.has(w.at(-1) ?? "")) return { of: own, kind: oneOf(w) === own ? SAME : w.join(" ") };
    return { of: w.length > 1 ? oneOf(w.slice(0, -1)) : own, kind: SAME };
  };
  /** The thing whose name is before this place in the path: `order` for `{id}` in `/orders/{id}`. */
  const thingAt = (ps: Part[], i: number): string => {
    const before = ps.slice(0, i).findLast((p) => !p.param);
    if (!before) return oneOf(wordsOf(ps[i].text).filter((w) => !ID.has(w)));
    const w = wordsOf(before.text);
    return oneOf(verbKind(w[0]) && w.length > 1 ? w.slice(1) : w);
  };
  /** The thing that a schema is named after, if the API has such a thing. */
  const namedAfter = (schema: unknown): string | undefined => {
    const v = valuesOf(schema);
    const inside = [...listOf(v.allOf)].filter((x) => typeof valuesOf(x).$ref === "string");
    const ref = v.$ref ?? (inside.length === 1 ? valuesOf(inside[0]).$ref : undefined);
    const name = typeof ref === "string" ? oneOf(wordsOf(ref.split("/").pop()!).filter((x) => !WRAPS.has(x))) : "";
    return name && isThing(name) ? name : undefined;
  };

  /** What a call is about and what it does, by its method, its path and its names. */
  function aboutOf(ps: Part[], method: string, op: Values, id = ""): { thing: string; kind: Kind; verb?: string } {
    const last = ps.length - 1;
    const byMethod: Kind = method === "get" ? "read" : method === "put" || method === "patch" ? "change" : method === "delete" ? "delete" : "other";
    if (last < 0) return { thing: "", kind: byMethod };
    if (ps[last].param) return { thing: thingAt(ps, last), kind: method === "post" ? "change" : byMethod };
    const w = wordsOf(ps[last].text);
    const own = oneOf(w);
    const below = last > 0 && ps[last - 1].param;
    const spoken = verbKind(w[0]);
    if (spoken && !collections.has(ps[last].text)) {
      if (w.length > 1) return { thing: oneOf(w.slice(1)), kind: spoken };
      if (!below && last > 0) return { thing: thingAt(ps, last), kind: method === "get" && spoken === "read" ? "list" : spoken };
    }
    // `/orders/{id}/items` has things in it, and `/orders/{id}/pay` does something.
    const said = [wordsOf(id)[0], wordsOf(textOf(op.summary) ?? "")[0]];
    const noun = singular(w.at(-1) ?? "") !== w.at(-1) || collections.has(ps[last].text) || /.(ment|tion|sion|ity|ance|ence|ship)$/.test(own);
    if (below && method !== "get" && !noun && (method === "post" || said.includes(w[0]))) return { thing: thingAt(ps, last), kind: "action", verb: w.join(" ") };
    if (method === "get") return { thing: own, kind: noun ? "list" : "read" };
    return { thing: own, kind: method === "post" ? (noun ? "create" : "other") : byMethod };
  }

  const messagesOf = (item: unknown, name: string, address?: string): Message[] =>
    Object.entries(follow(item)).filter(([m, o]) => METHODS.includes(m) && isValues(o)).slice(0, 1).map(([, o]) => {
      const { summary, description } = valuesOf(o);
      return { name: capital(wordsOf(name).join(" ")).slice(0, 60) || "Message", says: (prose(summary, 100) || prose(description, 100)).replace(/\.$/, ""), ...(address && { address }) };
    });

  /** `#/paths/~1orders~1{id}/get`, as the key of a call. */
  const refTo = (ref = ""): string | undefined => {
    const m = /^#\/paths\/([^/]+)\/(\w+)$/.exec(ref);
    return m ? `${m[2]} ${unescaped(m[1])}` : undefined;
  };

  function sentBy(item: Values, op: Values): { params: Param[]; body?: Body } {
    const params: Param[] = [];
    const form: { name: string; schema: Values; required: boolean }[] = [];
    let body: Body | undefined;
    // What the call says about a parameter counts more than what its path says.
    const all = new Map([...listOf(item.parameters), ...listOf(op.parameters)].map(follow).map((p) => [`${String(p.in)} ${String(p.name)}`, p]));
    for (const p of all.values()) {
      const [name, place] = [textOf(p.name), textOf(p.in)];
      if (place === "body") body = { type: "json", schema: valuesOf(p.schema) };
      else if (!name || !place) continue;
      else if (place === "formData") form.push({ name, required: p.required === true, schema: p.type === "file" ? { type: "string", format: "binary" } : { ...p, required: undefined } });
      else if (place === "path" || p.required === true) params.push({ name, in: place, schema: old ? p : { ...follow(p.schema ?? contentOf(p)?.schema), ...(p.example !== undefined && { example: p.example }) } });
    }
    if (form.length) body = { type: form.some((f) => f.schema.format === "binary") ? "files" : "form", schema: { required: form.filter((f) => f.required).map((f) => f.name), properties: Object.fromEntries(form.map((f) => [f.name, f.schema])) } };
    const content = contentOf(follow(op.requestBody));
    if (content) body = { type: /json|\*\/\*/i.test(content.type) ? "json" : /urlencoded/i.test(content.type) ? "form" : /multipart/i.test(content.type) ? "files" : "other", schema: valuesOf(content.schema), example: content.example };
    return { params, body };
  }

  function needsOf(ps: Part[], params: Param[], body?: Body): Need[] {
    const needs: Need[] = ps.flatMap((p, i) => (p.param ? [{ name: p.text, in: "path" as const, ...idOf(p.text, thingAt(ps, i)) }] : []));
    const add = (name: string, place: Need["in"]) => {
      const { of, kind } = idOf(name, "");
      if (of && kind === SAME && isThing(of) && !needs.some((n) => alike(n.of, of))) needs.push({ name, in: place, of, kind });
    };
    for (const p of params) if (p.in === "query" || p.in === "header") add(p.name, p.in);
    // Some files never say what is required.
    const wanted = (fields: Field[]) => (fields.some((f) => f.required) ? fields.filter((f) => f.required) : fields);
    for (const f of body ? wanted(fieldsOf(body.schema)) : []) {
      add(f.name, "body");
      const s = follow(f.schema);
      if (isList(s)) for (const inner of wanted(fieldsOf(s.items))) add(inner.name, "body");
    }
    return needs;
  }

  function givenBy(schema: unknown, thing: string): { gives: Given[]; token?: string } {
    const gives: Given[] = [];
    let token: string | undefined;
    const look = (value: unknown, before: string, owner: string, many: boolean, depth: number): void => {
      const s = follow(value);
      if (isList(s)) {
        if (depth < 4) look(s.items, `${before}[]`, namedAfter(s.items) ?? owner, true, depth + 1);
        return;
      }
      for (const f of fieldsOf(s)) {
        if (gives.length >= 60) return;
        const at = before ? `${before}.${f.name}` : f.name;
        const inner = follow(f.schema);
        const w = wordsOf(f.name);
        if (TOKEN.test(f.name) && !many) token ??= at;
        else if (isList(inner) || inner.properties || inner.allOf) {
          if (depth < 3) look(f.schema, at, namedAfter(isList(inner) ? inner.items : f.schema) ?? (ENVELOPE.has(w.join(" ")) ? owner : oneOf(w)), many, depth + 1);
        } else {
          const { of, kind } = idOf(f.name, owner);
          if (of) gives.push({ name: f.name, at, of, kind, many });
        }
      }
    };
    // `RunnerGroupsOrg` for a runner group is still about the runner group.
    const named = namedAfter(schema);
    const same = named && thing && !things.has(named) && wordsOf(thing).some((w) => wordsOf(named).includes(w));
    look(schema, "", named && !same ? named : thing, false, 0);
    return { gives, token };
  }

  function callOf(path: string, method: string, item: Values, op: Values): Call {
    const ps = parts.get(path)!;
    const id = textOf(op.operationId)?.slice(0, 80);
    const about = aboutOf(ps, method, op, id);
    const { params, body } = sentBy(item, op);
    const answers = Object.entries(valuesOf(op.responses)).filter(([c]) => c.startsWith("2")).sort(([x], [y]) => x.localeCompare(y)).map(([, r]) => follow(r));
    const answer = answers.map((r) => (old ? r.schema : contentOf(r)?.schema)).find(Boolean);
    const links = answers.flatMap((r) => Object.values(valuesOf(r.links)).map(follow)).flatMap((l): Link[] => {
      const to = textOf(l.operationId) ?? refTo(textOf(l.operationRef));
      const gives = Object.entries(valuesOf(l.parameters)).flatMap(([n, v]) => {
        const m = /^\{?\$response\.body#\/([\w~/.-]+)\}?$/.exec(String(v));
        return m ? [[n.replace(/^(path|query|header)\./, ""), m[1].split("/").join(".")]] : [];
      });
      return to ? [{ to, gives: Object.fromEntries(gives) }] : [];
    });
    const callbacks = Object.entries(valuesOf(op.callbacks)).flatMap(([name, c]) => Object.entries(follow(c)).slice(0, 1).flatMap(([to, x]) => messagesOf(x, name, /\$request\.body#\/([\w-]+)/.exec(to)?.[1])));
    // `{}` among them says that it also works without.
    const ways = listOf(op.security ?? doc.security);
    const security = ways.some((w) => !Object.keys(valuesOf(w)).length) ? [] : Object.keys(valuesOf(ways[0])).filter((s) => schemes.has(s));
    const shown = `${method.toUpperCase()} ${cleanPath(path)}`;
    const spoken = prose(wordsOf(id ?? "").join(" "), 100);
    return {
      key: `${method} ${path}`, method: method.toUpperCase(), path, id, ...about, links, callbacks, security, params, body,
      tag: prose(textOf(listOf(op.tags)[0]), 40) || capital(ps.find((p) => !p.param)?.text.replace(/[^\p{L}\p{N}]+/gu, " ").trim() ?? "") || "Other",
      says: (prose(op.summary, 100) || prose(op.description, 100) || capital(spoken) || told(about.kind, about.thing, about.verb, about.kind !== "read" || path.endsWith("}")) || shown).replace(/\.$/, ""),
      deprecated: op.deprecated === true,
      needs: needsOf(ps, params, body),
      // An action can answer with something else than what it acts on, so its bare `id` belongs to nothing.
      ...givenBy(answer, about.kind === "action" ? "" : about.thing),
    };
  }

  const declared = valuesOf(old ? doc.securityDefinitions : valuesOf(doc.components).securitySchemes);
  const schemes = new Map(Object.entries(declared).map(([n, s]) => [n, schemeOf(follow(s), old)]));
  const calls: Call[] = [];
  let more = 0;
  for (const [path, item] of paths) {
    const at = follow(item);
    for (const method of METHODS) {
      if (!isValues(at[method])) continue;
      if (calls.length < MOST_CALLS) calls.push(callOf(path, method, at, at[method]));
      else more++;
    }
  }
  const webhooks = Object.entries({ ...valuesOf(doc["x-webhooks"]), ...valuesOf(doc.webhooks) }).flatMap(([name, item]) => messagesOf(item, name));
  const info = valuesOf(doc.info);
  const left: string[] = [];
  if (more) left.push(`${count(more, "call")} after the first ${MOST_CALLS}.`);
  if (elsewhere.size) left.push(`${count(elsewhere.size, "reference")} to other files or addresses, which ${elsewhere.size === 1 ? "is" : "are"} not followed.`);
  if (missing.size) left.push(`${count(missing.size, "reference")} to something that is not in the file.`);
  return { title: prose(info.title, 60) || "API", about: prose(info.description, 300) || prose(info.summary, 300), server: serverOf(doc, old), calls, webhooks, schemes, left, fieldsOf, follow };
}
