import { type Flow, loginOf, type Pass, type Step, withToken } from "./flows.ts";
import { count, list } from "./graph.ts";
import { type Api, type Call, cleanPath, type Field, type Need, SAME, type Scheme } from "./openapi.ts";
import { looksSecret, personalName, secretName, variable, wordsOf } from "./words.ts";
import { isValues, listOf, type Values } from "./yaml.ts";

/** Writes the page about an API: how to sign in, a diagram and the calls for each flow, and a table of everything. */

/** Longer tables are read by nobody, and make the page slow. */
const MOST_ROWS = 600;
const MOST_FIELDS = 8;

const lower = (text: string) => (/^[A-Z][a-z ]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text);
/** `order id`, `repository slug`, `username`. */
function nameOf(n: Need): string {
  const last = wordsOf(n.name).at(-1)!;
  if (n.kind === SAME) return `${n.of} ${["uuid", "guid", "slug", "number", "reference"].includes(last) ? last : "id"}`.trim();
  return /^(name|title|key|code|type|value|version)$/.test(n.kind) ? `${n.of} ${n.kind}` : n.kind;
}
const holder = (n: Need) => variable(nameOf(n));
const shown = (c: Call) => `${c.method} ${cleanPath(c.path)}`;
const code = (text: string) => `\`${text.replaceAll("`", "")}\``;

/* ---- What is sent, with examples ---- */

