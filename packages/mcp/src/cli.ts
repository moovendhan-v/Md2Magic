import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { FIND, findTools, type HttpTool, noTool, requestOf, type Tool, USE } from "../../../apps/server/src/find-tool.ts";
import manual from "../../../apps/web/public/utcp.json";
import { Child, lines, type Message } from "./child.ts";
import { runFile } from "./run.ts";
import servers from "./servers.json";
import own from "./tools.json";

declare const __VERSION__: string;
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
type Id = keyof typeof servers;

/* The tools of the products that run here, and those of the website. md2arch would need an open tab to say its syntax, so the website does. */
const FROM_SITE: Record<string, string> = { get_file_format: "md2magic.get_file_format", make_page: "md2magic.make_page", get_document_syntax: "docs.get_syntax", get_diagram_syntax: "arch.get_syntax" };
const online = (manual.tools as unknown as HttpTool[]).filter((t) => FROM_SITE[t.name]).map((t) => ({ ...t, name: FROM_SITE[t.name] }));
const local = (own as Tool[]).filter((t) => !online.some((o) => o.name === t.name)).map((t) => ({ ...t, tags: servers[t.name.split(".")[0] as Id].tags }));
const TOOLS: Tool[] = [...online, ...local];

const LISTED = [
  { ...FIND, description: "Finds a tool of Md2Magic and says what it needs: write and check slides, read and change architecture diagrams, write documents, read what a database and an API of the project are for, plan what to update and to integrate when an API has a new version, and put a page with a link on the web. Then call it with use_tool." },
  { ...USE, description: "Uses a tool that find_tool named. For slides, start with slides.search_library {query: what the slide should show}, then slides.get_example {id}, and end with slides.validate_deck {markdown}: these three need no find_tool. Some of them write files into the project, or change the diagram that is open in the browser: find_tool says so.", annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true } },
];

