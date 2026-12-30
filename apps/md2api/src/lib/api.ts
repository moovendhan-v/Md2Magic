/* What is in an OpenAPI or Swagger file, in one shape for all versions: 2.0, 3.0, 3.1 and 3.2. */

// Somebody else wrote the file, so nothing in it is certain until it is looked at.
export type Obj = Record<string, any>;
/** A JSON Schema as it is in the file. `true` allows everything, and `false` nothing. */
export type Schema = Obj | boolean;
export interface Problem { message: string; line: number }

export type In = "path" | "query" | "header" | "cookie" | "querystring";
export interface Example { name: string; note?: string; value: unknown; /** It is already text, such as XML. */ raw?: boolean }
export interface Param { name: string; in: In; required: boolean; deprecated: boolean; note?: string; schema: Schema; style: string; explode: boolean; reserved: boolean; empty: boolean; /** It is written like this in one text, such as application/json. */ content?: string; examples: Example[] }
export interface Media { type: string; schema?: Schema; /** One of many, in an answer that keeps coming. */ item?: Schema; examples: Example[]; /** How the parts of a form are sent. */ parts: Record<string, { type?: string; style?: string; explode?: boolean; headers?: string[] }> }
export interface Body { note?: string; required: boolean; media: Media[] }
export interface Answer { status: string; note?: string; media: Media[]; headers: Param[]; links: { name: string; note?: string; to?: string }[] }
export interface Need { scheme: string; scopes: string[] }
export interface Server { url: string; name?: string; note?: string; variables: Record<string, { default: string; values?: string[]; note?: string }> }
export interface Operation {
  /** Such as "GET /parcels/{id}". It is in the address of the page. */
  id: string; kind: "endpoint" | "webhook" | "callback"; method: string; path: string; name?: string;
  title: string; summary?: string; note?: string; tags: string[]; deprecated: boolean; more?: string;
  params: Param[]; body?: Body; answers: Answer[];
  /** One of these is enough. An empty one means that it also works without. */
  needs: Need[][]; servers: Server[]; callbacks: Operation[];
}
export interface Scheme { id: string; type: "apiKey" | "http" | "oauth2" | "openIdConnect" | "mutualTLS" | "other"; note?: string; deprecated: boolean; /** apiKey */ in?: "header" | "query" | "cookie"; name?: string; /** http */ scheme?: string; format?: string; flows: { kind: string; authorize?: string; token?: string; refresh?: string; device?: string; scopes: Record<string, string> }[]; url?: string }
export interface Tag { name: string; label: string; note?: string; group?: string; parent?: string }
export interface Api {
  root: Obj; spec: string; title: string; version?: string; summary?: string; note?: string; terms?: string; contact?: { name?: string; url?: string; email?: string }; licence?: { name: string; url?: string }; more?: { url: string; note?: string };
  servers: Server[]; tags: Tag[]; operations: Operation[]; models: Record<string, Schema>; schemes: Scheme[]; /** Things that are not right, but don't stop anyone from reading it. */ remarks: string[];
}

