import { relative } from "node:path";
import { createInterface } from "node:readline";
import { type Api, operationIn, serversOf } from "../src/lib/api.ts";
import { code, LANGUAGES, type Language } from "../src/lib/code.ts";
import { diff } from "../src/lib/diff.ts";
import { misfits } from "../src/lib/fits.ts";
import { serverUrl, shownRequest } from "../src/lib/request.ts";
import { isJson } from "../src/lib/sample.ts";
import { newsOf } from "../src/lib/news.ts";
import { ONLY, type Only, plan } from "../src/lib/plan.ts";
import { askAi, endpoint, model, overview, search, unexplained } from "../src/lib/words.ts";
import { at as atCommit, before, commits, find, fromWeb, isAddress, load, meant, Say } from "./files.ts";
import * as words from "./words.ts";

/* An MCP server on standard input and output. It only reads one file and its history. It never calls the API. Only an address that the person who started it wrote there is read from the web, and none that a tool is asked with. */

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
type Args = Record<string, string | undefined>;
/** The API as it is now, and the version that the app of this person already uses. Each is a file or an address, and the second can be a commit too. */
export interface Source { is?: string; done?: string }
interface Here extends Source { /** What it is called in a text. */ name: string; /** Empty when the API is read from the web. */ file?: string }
export interface Tool { name: string; description: string; args?: Record<string, string>; needs?: string[]; run: (api: Api, a: Args, at: Here) => string | Promise<string> }

const found = (api: Api, text: string) => search(api, text, 20).map((h) => (h.kind === "field" ? `- ${h.text} in ${h.op ? h.op.id : `the model ${h.model}`}` : h.op ? `- ${h.op.id}: ${h.op.title}` : `- the model ${h.model}`)).join("\n");
export const opIn = (api: Api, name: string) => {
  const o = operationIn(api, name.trim());
  if (!o) throw new Say(`There is no endpoint “${name}”. Write it like “GET /parcels/{id}”, or its operationId.${((f) => (f ? ` Similar ones:\n${f}` : ""))(found(api, name.replace(/^[A-Z]+\s+/, "").replace(/[{}/_-]+/g, " ")))}`);
  return o;
};
export const sampleCode = (api: Api, name: string, lang = "curl") => {
  const o = opIn(api, name);
  const l = LANGUAGES.find(([id, label]) => id === lang.toLowerCase() || label.toLowerCase() === lang.toLowerCase());
  if (!l) throw new Say(`“${lang}” is not one of ${LANGUAGES.map(([id]) => id).join(", ")}.`);
  return code(shownRequest(api, o, serverUrl(serversOf(api, o)[0]) || "https://your-server.example"), l[0] as Language);
};
/** Two versions of the API, and what to call them. A tool can only name commits: files and addresses are chosen by the person who starts this. */
async function two(api: Api, a: Args, at: Here) {
  const commit = async (ref: string) => {
    if (!at.file) throw new Say(`The API is read from ${at.name}, which has no commits. Start this again with --done, and the file or the commit that the app was written for.`);
    if (isAddress(ref)) throw new Say("Name a commit, a branch or a tag.");
    const got = await atCommit(at.file, ref);
    if (!got) throw new Say(`The file was not there at ${ref}.`);
    return got;
  };
  const last = a.from ?? at.done ?? (at.file && await before(at.file));
  if (!last) throw new Say(at.file ? "Git has only one version of this file, so there is nothing to compare with." : "It is not known which version the app uses. Start this again with --done, and the file or the commit that the app was written for.");
  const was = a.from ? await commit(a.from) : await meant(last, at.file);
  if (!was) throw new Say(`The file was not there at ${last}.`);
  return { was, is: a.to ? await commit(a.to) : api, from: last, to: a.to ?? "now" };
}
const ENDPOINT = "The endpoint, such as “GET /parcels/{id}”, or its operationId";
export const TOOLS: Tool[] = [
  { name: "api_overview", description: "What this API is for, its servers and logins, and every endpoint with what it does. Start here before you write code that calls the API.", run: (api) => overview(api) },
  { name: "endpoint", description: "Everything about one endpoint: login, parameters with their limits, what to send, every answer with an example.", args: { name: ENDPOINT }, needs: ["name"], run: (api, a) => endpoint(api, opIn(api, a.name!)) },
  { name: "search_api", description: "Find endpoints, fields and models by words in their name or explanation.", args: { words: "Words to look for, such as cancel order" }, needs: ["words"], run: (api, a) => found(api, a.words!) || "Nothing has these words in it." },
  { name: "model", description: "Everything about one model: its fields with their rules, and which endpoints use it.", args: { name: "The name of the model, such as Parcel" }, needs: ["name"], run: (api, a) => {
    const n = Object.keys(api.models).find((m) => m === a.name) ?? Object.keys(api.models).find((m) => m.toLowerCase() === a.name!.toLowerCase());
    if (!n) throw new Say(`There is no model “${a.name}”. There are: ${Object.keys(api.models).join(", ")}`);
    return model(api, n);
  } },
  { name: "request_example", description: "Code that calls one endpoint, with what it needs and an example of each value.", args: { name: ENDPOINT, language: `One of ${LANGUAGES.map(([id]) => id).join(", ")}. Without it: curl` }, needs: ["name"], run: (api, a) => sampleCode(api, a.name!, a.language) },
  { name: "check_json", description: "Whether a JSON value fits what the file says about an endpoint. Use it for test data, for code that builds a request, and for answers that were recorded.", args: { name: ENDPOINT, json: "The JSON text", status: "For an answer: its status, such as 200. Without it, the JSON is what is sent." }, needs: ["name", "json"], run: (api, a) => {
    const o = opIn(api, a.name!);
    let value: unknown;
    try { value = JSON.parse(a.json!); } catch (e) { throw new Say(`This is not JSON: ${(e as Error).message}`); }
    const answer = a.status ? (o.answers.find((x) => x.status === a.status) ?? o.answers.find((x) => x.status.toUpperCase() === `${a.status![0]}XX`) ?? o.answers.find((x) => x.status === "default")) : undefined;
    if (a.status && !answer) throw new Say(`The file has no answer ${a.status} here. It has: ${o.answers.map((x) => x.status).join(", ")}`);
    const media = (answer ?? o.body)?.media.find((m) => isJson(m.type));
    if (!media) throw new Say(`The file has no JSON ${a.status ? "in this answer" : "to send here"}.`);
    const bad = misfits(api.root, media.schema, value, a.status ? "answer" : "send");
    return bad.length ? `It does not fit:\n${bad.map((b) => `- ${b}`).join("\n")}` : "It fits.";
  } },
  { name: "integration_plan", description: "What to do in an app that uses this API, since the version it was written for: which calls to stop, which to correct, which endpoints are new, with all details of each. Use it when the API has a new version, or when somebody asks what is new, what to update or what to integrate.", args: { from: "The commit, branch or tag of the version that the app uses now. Without it, the one this server was started with, or the version before.", to: "The newer commit. Without it, the API as it is now.", only: "new, updated or gone. Without it, all three.", name: `Only this endpoint. ${ENDPOINT}` }, run: async (api, a, at) => {
    if (a.only && !ONLY.includes(a.only as Only)) throw new Say(`“${a.only}” is not one of ${ONLY.join(", ")}.`);
    const { was, is, from, to } = await two(api, a, at);
    const news = newsOf(was, is);
    return plan(is, news, { from, to, only: a.only as Only | undefined, ops: a.name ? [news.d.ops.find((o) => o.id === a.name!.trim())?.id ?? opIn(is, a.name).id] : undefined, rest: "Ask this tool for each of them with its name." });
  } },
  { name: "api_changes", description: "Every change in the API between two versions, and first what can break programs that use it. For those who write the API. Without a version, it lists the last commits.", args: { from: "The older commit, branch or tag, such as main", to: "The newer one. Without it, the API as it is now." }, run: async (api, a, at) => {
    if (!a.from && at.file) return commits(at.file).map((c) => `- ${c.id} ${c.date} ${c.author}: ${c.title}`).join("\n") || "Git has no version of this file yet.";
    const { was, is } = await two(api, a, at);
    return words.changes(diff(was, is));
  } },
  { name: "unexplained_endpoints", description: "The endpoints that nobody has explained yet, with a task that says how to find it in the code and write it down.", run: (api, _, at) => { const some = unexplained(api); return some.length ? askAi(api, some, at.name) : "Every endpoint says what it is for."; } },
];