/** A name in the shell, written so that what stands after it is not read as a part of it. */
const raw = (name: string) => `\u0001${name}\u0002`;
const inShell = (text: string) => text.replace(/\u0001(\w+)\u0002(?=(["/&?])?)/g, (_, n: string, end?: string) => (end ? `$${n}` : `\${${n}}`));

const safe = (name: string, v: unknown): string | number | boolean | undefined => {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return Math.abs(v) < 1_000_000 ? v : undefined;
  if (typeof v !== "string" || personalName(name) || looksSecret(v)) return undefined;
  return /^[\p{L}\p{N}][\p{L}\p{N} .,_:+-]{0,39}$/u.test(v) && !/^[\d ().+-]{7,}$/.test(v) ? v : undefined;
};

/** An example for one field: from the file when it can't be a secret or somebody's own, and otherwise by its type. */
function sample(api: Api, field: Pick<Field, "name" | "schema">, given: unknown, uses: Pass[], depth = 0): unknown {
  const { name } = field;
  const s = api.follow(field.schema);
  const type = [s.type].flat().find((t) => t !== "null");
  const pass = uses.find((u) => u.need.name === name);
  const number = type === "integer" || type === "number";
  if (pass) return type === "array" ? [raw(holder(pass.need))] : raw(`${number ? "#" : ""}${holder(pass.need)}`);
  if (type !== "boolean" && secretName(name)) return raw(/token|jwt|bearer|authorization/i.test(name) ? "TOKEN" : /pass|pwd/i.test(name) ? "PASSWORD" : variable(name));
  const fields = api.fieldsOf(s);
  if (fields.length) return depth > 2 ? {} : bodyOf(api, s, given ?? s.example ?? s.default, uses, depth + 1);
  if (type === "array" || "items" in s) return depth > 2 ? [] : [sample(api, { name, schema: (s.items ?? {}) as Values }, listOf(given ?? s.example)[0], uses, depth + 1)];
  if (type === "object") return {};
  for (const v of [given, s.example, listOf(s.examples)[0], s.const, listOf(s.enum)[0], s.default]) {
    const fine = safe(name, v);
    if (fine !== undefined && (!number || typeof fine === "number")) return fine;
  }
  if (number) return typeof s.minimum === "number" && s.minimum > 0 && s.minimum < 1_000_000 ? s.minimum : 1;
  if (type === "boolean") return true;
  const format = String(s.format ?? "");
  if (format === "date") return "2026-01-31";
  if (format === "date-time") return "2026-01-31T12:00:00Z";
  if (format === "email" || /e-?mail$/i.test(name)) return "you@example.com";
  if (/^ur[il]/.test(format) || /ur[il]$/i.test(name)) return "https://example.com/hook";
  return `<${wordsOf(name).join(" ") || "text"}>`;
}

/** The fields that are needed, or the first ones when the file does not say. */
function bodyOf(api: Api, schema: unknown, example: unknown, uses: Pass[], depth = 0): Values {
  const fields = api.fieldsOf(schema).filter((f) => api.follow(f.schema).readOnly !== true && /^[\w.@-]{1,60}$/.test(f.name));
  const inside = (f: Field) => api.fieldsOf(api.follow(f.schema).items);
  const passes = (f: Field) => uses.some((u) => u.need.name === f.name || inside(f).some((x) => x.name === u.need.name));
  const wanted = fields.some((f) => f.required) ? fields.filter((f) => f.required || passes(f)) : fields.filter((f) => passes(f) || !api.fieldsOf(f.schema).length).sort((x, y) => Number(passes(y)) - Number(passes(x))).slice(0, 4);
  const given = isValues(example) ? example : {};
  return Object.fromEntries(wanted.slice(0, MOST_FIELDS).map((f) => [f.name, sample(api, f, given[f.name], uses, depth)]));
}

/** Text between double quotes in the shell. What the file says about a value can't get out of them. */
const word = (v: unknown) => String(isValues(v) || Array.isArray(v) ? "" : v).replace(/["\\$`]/g, "");

function curl(api: Api, { call: c, uses }: Step & { call: Call }, login?: Call): string {
  const auth: string[] = [];
  const query: string[] = [];
  c.security.forEach((name, i) => {
    const s = api.schemes.get(name)!;
    const token = i ? `$TOKEN_${i + 1}` : "$TOKEN";
    if (c === login && s.type !== "basic") return;
    if (s.type === "bearer") auth.push(`-H "Authorization: Bearer ${token}"`);
    else if (s.type === "basic") auth.push('-u "$LOGIN:$PASSWORD"');
    else if (s.type === "header") auth.push(`-H "${s.name}: ${token}"`);
    else if (s.type === "cookie") auth.push(`-b "${s.name}=${token}"`);
    else if (s.type === "query") query.push(`${s.name}=${token}`);
  });
  const path = cleanPath(c.path).replace(/\{([^}]*)\}/g, (_, name: string) => {
    const need = c.needs.find((n) => n.in === "path" && cleanPath(n.name) === name);
    return raw(need ? holder(need) : variable(name));
  });
  /** A value for the address or a header: an example, or a name to fill in. */
  const value = (name: string, schema: Values) => {
    const v = sample(api, { name, schema }, undefined, uses);
    return typeof v === "string" && v.startsWith("<") ? raw(variable(name)) : word(Array.isArray(v) ? v[0] : v).replace("#", "");
  };
  for (const p of c.params) {
    const name = p.name.replace(/[^\w.[\]-]/g, "");
    if (p.in === "query") query.push(`${name}=${value(p.name, p.schema).replaceAll(" ", "%20")}`);
    if (p.in === "header" && !/^(authorization|content-type|accept)$/i.test(name)) auth.push(`-H "${name}: ${value(p.name, p.schema)}"`);
  }
  const out = [`curl ${c.method === "GET" ? "" : `-X ${c.method} `}"$API${path}${query.length ? `?${query.join("&")}` : ""}"`, ...auth];
  let after = "";
  if (c.body?.type === "json") {
    const body = isValues(c.body.example) || api.fieldsOf(c.body.schema).length ? bodyOf(api, c.body.schema, c.body.example, uses) : {};
    if (Object.keys(body).length) {
      // Numbers stand without quotes, also when they are filled in later.
      const text = JSON.stringify(body, null, 2).replace(/"\\u0001#(\w+)\\u0002"/g, "$$$1").replace(/\\u0001(\w+)\\u0002/g, "$$$1");
      out.push('-H "Content-Type: application/json"', "-d @- <<JSON");
      after = `\n${text}\nJSON`;
    }
  } else if (c.body && c.body.type !== "other") {
    for (const [name, v] of Object.entries(bodyOf(api, c.body.schema, c.body.example, uses))) {
      const file = api.follow(api.fieldsOf(c.body.schema).find((f) => f.name === name)?.schema).format === "binary";
      out.push(`${c.body.type === "files" ? "-F" : "--data-urlencode"} "${name}=${file ? "@file" : word(Array.isArray(v) ? v[0] : v).replace("#", "")}"`);
    }
  } else if (c.body) out.push("--data-binary @file");
  return inShell(out.join(" \\\n  ")) + after;
}

/* ---- What is said ---- */

/** Which later steps use something of this one: `the order id` for 3, 4 and 5. */
function givesOf(flow: Flow, i: number): { name: string; at: string; many: boolean; holder: string; steps: number[] }[] {
  const out = new Map<string, { name: string; at: string; many: boolean; holder: string; steps: number[] }>();
  flow.steps.forEach((s, k) => {
    for (const u of s.uses) {
      if (u.step !== i) continue;
      const old = out.get(u.given.at) ?? { name: nameOf(u.need), at: u.given.at, many: u.given.many, holder: holder(u.need), steps: [] };
      if (!old.steps.includes(k + 1)) old.steps.push(k + 1);
      out.set(u.given.at, old);
    }
  });
  return [...out.values()];
}
const stepList = (steps: number[]) => steps.length > 2 && steps.at(-1)! - steps[0] === steps.length - 1 ? `steps ${steps[0]} to ${steps.at(-1)}` : `${steps.length === 1 ? "step" : "steps"} ${list(steps.map(String), 8)}`;

function noteOf(flow: Flow, i: number, login?: Call): string {
  const { call, message, uses } = flow.steps[i];
  if (message) return `The API calls your webhook receiver${message.says ? `: ${lower(message.says)}` : ""}.${message.address ? ` It uses the address that you sent as ${message.address}.` : ""}`;
  const c = call!;
  const said = [`${c.says}${/[.!?…]$/.test(c.says) ? "" : "."}`];
  const from = new Map<number, string[]>();
  for (const u of uses) from.set(u.step + 1, [...(from.get(u.step + 1) ?? []), `${u.given.many ? "one" : "the"} ${nameOf(u.need)}`]);
  if (uses.length) said.push(`${c.method === "GET" || c.method === "DELETE" ? "It uses" : "Send"} ${list([...from].map(([step, names]) => `${list(names)} from step ${step}`))}.`);
  const open = c.needs.filter((n) => !uses.some((u) => u.need === n));
  if (open.length) said.push(`You have to know the ${list([...new Set(open.map(nameOf))])} already. No step before gives it.`);
  const gives = givesOf(flow, i);
  if (c === login && flow.steps.length > i + 1) said.push("The answer has the token for the calls after it.");
  const bySteps = new Map<string, string[]>();
  for (const g of gives) bySteps.set(stepList(g.steps), [...(bySteps.get(stepList(g.steps)) ?? []), `the ${g.name}${g.many ? "s" : ""}`]);
  if (gives.length) said.push(`The answer has ${list([...bySteps].map(([steps, names]) => `${list(names)} for ${steps}`))}.`);
  return said.join(" ");
}

const WHY: Record<Flow["by"], string> = {
  links: "The links in the file give this order.",
  ids: "The order comes from the ids that one call gives and the next one needs.",
  paths: "The order comes from the paths. The file does not say where the answers have the id.",
  names: "The order comes from the names of the calls.",
  webhooks: "The file does not say when, or in which order.",
};

function drawing(flow: Flow, title: string, login?: Call): string {
  const out = ["diagram sequence"];
  if (flow.steps.some((s) => s.call)) out.push('client "Client" [icon: desktop]');
  out.push(`api "${title}" [icon: server]`);
  if (flow.steps.some((s) => s.message)) out.push('receiver "Your webhook receiver" [icon: web]');
  out.push("");
  flow.steps.forEach((s, i) => {
    if (s.message) return out.push(`${i + 1}. api --> receiver : ${s.message.name}`);
    out.push(`${i + 1}. client -> api : ${shown(s.call!)}`);
    const back = [...(s.call === login && flow.steps.length > i + 1 ? ["token"] : []), ...givesOf(flow, i).map((g) => `${g.name}${g.many ? "s" : ""}`)];
    // An answer is only drawn when something in it is used again.
    if (back.length) out.push(`${i + 1}. api --> client : ${list([...new Set(back)], 3)}`);
  });
  return out.join("\n");
}

function flowPart(api: Api, flow: Flow, heading: string, login?: Call): string[] {
  const calls = flow.steps.filter((s): s is Step & { call: Call } => !!s.call);
  const said = `${calls.length ? count(calls.length, "call") : count(flow.steps.length, "message")}${calls.length && calls.length < flow.steps.length ? `, and ${count(flow.steps.length - calls.length, "message")} from the API` : ""}. ${WHY[flow.by]}`;
  const out = [`## ${heading}`, "", `@summary: ${said}`, "", "```md2arch", drawing(flow, api.title, login), "```", ""];
  flow.steps.forEach((_, i) => out.push(`@note ${i + 1}: ${noteOf(flow, i, login)}`));
  out.push("");
  if (!calls.length) return out;
  const lines = flow.steps.flatMap((s, i) => {
    if (!s.call) return [`# ${i + 1}. The API calls you: ${s.message!.name}`, ""];
    const keep = [...(s.call === login && s.call.token ? [{ at: s.call.token, holder: "TOKEN", many: false }] : []), ...givesOf(flow, i)];
    return [`# ${i + 1}. ${s.call.says}`, curl(api, s as Step & { call: Call }, login), ...keep.map((g) => `# Keep ${g.many ? "one " : ""}"${g.at.replace(/[^\w.[\]-]/g, "")}" of the answer as ${g.holder}`), ""];
  });
  return [...out, "### Try it", "", "```sh", lines.join("\n").trimEnd(), "```", ""];
}

function wayIn(s: Scheme): string {
  if (s.type === "bearer") return `Send a token in the header ${code("Authorization: Bearer $TOKEN")}.${s.way ? ` The token comes from ${s.way}${s.from ? `, at ${code(s.from)}` : ""}.` : ""}`;
  if (s.type === "basic") return `Send your name and password with HTTP Basic, in curl ${code('-u "$LOGIN:$PASSWORD"')}.`;
  if (s.type === "header") return `Send your key in the header ${code(`${s.name}: $TOKEN`)}.`;
  if (s.type === "query") return `Send your key in the address, as ${code(`?${s.name}=$TOKEN`)}.`;
  if (s.type === "cookie") return `Send the cookie ${code(`${s.name}=$TOKEN`)}.`;
  return "One way to sign in is of a kind that has no example here. Look into the file.";
}

function signIn(api: Api, heading: string, login?: Call): string[] {
  const used = new Set(api.calls.flatMap((c) => c.security));
  const ways = [...new Set([...used].map((n) => wayIn(api.schemes.get(n)!)))];
  const open = api.calls.filter((c) => !c.security.length).length;
  const out = [`## ${heading}`, ""];
  if (!ways.length) out.push("The file says nothing about signing in.", "");
  else if (ways.length === 1) out.push(ways[0], "");
  else out.push("Each call needs one of these, or more:", "", ...ways.map((w) => `- ${w}`), "");
  if (login && api.calls.some((c) => withToken(api, c))) out.push(`You get the token from ${code(shown(login))}, in the field ${code(login.token!.replace(/[^\w.[\]-]/g, ""))} of the answer.`, "");
  if (ways.length && open) out.push(`${count(open, "call")} ${open === 1 ? "works" : "work"} without it.`, "");
  if (!api.calls.length) return out;
  return [...out, "The examples below use these names. Fill them in first:", "", "```sh", `export API="${api.server ?? "https://api.example.com"}"`, ...(ways.length ? ['export TOKEN="..."'] : []), "```", ""];
}

function table(api: Api, heading: string): string[] {
  const out = [`## ${heading}`, ""];
  const tags = new Map<string, Call[]>();
  for (const c of api.calls.slice(0, MOST_ROWS)) tags.set(c.tag, [...(tags.get(c.tag) ?? []), c]);
  for (const [tag, calls] of tags) {
    out.push(`### ${tag}`, "", "| Call | What it does |", "| --- | --- |");
    for (const c of calls) out.push(`| ${code(shown(c))} | ${c.says}${c.deprecated ? " (deprecated)" : ""} |`);
    out.push("");
  }
  return out;
}

/** The parts of the page about one API. Beside others, its name is in every heading. */
export function apiPart(api: Api, flows: Flow[], off: Flow[], alone: boolean): string[] {
  const login = loginOf(api);
  const named = (heading: string) => (alone ? heading : `${api.title}: ${lower(heading)}`);
  const told = new Set(flows.flatMap((f) => f.steps.flatMap((s) => s.call?.key ?? [])));
  const rest = api.calls.length - told.size;
  const left = [
    ...(rest && flows.length ? [`${rest} of ${count(api.calls.length, "call")}. All of them are in the table below.`] : []),
    ...(off.length ? [`${count(off.length, "more flow")}: ${list(off.map((f) => f.title), 12)}.`] : []),
    ...(api.webhooks.length > 8 && flows.some((f) => f.by === "webhooks") ? [`${count(api.webhooks.length - 8, "more message")} that the API sends.`] : []),
    ...(api.calls.length > MOST_ROWS ? [`${api.calls.length - MOST_ROWS} calls that are not in the table either, because it ends after ${MOST_ROWS}.`] : []),
    ...api.left,
  ];
  return [
    ...(alone || !api.about ? [] : [`## ${api.title}`, "", api.about, ""]),
    ...signIn(api, named("How to sign in"), login),
    ...flows.flatMap((f) => flowPart(api, f, named(f.title), login)),
    ...(left.length ? [`## ${named("Not in the flows")}`, "", ...left.map((l) => `- ${l}`), ""] : []),
    ...(api.calls.length ? table(api, named("All calls")) : []),
  ];
}