export const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
export const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const obj = (x: unknown): Obj => (isObj(x) ? x : {});
const text = (x: unknown) => (typeof x === "string" && x.trim() ? x.trim() : typeof x === "number" ? String(x) : undefined);
/** Only a web address. Anything else, such as javascript:, is not made into a link. */
export const webUrl = (x: unknown) => (typeof x === "string" && /^https?:\/\//i.test(x.trim()) ? x.trim() : undefined);

export const METHODS = ["get", "post", "put", "patch", "delete", "head", "options", "trace", "query"];

export function at(root: Obj, pointer: string): unknown {
  let now: unknown = root;
  for (const p of pointer.replace(/^#?\/?/, "").split("/")) {
    if (p === "") continue;
    let key = p;
    try { key = decodeURIComponent(p); } catch { /* It is as it is. */ }
    key = key.replaceAll("~1", "/").replaceAll("~0", "~");
    if (Array.isArray(now)) now = now[Number(key)];
    else if (isObj(now) && Object.hasOwn(now, key)) now = now[key];
    else return undefined;
  }
  return now;
}
const lastOf = (ref: string) => { const p = ref.split("/").at(-1) ?? ref; try { return decodeURIComponent(p).replaceAll("~1", "/").replaceAll("~0", "~"); } catch { return p; } };
const anchors = new WeakMap<Obj, Map<string, unknown>>();
function anchor(root: Obj, name: string): unknown {
  let all = anchors.get(root);
  if (!all) {
    all = new Map();
    const seen = new Set<unknown>();
    const look = (x: unknown) => {
      if (typeof x !== "object" || !x || seen.has(x)) return;
      seen.add(x);
      if (isObj(x)) for (const k of ["$anchor", "$dynamicAnchor", "$id"]) if (typeof x[k] === "string" && !all!.has(x[k])) all!.set(x[k], x);
      for (const v of Object.values(x)) look(v);
    };
    look(root);
    anchors.set(root, all);
  }
  return all.get(name);
}
/** What a `$ref` stands for, and the name it has there. What is written beside the `$ref` counts too. */
export function follow(root: Obj, x: unknown): { value: unknown; name?: string; ref?: string } {
  let [now, name, first] = [x, undefined as string | undefined, undefined as string | undefined];
  let beside: Obj | undefined;
  for (let i = 0; i < 40 && isObj(now); i++) {
    const ref: unknown = now.$ref ?? now.$dynamicRef;
    if (typeof ref !== "string") break;
    const { $ref: _, $dynamicRef: __, ...rest } = now;
    if (Object.keys(rest).length) beside = { ...rest, ...beside };
    first ??= ref;
    const to = ref.startsWith("#/") || ref === "#" ? at(root, ref) : anchor(root, ref.replace(/^#/, ""));
    if (to === undefined) return { value: beside ?? {}, name: lastOf(ref), ref };
    if (/\/(schemas|definitions|\$defs)\/[^/]+$/.test(ref) || /\/x-files\/[^/]+$/.test(ref)) name ??= lastOf(ref).replace(/^.*\//, "").replace(/\.(ya?ml|json)$/i, "");
    now = to;
  }
  return { value: beside && isObj(now) ? { ...now, ...beside } : now, name, ref: first };
}
const see = (root: Obj, x: unknown): Obj => obj(follow(root, x).value);

/* Swagger 2.0 */
const FROM_SWAGGER = ["type", "format", "items", "default", "maximum", "exclusiveMaximum", "minimum", "exclusiveMinimum", "maxLength", "minLength", "pattern", "maxItems", "minItems", "uniqueItems", "enum", "multipleOf", "x-nullable", "x-enum-varnames", "x-enumNames"];
const pick = (x: Obj, keys: string[]) => Object.fromEntries(keys.filter((k) => x[k] !== undefined).map((k) => [k, x[k]]));

export function examplesOf(root: Obj, x: Obj): Example[] {
  const out: Example[] = [];
  if (x.example !== undefined) out.push({ name: "Example", value: x.example });
  if (isObj(x.examples)) for (const [name, e] of Object.entries(x.examples)) {
    const v = see(root, e);
    if (!isObj(e)) out.push({ name, value: e });
    else if (v.dataValue !== undefined || v.value !== undefined) out.push({ name: text(v.summary) ?? name, note: text(v.description), value: v.dataValue ?? v.value });
    else if (v.serializedValue !== undefined) out.push({ name: text(v.summary) ?? name, note: text(v.description), value: v.serializedValue, raw: true });
  }
  return out;
}
function paramOf(root: Obj, raw: unknown, header?: string): Param | undefined {
  const p = see(root, raw);
  const where = header !== undefined ? "header" : p.in;
  const name = header ?? p.name;
  if (typeof name !== "string" || !["path", "query", "header", "cookie", "querystring"].includes(where)) return undefined;
  const [content, inside] = Object.entries(obj(p.content))[0] ?? [];
  const media = obj(inside);
  const own = p.schema ?? media.schema ?? pick(p, FROM_SWAGGER);
  const old = p.collectionFormat as string | undefined;
  const style = text(p.style) ?? (old === "ssv" ? "spaceDelimited" : old === "pipes" ? "pipeDelimited" : where === "query" || where === "cookie" ? "form" : "simple");
  return {
    name, in: where, required: p.required === true || where === "path", deprecated: p.deprecated === true, note: text(p.description), schema: own, style,
    // Swagger 2.0 joins with commas unless it says "multi".
    explode: typeof p.explode === "boolean" ? p.explode : root.swagger ? old === "multi" : style === "form" || style === "cookie", reserved: p.allowReserved === true, empty: p.allowEmptyValue === true, content,
    examples: [...examplesOf(root, p), ...examplesOf(root, media)],
  };
}
function mediaOf(root: Obj, content: unknown): Media[] {
  return Object.entries(obj(content)).map(([type, raw]) => {
    const m = see(root, raw);
    const parts = Object.fromEntries(Object.entries(obj(m.encoding)).map(([k, e]) => [k, { type: text(obj(e).contentType), style: text(obj(e).style), explode: obj(e).explode as boolean | undefined, headers: Object.keys(obj(obj(e).headers)) }]));
    return { type, schema: m.schema, item: m.itemSchema, examples: examplesOf(root, m), parts };
  });
}
function serverOf(raw: unknown): Server {
  const s = obj(raw);
  return { url: text(s.url) ?? "/", name: text(s.name), note: text(s.description), variables: Object.fromEntries(Object.entries(obj(s.variables)).map(([k, v]) => [k, { default: String(obj(v).default ?? ""), values: Array.isArray(obj(v).enum) ? obj(v).enum.map(String) : undefined, note: text(obj(v).description) }])) };
}
const needsOf = (raw: unknown): Need[][] | undefined => (Array.isArray(raw) ? raw.filter(isObj).map((o) => Object.entries(o).map(([scheme, scopes]) => ({ scheme, scopes: list(scopes).map(String) }))) : undefined);
/** "getParcelById" and "get_parcel" as words, for operations that have no summary. */
export const inWords = (s: string) => { const w = s.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_\-.]+/g, " ").trim().toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); };

interface Around { root: Obj; needs: Need[][]; consumes: string[]; produces: string[]; remarks: string[] }
function operationOf(a: Around, kind: Operation["kind"], method: string, path: string, item: Obj, raw: Obj, prefix = ""): Operation {
  const { root } = a;
  const all = new Map<string, unknown>();
  const old: Obj[] = [];
  for (const p of [...list(item.parameters), ...list(raw.parameters)]) {
    const v = see(root, p);
    // In Swagger 2.0, the body and the fields of a form are parameters too.
    if (v.in === "body" || v.in === "formData") { const i = old.findIndex((o) => o.name === v.name && o.in === v.in); if (i < 0) old.push(v); else old[i] = v; } else all.set(`${v.in} ${v.name}`, p);
  }
  const params = [...all.values()].map((p) => paramOf(root, p)).filter((p) => !!p);
  const M = method.toUpperCase();
  let body: Body | undefined;
  if (raw.requestBody) {
    const b = see(root, raw.requestBody);
    body = { note: text(b.description), required: b.required === true, media: mediaOf(root, b.content) };
  } else if (old.length) {
    const consumes = list(raw.consumes ?? a.consumes).map(String);
    const whole = old.find((p) => p.in === "body");
    if (whole) body = { note: text(whole.description), required: whole.required === true, media: (consumes.length ? consumes : ["application/json"]).map((type) => ({ type, schema: whole.schema, examples: isObj(whole["x-examples"]) ? Object.entries(whole["x-examples"]).map(([name, value]) => ({ name, value })) : [], parts: {} })) };
    else {
      const file = old.some((p) => p.type === "file");
      const forms = consumes.filter((c) => /form/.test(c));
      const schema = { type: "object", required: old.filter((p) => p.required === true).map((p) => p.name), properties: Object.fromEntries(old.map((p) => [p.name, { ...pick(p, FROM_SWAGGER), ...(p.type === "file" && { type: "string", format: "binary" }), description: p.description }])) };
      body = { required: schema.required.length > 0, media: (forms.length ? forms : [file ? "multipart/form-data" : "application/x-www-form-urlencoded"]).map((type) => ({ type, schema, examples: [], parts: {} })) };
    }
  }
  const produces = list(raw.produces ?? a.produces).map(String);
  const answers = Object.entries(obj(raw.responses)).filter(([s]) => !s.startsWith("x-")).map(([status, r]): Answer => {
    const v = see(root, r);
    let media = mediaOf(root, v.content);
    if (root.swagger && (v.schema || v.examples)) {
      const samples = obj(v.examples);
      const types = [...new Set([...(produces.length ? produces : Object.keys(samples).length ? [] : ["application/json"]), ...Object.keys(samples)])];
      media = types.map((type) => ({ type, schema: v.schema, examples: samples[type] !== undefined ? [{ name: "Example", value: samples[type] }] : [], parts: {} }));
    }
    return { status, note: text(v.description) ?? text(v.summary), media, headers: Object.entries(obj(v.headers)).map(([n, h]) => paramOf(root, h, n)).filter((p) => !!p), links: Object.entries(obj(v.links)).map(([name, l]) => ({ name, note: text(see(root, l).description), to: text(see(root, l).operationId) ?? text(see(root, l).operationRef) })) };
  });
  const order = (s: string) => (s === "default" ? 999 : Number(s.replace(/x/gi, "0")) || 998);
  answers.sort((x, y) => order(x.status) - order(y.status));
  const name = text(raw.operationId);
  const id = `${prefix}${kind === "webhook" ? "webhook " : ""}${M} ${path}`;
  const summary = text(raw.summary) ?? text(item.summary);
  if (kind === "endpoint") for (const [, n] of path.matchAll(/\{([^}]+)\}/g)) if (!params.some((p) => p.in === "path" && p.name === n)) {
    a.remarks.push(`${id}: {${n}} is in the path, but nothing says what it is.`);
    params.unshift({ name: n, in: "path", required: true, deprecated: false, schema: { type: "string" }, style: "simple", explode: false, reserved: false, empty: false, examples: [] });
  }
  const callbacks = kind === "callback" ? [] : Object.entries(obj(raw.callbacks)).flatMap(([cb, c]) => Object.entries(see(root, c)).filter(([k, v]) => !k.startsWith("x-") && isObj(v)).flatMap(([url, i]) => operationsOf(a, "callback", url, i, `${id} ${cb} `)));
  return {
    id, kind, method: M, path, name, title: summary ?? (name ? inWords(name) : kind === "webhook" ? inWords(path) : path), summary, note: text(raw.description) ?? text(item.description), tags: list(raw.tags).map(String), deprecated: raw.deprecated === true, more: webUrl(obj(raw.externalDocs).url),
    params, body: body?.media.length || body?.note ? body : undefined, answers, needs: needsOf(raw.security) ?? a.needs, servers: list(raw.servers ?? item.servers).map(serverOf), callbacks,
  };
}
function operationsOf(a: Around, kind: Operation["kind"], path: string, rawItem: unknown, prefix = ""): Operation[] {
  const item = see(a.root, rawItem);
  return [...METHODS.filter((m) => isObj(item[m])).map((m) => [m, item[m]] as const), ...Object.entries(obj(item.additionalOperations)).filter(([, o]) => isObj(o))].map(([m, o]) => operationOf(a, kind, m, path, item, o as Obj, prefix));
}

const TYPES = ["apiKey", "http", "oauth2", "openIdConnect", "mutualTLS"] as const;
function schemeOf(root: Obj, id: string, raw: unknown): Scheme {
  const s = see(root, raw);
  if (s.type === "basic") return { id, type: "http", scheme: "basic", note: text(s.description), deprecated: false, flows: [] };
  const flows = s.flow ? { [({ accessCode: "authorizationCode", application: "clientCredentials" } as Obj)[s.flow] ?? s.flow]: s } : obj(s.flows);
  return {
    id, type: TYPES.find((t) => t === s.type) ?? "other", note: text(s.description), deprecated: s.deprecated === true, in: s.in, name: text(s.name), scheme: text(s.scheme)?.toLowerCase(), format: text(s.bearerFormat), url: webUrl(s.openIdConnectUrl) ?? webUrl(s.oauth2MetadataUrl),
    flows: Object.entries(flows).filter(([k, f]) => isObj(f) && !k.startsWith("x-")).map(([kind, f]) => ({ kind, authorize: webUrl(f.authorizationUrl), token: webUrl(f.tokenUrl), refresh: webUrl(f.refreshUrl), device: webUrl(f.deviceAuthorizationUrl), scopes: Object.fromEntries(Object.entries(obj(f.scopes)).map(([k, v]) => [k, String(v ?? "")])) })),
  };
}

export const isApi = (x: unknown): x is Obj => isObj(x) && (typeof x.openapi === "string" || typeof x.openapi === "number" || x.swagger !== undefined);

export function toApi(root: Obj): Api {
  const info = obj(root.info);
  const parts = obj(root.components);
  const remarks: string[] = [];
  const around: Around = { root, needs: needsOf(root.security) ?? [], consumes: list(root.consumes).map(String), produces: list(root.produces).map(String), remarks };
  const base = root.swagger ? list(root.schemes ?? ["https"]).filter((s) => /^https?$/.test(String(s))).map((s) => serverOf({ url: root.host ? `${s}://${root.host}${root.basePath ?? ""}` : root.basePath ?? "/" })) : list(root.servers).map(serverOf);
  const operations = [
    ...Object.entries(obj(root.paths)).filter(([p]) => !p.startsWith("x-")).flatMap(([p, i]) => operationsOf(around, "endpoint", p, i)),
    ...Object.entries({ ...obj(parts.webhooks), ...obj(root["x-webhooks"]), ...obj(root.webhooks) }).filter(([p]) => !p.startsWith("x-")).flatMap(([p, i]) => operationsOf(around, "webhook", p, i)),
  ];
  const said = list(root.tags).filter(isObj).filter((t) => typeof t.name === "string");
  const groups = list(root["x-tagGroups"]).filter(isObj);
  const names = [...new Set([...said.map((t) => t.name as string), ...operations.flatMap((o) => o.tags)])];
  const tags = names.map((name): Tag => {
    const t = said.find((x) => x.name === name);
    return { name, label: text(t?.summary) ?? text(t?.["x-displayName"]) ?? name, note: text(t?.description), parent: text(t?.parent), group: text(groups.find((g) => list(g.tags).includes(name))?.name) };
  });
  const ids = new Map<string, string>();
  for (const o of operations) if (o.name) { if (ids.has(o.name)) remarks.push(`${o.id} and ${ids.get(o.name)} have the same operationId, “${o.name}”.`); else ids.set(o.name, o.id); }
  const schemes = Object.entries({ ...obj(root.securityDefinitions), ...obj(parts.securitySchemes) }).map(([id, s]) => schemeOf(root, id, s));
  for (const n of new Set(operations.flatMap((o) => o.needs.flat().map((x) => x.scheme)))) if (!schemes.some((s) => s.id === n)) remarks.push(`The login “${n}” is used, but nothing says what it is.`);
  for (const ref of brokenRefs(root)) remarks.push(`${ref} is used, but it is not in the file.`);
  return {
    root, spec: String(root.swagger ?? root.openapi), title: text(info.title) ?? "API", version: text(info.version), summary: text(info.summary), note: text(info.description), terms: webUrl(info.termsOfService),
    contact: isObj(info.contact) ? { name: text(info.contact.name), url: webUrl(info.contact.url), email: text(info.contact.email) } : undefined,
    licence: isObj(info.license) ? { name: text(info.license.name) ?? "Licence", url: webUrl(info.license.url) } : undefined,
    more: webUrl(obj(root.externalDocs).url) ? { url: webUrl(root.externalDocs.url)!, note: text(root.externalDocs.description) } : undefined,
    servers: base, tags, operations, models: { ...obj(root.definitions), ...obj(parts.schemas) }, schemes, remarks: [...new Set(remarks)],
  };
}
function brokenRefs(root: Obj): string[] {
  const out = new Set<string>();
  const seen = new Set<unknown>();
  const stack: [unknown, string][] = [[root, ""]];
  while (stack.length) {
    const [x, key] = stack.pop()!;
    if (typeof x !== "object" || !x || seen.has(x)) continue;
    seen.add(x);
    // An example can hold anything, and a property can be called "$ref".
    if (isObj(x) && typeof x.$ref === "string" && key !== "properties" && out.size < 20) {
      const r = x.$ref;
      if ((r.startsWith("#/") || r === "#" ? at(root, r) : anchor(root, r.replace(/^#/, ""))) === undefined) out.add(r);
    }
    for (const [k, v] of Object.entries(x)) if (!["example", "examples", "default", "enum", "const", "x-examples"].includes(k) || key === "properties") stack.push([v, k]);
  }
  return [...out];
}

/** The operations of a group, with the schemes and servers that count for them. */
export const serversOf = (api: Api, o: Operation): Server[] => (o.servers.length ? o.servers : api.servers.length ? api.servers : [{ url: "/", variables: {} }]);
export const operationIn = (api: Api, id: string) => api.operations.find((o) => o.id === id) ?? api.operations.find((o) => o.name === id) ?? api.operations.find((o) => o.id.toLowerCase() === id.toLowerCase());