function serve() {
  const send = (m: Message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`);
  const children = new Map<Id, Child>();
  const asked = new Map<Message["id"], { ok(v: unknown): void; no(e: Error): void }>();
  let last = 0;
  let abilities: { roots?: object } = {};
  const up = (method: string, params: unknown) => new Promise<unknown>((ok, no) => {
    const id = `md2magic-${++last}`;
    asked.set(id, { ok, no });
    send({ id, method, params });
  });

  async function use(name: unknown, args: Record<string, unknown>) {
    const said = (text: string, isError = false) => ({ content: [{ type: "text", text }], isError });
    const tool = TOOLS.find((t) => t.name === name);
    if (!tool) return said(noTool(TOOLS, name), true);
    try {
      const site = online.find((t) => t === tool);
      if (site) {
        const got = await fetch(requestOf(site, args), { signal: AbortSignal.timeout(30_000) });
        return said(await got.text(), !got.ok);
      }
      const [id, own] = tool.name.split(".") as [Id, string];
      if (!children.has(id)) children.set(id, new Child(servers[id].run, abilities.roots ? { roots: {} } : {}, up));
      return await children.get(id)!.ask("tools/call", { name: own, arguments: args });
    } catch (e) {
      return said((e as Error).message, true);
    }
  }

  async function hear(m: Message) {
    if (!m.method) {
      const wait = asked.get(m.id);
      asked.delete(m.id);
      return m.error ? wait?.no(new Error(m.error.message)) : wait?.ok(m.result);
    }
    const { id, method } = m;
    if (id === undefined) return;
    const params = (m.params ?? {}) as Record<string, unknown>;
    if (method === "ping") return send({ id, result: {} });
    if (method === "tools/list") return send({ id, result: { tools: LISTED } });
    if (method === "initialize") {
      abilities = (params.capabilities ?? {}) as typeof abilities;
      return send({ id, result: { protocolVersion: VERSIONS.includes(params.protocolVersion as string) ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "md2magic", title: "Md2Magic", version: __VERSION__ }, instructions: "Documents, slides and architecture diagrams from Markdown, and what the database and the APIs of a project are for. Ask find_tool for what you want to do, then call use_tool. Read the syntax before you write: md2magic.get_file_format for a file that holds all three, slides.get_syntax, arch.get_syntax or docs.get_syntax for one. For a slide or a deck: first slides.search_library with what it should show, in plain words such as show why customers leave, because there are hundreds of finished slides and diagrams; then slides.get_example for the one that fits, put in your own content, and end with slides.validate_deck. In md2arch, changes are usually proposals that the user has to accept there." } });
    }
    if (method !== "tools/call") return send({ id, error: { code: -32601, message: "There is no such method" } });
    const given = (params.arguments ?? {}) as Record<string, unknown>;
    if (params.name === "find_tool") return send({ id, result: { content: [{ type: "text", text: findTools(TOOLS, given.query) }], isError: false } });
    if (params.name !== "use_tool") return send({ id, error: { code: -32602, message: "There is no such tool" } });
    const args = given.arguments ?? {};
    if (typeof args !== "object" || Array.isArray(args)) return send({ id, result: { content: [{ type: "text", text: "`arguments` has to be an object" }], isError: true } });
    send({ id, result: await use(given.name, args as Record<string, unknown>) });
  }

  const end = () => { for (const c of children.values()) c.stop(); process.exit(0); };
  process.stdin.setEncoding("utf8").on("data", lines((m) => void hear(m), () => send({ id: null, error: { code: -32700, message: "That is not JSON" } }))).on("end", end);
  process.on("SIGTERM", end).on("SIGINT", end);
}

/** What a UTCP client needs to find all tools by itself. */
const TEMPLATES = [
  { name: "md2magic", call_template_type: "http", http_method: "GET", url: "https://md2magic.cybertechmind.com/utcp.json" },
  ...Object.entries(servers).map(([id, { run }]) => ({ name: `md2magic_${id}`, call_template_type: "mcp", config: { mcpServers: { local: { transport: "stdio", command: "npx", args: ["-y", ...run] } } } })),
];
function addTo(file: string) {
  let now: { manual_call_templates?: { name?: string }[] } = {};
  if (existsSync(file)) {
    try { now = JSON.parse(readFileSync(file, "utf8")); } catch { throw new Error(`${file} is not JSON, so it was left as it is. Correct it, and run this again.`); }
  }
  const others = (now.manual_call_templates ?? []).filter((t) => !TEMPLATES.some((o) => o.name === t.name));
  writeFileSync(file, `${JSON.stringify({ ...now, manual_call_templates: [...others, ...TEMPLATES] }, null, 2)}\n`);
  return `Md2Magic is in ${file}\n\nTo use it in Claude Code:\n  claude mcp add utcp -e UTCP_CONFIG_FILE="${file}" -- npx -y @utcp/code-mode-mcp`;
}

const [command, what] = process.argv.slice(2);
if (!command) serve();
else if (command === "--version") console.log(__VERSION__);
else if (command === "run") {
  const rest = process.argv.slice(3);
  runFile(rest.find((a) => !a.startsWith("-")), { open: !rest.includes("--no-open") }).catch((e: Error) => { console.error(e.message); process.exit(1); });
} else if (command === "tools") console.log(findTools(TOOLS, process.argv.slice(3).join(" ")));
else if (command === "utcp" && !what) console.log(JSON.stringify({ manual_call_templates: TEMPLATES }, null, 2));
else if (command === "utcp" && what === "init") {
  try { console.log(addTo(path.resolve(".utcp_config.json"))); } catch (e) { console.error((e as Error).message); process.exit(1); }
} else {
  console.error("md2magic-mcp              The MCP server. AI tools start it\nmd2magic-mcp run <file>   Opens a runbook or a README, with buttons that run its commands here\nmd2magic-mcp tools [what] Finds a tool\nmd2magic-mcp utcp         Prints the config for UTCP\nmd2magic-mcp utcp init    Adds it to .utcp_config.json in this folder");
  process.exit(command === "--help" || command === "help" ? 0 : 1);
}
