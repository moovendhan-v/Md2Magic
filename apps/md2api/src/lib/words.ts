import { type Answer, type Api, isObj, type Media, type Need, type Obj, type Operation, type Param, type Schema, type Scheme } from "./api.ts";
import { asText, samplesOf } from "./sample.ts";
import { listed, opens, shapeOf, type Shape } from "./shape.ts";

/* What people and AI tools read about an API. The website and the command say the same. */

export const show = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));
export const typeWords = (s: Shape) => `${s.type}${s.format && s.format !== s.type ? ` (${s.format})` : ""}${s.nullable ? ", or null" : ""}`;
const STATUS: Record<string, string> = { "200": "OK", "201": "Created", "202": "Accepted, and done later", "204": "Done, with nothing to send back", "206": "A part of it", "301": "Moved for good", "302": "Look there", "303": "Look there", "304": "Not changed", "307": "Look there, for now", "308": "Moved for good", "400": "Something in the request is wrong", "401": "The login is missing or wrong", "402": "It has to be paid first", "403": "This is not allowed", "404": "Not found", "405": "This method is not known here", "406": "It can't be sent in this form", "409": "It does not fit what is there now", "410": "It is gone", "412": "It has changed since", "413": "It is too large", "415": "This form is not known here", "422": "A value is not right", "429": "Too many requests", "500": "The server made a mistake", "502": "Something behind the server failed", "503": "Not available now", "504": "Something behind the server took too long", default: "Any other answer", "2XX": "It worked", "3XX": "Look somewhere else", "4XX": "The request is wrong", "5XX": "The server failed" };
export const statusWords = (s: string) => STATUS[s] ?? STATUS[s.toUpperCase()] ?? "";
export const answerNote = (a: Answer) => a.note || statusWords(a.status);

export function schemeWords(s: Scheme): string {
  if (s.type === "apiKey") return `a key in the ${s.in === "query" ? "address, as" : s.in === "cookie" ? "cookie" : "header"} ${s.name}`;
  if (s.type === "http") return s.scheme === "basic" ? "a name and a password" : s.scheme === "bearer" ? `a token${s.format ? ` (${s.format})` : ""} in the header Authorization` : `${s.scheme} in the header Authorization`;
  if (s.type === "oauth2") return `a token from OAuth 2${s.flows.length ? ` (${listed(s.flows.map((f) => ({ authorizationCode: "with a login page", clientCredentials: "for programs", password: "with name and password", implicit: "implicit, which is old", deviceAuthorization: "on another device" })[f.kind] ?? f.kind), "or")})` : ""}`;
  if (s.type === "openIdConnect") return "a token from OpenID Connect";
  return s.type === "mutualTLS" ? "a certificate of your program" : s.id;
}
export function needWords(api: Api, needs: Need[][]): string {
  if (!needs.length || needs.every((n) => !n.length)) return "No login is needed.";
  const ways = needs.filter((n) => n.length).map((n) => listed(n.map((x) => { const s = api.schemes.find((y) => y.id === x.scheme); return `${s ? schemeWords(s) : x.scheme}${x.scopes.length ? `, allowed to ${listed(x.scopes)}` : ""}`; })));
  return `Needs ${ways.join(", or ")}.${needs.some((n) => !n.length) ? " It also works without." : ""}`;
}