/** One call of a tool. The API is read each time, so that an answer is never older than the file. */
export async function call(name: string | undefined, args: Args, source: Source): Promise<{ text: string; bad?: boolean }> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { text: `There is no tool “${name}”.`, bad: true };
  try {
    for (const n of tool.needs ?? []) if (typeof args[n] !== "string" || !args[n].trim()) throw new Say(`“${n}” is missing.`);
    const a = Object.fromEntries(Object.keys(tool.args ?? {}).filter((k) => args[k] !== undefined && args[k] !== null && args[k] !== "").map((k) => [k, String(args[k])]));
    if (source.is && isAddress(source.is)) return { text: await tool.run((await fromWeb(source.is)).api, a, { ...source, name: source.is }) };
    const file = find(source.is);
    return { text: await tool.run(await load(file), a, { ...source, file, name: relative(process.cwd(), file) }) };
  } catch (e) { return { text: e instanceof Error ? e.message : String(e), bad: true }; }
}
export const inputOf = (t: Tool) => ({ type: "object", properties: Object.fromEntries(Object.entries(t.args ?? {}).map(([k, description]) => [k, { type: "string", description }])), required: t.needs ?? [] });

export function serve(source: Source) {
  const send = (m: object) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`);
  const answer = async (method: string, params: { name?: string; arguments?: Args; protocolVersion?: string } = {}): Promise<object | undefined> => {
    if (method === "initialize") return { protocolVersion: VERSIONS.includes(params.protocolVersion ?? "") ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "md2api", version: __VERSION__ }, instructions: "The documentation of the API that this project has or uses. Look here before you guess a path, a field or a limit. When the API has a new version, or somebody asks what is new, what to update or what to integrate, start with integration_plan. When it says that nobody has written down what something is for, don't make it up." };
    if (method === "ping") return {};
    if (method === "tools/list") return { tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: inputOf(t), annotations: { readOnlyHint: true, openWorldHint: false } })) };
    if (method !== "tools/call") return undefined;
    const { text, bad } = await call(params.name, params.arguments ?? {}, source);
    return { content: [{ type: "text", text }], ...(bad && { isError: true }) };
  };
  createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    let m: { id?: string | number; method?: string; params?: object };
    try { m = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "This is not JSON." } }); }
    // What has no id is only news, and wants no answer.
    if (m.id === undefined || !m.method) return;
    void answer(m.method, m.params).then((result) => send(result ? { id: m.id, result } : { id: m.id, error: { code: -32601, message: `${m.method} is not known here.` } }));
  });
}
