import { statSync } from "node:fs";
import { relative } from "node:path";
import { parseArgs } from "node:util";
import type { Api } from "../src/lib/api.ts";
import { diff } from "../src/lib/diff.ts";
import { endpoint, model, overview, unexplained } from "../src/lib/words.ts";
import { at, find, load, Say } from "./files.ts";
import { opIn, sampleCode, serve } from "./mcp.ts";
import { mock } from "./mock.ts";
import * as words from "./words.ts";

const HELP = `md2api ${__VERSION__}: API docs from the file you have

  md2api check [file]          Is the file right, and what has no explanation yet?
      --min <percent>          Fail when fewer endpoints than this say what they are for
      --strict                 Fail when something in the file is not right
  md2api changes <from> [to]   What changed between two commits, and what it can break
      --fail                   Fail when it can break programs that use the API
  md2api mock [file]           A server on this computer that answers from the examples
      --port <number>          4010, if you say nothing
      --host <address>         127.0.0.1, if you say nothing
  md2api show [name]           The whole API, or one endpoint or model, as Markdown
  md2api code <endpoint>       Code that calls it
      --in <language>          curl, js, python, go, java, php, csharp, ruby or http
  md2api mcp [file]            The MCP server, for Claude and other AI tools

      --file <file>            Which file, for all of them

  Without a file, it takes the only OpenAPI or Swagger file of the repository.`;

async function main() {
  const { values: o, positionals: [command, a, b] } = parseArgs({ allowPositionals: true, options: { min: { type: "string" }, strict: { type: "boolean" }, fail: { type: "boolean" }, port: { type: "string" }, host: { type: "string" }, in: { type: "string" }, file: { type: "string" }, help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" } } });
  if (o.version) return console.log(__VERSION__);
  if (o.help || !command) return console.log(HELP);
  if (command === "mcp") return serve(a ?? o.file);
  if (command === "check") {
    const file = find(a ?? o.file);
    const api = await load(file);
    const some = unexplained(api);
    const percent = Math.floor(((api.operations.length - some.length) / (api.operations.length || 1)) * 100);
    console.log(`${relative(process.cwd(), file)}: ${api.operations.length} endpoints, ${api.operations.length - some.length} say what they are for (${percent}%).`);
    if (api.remarks.length) console.log(`\nNot right:\n${api.remarks.map((r) => `  ${r}`).join("\n")}`);
    if (some.length) console.log(`\nNo explanation yet:\n${some.map((x) => `  ${x.id}`).join("\n")}`);
    if (o.strict && api.remarks.length) process.exitCode = 1;
    if (o.min && percent < Number(o.min)) { console.error(`\nAt least ${o.min}% is wanted.`); process.exitCode = 1; }
    return;
  }
  if (command === "changes") {
    if (!a) throw new Say("Say from which commit, branch or tag, such as: md2api changes main");
    const file = find(o.file);
    const was = await at(file, a);
    if (!was) return console.log(`The file was not there at ${a}.`);
    const is = b ? await at(file, b) : await load(file);
    if (!is) throw new Say(`The file is not there at ${b}.`);
    const d = diff(was, is);
    console.log(words.changes(d));
    if (o.fail && d.risks.length) process.exitCode = 1;
    return;
  }
  if (command === "show") {
    const api = await load(find(o.file));
    return console.log(!a ? overview(api) : Object.hasOwn(api.models, a) ? model(api, a) : endpoint(api, opIn(api, b ? `${a} ${b}` : a)));
  }
  if (command === "code") {
    if (!a) throw new Say("Say which endpoint, such as: md2api code \"GET /parcels\"");
    return console.log(sampleCode(await load(find(o.file)), b ? `${a} ${b}` : a, o.in));
  }
  if (command === "mock") {
    const file = find(a ?? o.file);
    const [port, host] = [Number(o.port ?? 4010), o.host ?? "127.0.0.1"];
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Say(`“${o.port}” is not a port.`);
    // The file is read again when it changes, so that nobody has to start the server again.
    let kept: { api: Api; time: number } = { api: await load(file), time: statSync(file).mtimeMs };
    const get = async () => { const time = statSync(file).mtimeMs; if (time !== kept.time || kept.api.root["x-files"]) kept = { api: await load(file), time }; return kept.api; };
    const server = mock(get, port, host, (l) => console.log(l));
    server.on("error", (e: NodeJS.ErrnoException) => { console.error(e.code === "EADDRINUSE" ? `Port ${port} is in use. Take another one with --port.` : e.message); process.exit(1); });
    server.on("listening", () => { const at = server.address(); console.log(`${kept.api.title} answers from its examples at http://${host}:${typeof at === "object" && at ? at.port : port}\nAsk for another answer with the header “Prefer: code=404”. Stop it with Ctrl+C.\n`); });
    return;
  }
  throw new Say(`“${command}” is not known here.\n\n${HELP}`);
}
main().catch((e) => { console.error(e instanceof Say || (e as { code?: string }).code?.startsWith("ERR_PARSE_ARGS") ? e.message : e); process.exit(1); });