/** Groups for the list: from "x-tagGroups" or parents, then by tag. What has no tag goes by the first part of its path. */
export interface Part { name: string; note?: string; group?: string; operations: Operation[] }
export function partsOf(api: Api): Part[] {
  const out = new Map<string, Part>();
  for (const t of api.tags) {
    const parent = t.parent && t.parent !== t.name ? api.tags.find((x) => x.name === t.parent) : undefined;
    out.set(`#${t.name}`, { name: t.label, note: t.note, group: t.group ?? parent?.label, operations: [] });
  }
  for (const o of api.operations) {
    if (o.kind === "webhook" && !o.tags.length) { const p = out.get("webhooks") ?? { name: "Webhooks", note: "Requests that this API sends to you.", operations: [] }; p.operations.push(o); out.set("webhooks", p); continue; }
    if (o.tags.length) { for (const t of new Set(o.tags)) out.get(`#${t}`)!.operations.push(o); continue; }
    const first = o.path.split("/").find((p) => p && !p.startsWith("{") && !/^(api|v\d+)$/i.test(p)) ?? "/";
    const p = out.get(first) ?? { name: first, operations: [] };
    p.operations.push(o);
    out.set(first, p);
  }
  return [...out.values()].filter((p) => p.operations.length);
}
export const unexplained = (api: Api) => api.operations.filter((o) => !o.summary && !o.note);

