import { createInterface } from "node:readline";
import { diff } from "../src/lib/diff.ts";
import { askAi, coverage } from "../src/lib/explain.ts";
import { risks } from "../src/lib/risk.ts";
import { empty, type Schema } from "../src/lib/schema.ts";
import { at, commits, find, load, Say } from "./files.ts";
import * as words from "./words.ts";

/* An MCP server on standard input and output. It only reads one file and its history, and nothing leaves the computer. */

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
type Args = Record<string, string | undefined>;
export interface Tool { name: string; description: string; args?: Record<string, string>; needs?: string[]; run: (s: Schema, a: Args, file: string) => string | Promise<string> }

const tableIn = (s: Schema, name: string) => {
  const t = s.tables.find((x) => x.id === name) ?? s.tables.find((x) => x.id.toLowerCase() === name.toLowerCase() || x.name.toLowerCase() === name.toLowerCase() || x.alias === name);
  if (!t) throw new Say(`There is no table “${name}”. Similar ones:\n${words.search(s, name.replace(/[_.]+/g, " "))}`);
  return t;
};
export const TOOLS: Tool[] = [
  { name: "database_overview", description: "What this database is for, and why each table is there. Start here before you write SQL, a migration or a model.", run: (s, _, file) => words.overview(s, file) },
  { name: "table", description: "Everything about one table: why it is there, each column with its reason, relations in words, indexes, allowed values, events, and which columns are private.", args: { name: "The name of the table, such as orders or core.users" }, needs: ["name"], run: (s, a) => words.table(s, tableIn(s, a.name!)) },
  { name: "search_database", description: "Find tables, columns, events and settings by words in their name or in their reason.", args: { words: "Words to look for, such as invoice address" }, needs: ["words"], run: (s, a) => words.search(s, a.words!) },
  { name: "join_path", description: "How to get from one table to another: the shortest chain of joins with their columns.", args: { from: "The first table", to: "The other table" }, needs: ["from", "to"], run: (s, a) => words.path(s, tableIn(s, a.from!).id, tableIn(s, a.to!).id) ?? "No relation connects them." },
  { name: "private_data", description: "The columns with personal data or secrets. Ask before you write logs, exports, API answers or test data.", run: (s) => words.privateData(s) },
  { name: "events", description: "The events and messages of the system: who sends each one, who listens, and what it carries.", run: (s) => words.events(s) },
  { name: "settings", description: "The environment variables of the system: what each is for, and whether it is required. Names only, never values.", run: (s) => words.settings(s) },
  { name: "database_changes", description: "What changed in the database between two versions in Git, in plain words, and what it can break. Without a version, it lists the last commits.", args: { from: "The older commit, branch or tag, such as main", to: "The newer one. Without it, the file as it is now." }, run: async (s, a, file) => {
    if (!a.from) return commits(file).map((c) => `- ${c.id} ${c.date} ${c.author}: ${c.title}`).join("\n") || "Git has no version of this file yet.";
    const was = (await at(file, a.from)) ?? empty();
    const is = a.to ? ((await at(file, a.to)) ?? empty()) : s;
    return words.changes(diff(was, is), risks(was, is));
  } },
  { name: "unexplained_tables", description: "The tables that have no written reason yet, with a task that says how to find it in the code and write it down.", run: (s, _, file) => { const c = coverage(s); return c.missing.length ? askAi(s, c.missing, file) : "Every table says why it is there."; } },
];

/** One call of a tool. The file is read each time, so that an answer is never older than it. */
export async function call(name: string | undefined, args: Args, named?: string): Promise<{ text: string; bad?: boolean }> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { text: `There is no tool “${name}”.`, bad: true };
  try {
    for (const n of tool.needs ?? []) if (typeof args[n] !== "string" || !args[n].trim()) throw new Say(`“${n}” is missing.`);
    const file = find(named);
    return { text: await tool.run(await load(file), args, file) };
  } catch (e) { return { text: e instanceof Error ? e.message : String(e), bad: true }; }
}
export const inputOf = (t: Tool) => ({ type: "object", properties: Object.fromEntries(Object.entries(t.args ?? {}).map(([k, description]) => [k, { type: "string", description }])), required: t.needs ?? [] });

export function serve(named?: string) {
  const send = (m: object) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`);
  const answer = async (method: string, params: { name?: string; arguments?: Args; protocolVersion?: string } = {}): Promise<object | undefined> => {
    if (method === "initialize") return { protocolVersion: VERSIONS.includes(params.protocolVersion ?? "") ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "md2db", version: __VERSION__ }, instructions: "The documentation of this project's database. Look here before you guess what a table or a column is for. When it says that a reason is not written, don't make one up." };
    if (method === "ping") return {};
    if (method === "tools/list") return { tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: inputOf(t), annotations: { readOnlyHint: true, openWorldHint: false } })) };
    if (method !== "tools/call") return undefined;
    const { text, bad } = await call(params.name, params.arguments ?? {}, named);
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