/** Where a model is used. */
export function usesOf(api: Api, name: string): Operation[] {
  const pointed = Object.fromEntries(Object.entries(api.models).map(([n, m]) => [n, (JSON.stringify(m)?.match(/"\$ref":"[^"]+"/g) ?? []).map((r) => r.slice(8, -1).split("/").at(-1)!)]));
  // Directly, or in another model that the endpoint uses.
  const holds = new Set([name]);
  for (let more = true; more;) {
    more = false;
    for (const [n, to] of Object.entries(pointed)) if (!holds.has(n) && to.some((x) => holds.has(x))) { holds.add(n); more = true; }
  }
  const refs = new Set([...holds].flatMap((n) => [`#/components/schemas/${n}`, `#/definitions/${n}`]));
  const uses = (x: unknown, seen: Set<unknown>): boolean => { if (typeof x !== "object" || !x || seen.has(x)) return false; seen.add(x); return (isObj(x) && typeof x.$ref === "string" && refs.has(x.$ref)) || Object.values(x).some((v) => uses(v, seen)); };
  return api.operations.filter((o) => uses([o.params, o.body, o.answers], new Set()));
}

const line = (x?: string) => x?.replace(/\s*\n\s*/g, " ").trim() ?? "";
export function factsOf(s: Shape): string[] {
  return [
    ...s.rules, s.fixed && `always ${show(s.fixed.value)}`, s.values && `one of ${s.values.map((v) => show(v.value) + (v.note ? ` (${line(v.note)})` : "")).join(", ")}`,
    s.default && `${show(s.default.value) === "" ? "empty" : show(s.default.value)} if it is left out`, s.readOnly && "only comes back", s.writeOnly && "is only sent", s.deprecated && "old, don't use it for something new",
  ].filter((x): x is string => typeof x === "string");
}
/** A schema as a list in Markdown. */
export function fields(root: Obj, schema: Schema, pad = "", open: unknown[] = [], told = new Set<string>()): string {
  let s = shapeOf(root, schema);
  let raw: unknown = schema;
  while (s.kind === "list" && s.items !== undefined && !s.props.length) { raw = s.items; s = shapeOf(root, s.items); if (open.length > 8) break; }
  const key = s.name ?? raw;
  if (open.includes(key) || open.length > 6) return `${pad}- (the same as above)`;
  // A model is only described once in a text, or the text of a large API never ends.
  if (s.name && told.has(s.name)) return `${pad}- (${s.name}, as above)`;
  if (s.name) told.add(s.name);
  const inside = [...open, key];
  const row = (name: string, x: Schema, required?: boolean) => {
    const f = shapeOf(root, x);
    const facts = [required === true && "required", ...factsOf(f)].filter(Boolean).join("; ");
    const more = opens(root, f) ? `\n${fields(root, x, `${pad}  `, inside, told)}` : "";
    return `${pad}- \`${name}\` ${typeWords(f)}${facts ? ` (${facts})` : ""}${f.note ? `: ${line(f.note)}` : ""}${more}`;
  };
  return [
    ...s.props.map((p) => row(p.rule ? `names that fit ${p.name}` : p.name, p.schema, p.required)),
    ...(isObj(s.extra) ? [row("any other name", s.extra)] : []),
    ...(s.places ?? []).map((p, i) => row(`[${i}]`, p)),
    ...s.groups.flatMap((g) => [`${pad}- ${g.how === "depends" ? "It depends:" : g.how === "one of" ? `One of these${g.by ? `, and \`${g.by}\` says which` : ""}:` : "One or more of these:"}`, ...g.choices.map((c) => { const f = shapeOf(root, c.schema); return `${pad}  - ${c.label}${c.label === f.type ? "" : ` ${typeWords(f)}`}${f.note ? `: ${line(f.note)}` : ""}${opens(root, f) ? `\n${fields(root, c.schema, `${pad}    `, inside, told)}` : ""}`; })]),
  ].join("\n");
}
const IN: Record<Param["in"], string> = { path: "In the path", query: "In the query", header: "In a header", cookie: "In a cookie", querystring: "The whole query" };
export const placeWords = (p: Param["in"]) => IN[p];
const mediaWords = (api: Api, m: Media, side: "send" | "answer", told: Set<string>) => {
  const schema = m.schema ?? m.item;
  const s = schema !== undefined ? shapeOf(api.root, schema) : undefined;
  const e = samplesOf(api.root, m, side)[0];
  const sample = e && asText(api.root, m, e.value, e.raw);
  return [`\`${m.type}\`${s ? `, ${m.item !== undefined && !m.schema ? "many of " : ""}${typeWords(s)}` : ""}`, s && opens(api.root, s) && fields(api.root, schema!, "", [], told), sample && sample.length < 6000 && `\`\`\`${/json/.test(m.type) ? "json" : ""}\n${sample}\n\`\`\``].filter(Boolean).join("\n\n");
};
/** All about one endpoint, as Markdown. */
export function endpoint(api: Api, o: Operation, level = "#", told = new Set<string>()): string {
  const params = (["path", "query", "querystring", "header", "cookie"] as const).map((where) => {
    const some = o.params.filter((p) => p.in === where);
    return some.length ? `${level}# ${IN[where]}\n\n${some.map((p) => { const s = shapeOf(api.root, p.schema); const facts = [p.required ? "required" : undefined, p.deprecated && !s.deprecated && "old, don't use it for something new", ...factsOf(s)].filter(Boolean).join("; "); return `- \`${p.name}\` ${typeWords(s)}${facts ? ` (${facts})` : ""}${p.note ?? s.note ? `: ${line(p.note ?? s.note)}` : ""}${opens(api.root, s) ? `\n${fields(api.root, p.schema, "  ", [], told)}` : ""}`; }).join("\n")}` : undefined;
  });
  return [
    `${level} ${o.title}`, `\`${o.method} ${o.path}\`${o.kind === "webhook" ? ", which this API sends to you" : o.kind === "callback" ? ", which this API sends to you afterwards" : ""}${o.deprecated ? ". Old: don't use it for something new." : ""}`, o.note,
    !o.summary && !o.note && "Nobody has written down what it is for. Don't make up a reason.", o.kind === "endpoint" && needWords(api, o.needs), ...params,
    o.body && [`${level}# What to send${o.body.required ? "" : " (optional)"}`, o.body.note, ...o.body.media.slice(0, 2).map((m) => mediaWords(api, m, "send", told))].filter(Boolean).join("\n\n"),
    o.answers.length > 0 && `${level}# Answers\n\n${o.answers.map((a) => [`${level}## ${a.status} ${line(answerNote(a))}`, a.headers.length > 0 && `Headers: ${a.headers.map((h) => `\`${h.name}\`${h.note ? ` (${line(h.note)})` : ""}`).join(", ")}`, a.media[0] && mediaWords(api, a.media[0], "answer", told)].filter(Boolean).join("\n\n")).join("\n\n")}`,
    ...o.callbacks.map((c) => endpoint(api, c, `${level}#`, told)),
  ].filter(Boolean).join("\n\n");
}
export function overview(api: Api): string {
  return [
    `# ${api.title}${api.version ? ` ${api.version}` : ""}`, api.summary, api.note, api.servers.length > 0 && `Servers:\n${api.servers.map((s) => `- ${s.url}${s.name || s.note ? ` (${line(s.name ?? s.note)})` : ""}`).join("\n")}`,
    api.schemes.length > 0 && `Login:\n${api.schemes.map((s) => `- ${s.id}: ${schemeWords(s)}${s.note ? `. ${line(s.note)}` : ""}`).join("\n")}`,
    ...partsOf(api).map((p) => `## ${p.name}\n\n${p.note ? `${p.note}\n\n` : ""}${p.operations.map((o) => `- \`${o.id}\` ${o.title === o.path ? "(nobody has written down what it is for)" : o.title}${o.deprecated ? " (old)" : ""}`).join("\n")}`),
    Object.keys(api.models).length > 0 && `Models: ${Object.keys(api.models).join(", ")}`,
  ].filter(Boolean).join("\n\n");
}
/** All of it in one text: the overview, and then each endpoint. */
export const wholeApi = (api: Api): string => [overview(api), ...api.operations.map((o) => endpoint(api, o, "##"))].join("\n\n") + "\n";
export function model(api: Api, name: string): string {
  const s = shapeOf(api.root, api.models[name]);
  const uses = usesOf(api, name);
  return [`# ${name}`, s.note, [typeWords({ ...s, type: s.kind === "object" ? "object" : s.type }), ...factsOf(s)].join("; "), opens(api.root, s) && fields(api.root, api.models[name]), uses.length > 0 && `Used by: ${uses.map((o) => `\`${o.id}\``).join(", ")}`].filter(Boolean).join("\n\n");
}
export interface Hit { kind: "endpoint" | "model" | "field"; op?: Operation; model?: string; text: string; n: number }
export function search(api: Api, words: string, most = 40): Hit[] {
  const all = words.toLowerCase().split(/\s+/).filter(Boolean);
  if (!all.length) return [];
  const hits: Hit[] = [];
  const look = (hit: Omit<Hit, "n">, name: string, note = "") => {
    const [a, b] = [name.toLowerCase(), note.toLowerCase()];
    if (!all.every((w) => a.includes(w) || b.includes(w))) return;
    hits.push({ ...hit, n: all.reduce((n, w) => n + (a === w ? 6 : a.split(/[^\p{L}\d]+/u).includes(w) ? 4 : a.includes(w) ? 3 : 1), 0) + { endpoint: 4, model: 2, field: 0 }[hit.kind] - Math.min(a.length, 200) / 200 });
  };
  for (const op of api.operations) {
    look({ kind: "endpoint", op, text: op.title }, `${op.method} ${op.path} ${op.title} ${op.name ?? ""}`, `${op.note ?? ""} ${op.tags.join(" ")}`);
    for (const p of op.params) look({ kind: "field", op, text: p.name }, p.name, p.note);
  }
  for (const [name, schema] of Object.entries(api.models)) {
    const s = shapeOf(api.root, schema);
    look({ kind: "model", model: name, text: name }, name, s.note);
    for (const p of s.props) look({ kind: "field", model: name, text: p.name }, p.name, shapeOf(api.root, p.schema).note);
  }
  return hits.sort((a, b) => b.n - a.n).slice(0, most);
}
/** A task for somebody's own AI, which can see the code. */
export const askAi = (api: Api, ops: Operation[], file: string) => `These endpoints of “${api.title}” in ${file} have no explanation yet:

${ops.map((o) => `- ${o.id}${o.name ? ` (${o.name})` : ""}`).join("\n")}

For each one, find the code that answers it, its tests, and the commits that added it. Then write into ${file}:
- a "summary" of at most eight words that says what people do with it,
- a "description" of one or two sentences: when somebody needs it, and what is surprising about it.

Use plain words. Don't repeat the path. If the code does not tell you the reason, leave it empty and list it for me. Change nothing else in the file.`;
