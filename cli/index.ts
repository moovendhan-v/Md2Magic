import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import { relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Api } from "../src/lib/api.ts";
import { diff } from "../src/lib/diff.ts";
import { newsOf } from "../src/lib/news.ts";
import { ONLY, type Only, plan } from "../src/lib/plan.ts";
import { kindOfText } from "../src/lib/source.ts";
import { endpoint, model, overview, unexplained } from "../src/lib/words.ts";
import { before, find, fromWeb, isAddress, load, meant, Say } from "./files.ts";
import { opIn, sampleCode, serve } from "./mcp.ts";
import { mock } from "./mock.ts";
import { addTo, http, template } from "./utcp.ts";
import * as words from "./words.ts";

const HELP = `md2api ${__VERSION__}: API docs from the file you have

  md2api check [file]          Is the file right, and what has no explanation yet?
      --min <percent>          Fail when fewer endpoints than this say what they are for
      --strict                 Fail when something in the file is not right
  md2api changes <from> [to]   What changed between two commits, and what it can break
      --fail                   Fail when it can break programs that use the API
  md2api plan [from] [to]      What to do in an app that uses the API: what to stop, to correct, and
                               what is new. A task for your AI. Without from: the version before
      --only <kind>            new, updated or gone
  md2api save <address> [file] Keeps the API of a server as a file here, to compare with later
  md2api mock [file]           A server on this computer that answers from the examples
      --port <number>          4010, if you say nothing
      --host <address>         127.0.0.1, if you say nothing
  md2api show [name]           The whole API, or one endpoint or model, as Markdown
  md2api code <endpoint>       Code that calls it
      --in <language>          curl, js, python, go, java, php, csharp, ruby or http
  md2api mcp [file]            The MCP server, for Claude and other AI tools
      --done <version>         The version that your app already uses: a file, a commit or an address
  md2api utcp init [file]      The same tools for UTCP: adds them to .utcp_config.json
  md2api utcp serve [file]     Over HTTP, with the manual at http://127.0.0.1:4011/utcp

      --file <file>            Which file, for all of them

  A version is a commit, a branch, a tag, a file, or an address such as https://…/openapi.json.
  Without a file, it takes the only OpenAPI or Swagger file of the repository.`;

const portOf = (text: string | undefined, first: number) => { const n = Number(text ?? first); if (!Number.isInteger(n) || n < 0 || n > 65535) throw new Say(`“${text}” is not a port.`); return n; };
function started(server: Server, port: number, words: (port: number) => string) {
  server.on("error", (e: NodeJS.ErrnoException) => { console.error(e.code === "EADDRINUSE" ? `Port ${port} is in use. Take another one with --port.` : e.message); process.exit(1); });
  server.on("listening", () => { const at = server.address(); console.log(words(typeof at === "object" && at ? at.port : port)); });
}
async function main() {
  const { values: o, positionals: [command, a, b] } = parseArgs({ allowPositionals: true, options: { min: { type: "string" }, strict: { type: "boolean" }, fail: { type: "boolean" }, port: { type: "string" }, host: { type: "string" }, in: { type: "string" }, file: { type: "string" }, only: { type: "string" }, done: { type: "string" }, help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" } } });
  if (o.version) return console.log(__VERSION__);
  if (o.help || !command) return console.log(HELP);
  if (command === "mcp") return serve({ is: a ?? o.file, done: o.done });
  if (command === "utcp") {
    const is = b ?? o.file;
    const args = [...(is ? [is] : []), ...(o.done ? ["--done", o.done] : [])];
    if (!a) return console.log(JSON.stringify({ manual_call_templates: [template(args)] }, null, 2));
    if (a === "init") return console.log(addTo(resolve(".utcp_config.json"), args));
    if (a !== "serve") throw new Say("Say md2api utcp, md2api utcp init, or md2api utcp serve.");
    const port = portOf(o.port, 4011);
    return started(http({ is, done: o.done }, port), port, (p) => `The manual for UTCP is at http://127.0.0.1:${p}/utcp\nStop it with Ctrl+C.`);
  }
  if (command === "save") {
    if (!a || !isAddress(a)) throw new Say("Say from which address, such as: md2api save https://api.example.com/openapi.json");
    const { text, api } = await fromWeb(a);
    if (api.root["x-files"]) throw new Say("This API is written in several files, so it can't be kept as one. Give its address to --done or plan instead.");
    const file = resolve(b ?? o.file ?? `openapi.${kindOfText(text) === "json" ? "json" : "yaml"}`);
    if (existsSync(file)) {
      await load(file).catch(() => { throw new Say(`${relative(process.cwd(), file)} is there already, and is not an API. Name another file.`); });
      if (readFileSync(file, "utf8") === text) return console.log(`${relative(process.cwd(), file)} is up to date.`);
    }
    writeFileSync(file, text);
    return console.log(`${relative(process.cwd(), file)} is written: ${api.title}${api.version ? ` ${api.version}` : ""}, with ${api.operations.length} endpoints. Commit it.`);
  }
  if (command === "plan") {
    if (o.only && !ONLY.includes(o.only as Only)) throw new Say(`“${o.only}” is not one of ${ONLY.join(", ")}.`);
    const outside = (x?: string) => !!x && (isAddress(x) || (/\.(ya?ml|json|md)$/i.test(x) && existsSync(x)));
    // Two addresses or files need nothing else.
    const file = outside(a) && outside(b) ? undefined : find(o.file);
    const from = a ?? o.done ?? await before(file!);
    if (!from) throw new Say("Git has only one version of this file, so there is nothing to compare with.");
    const was = await meant(from, file);
    if (!was) throw new Say(`The file was not there at ${from}.`);
    const is = b ? await meant(b, file) : await load(file!);
    if (!is) throw new Say(`The file is not there at ${b}.`);
    return console.log(plan(is, newsOf(was, is), { from, to: b ?? "now", only: o.only as Only | undefined, rest: "See each of them with: md2api show \"GET /path\"", most: Infinity }));
  }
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
    if (!a) throw new Say("Say from which version, such as: md2api changes main");
    const file = isAddress(a) && b && isAddress(b) ? undefined : find(o.file);
    const was = await meant(a, file);
    if (!was) return console.log(`The file was not there at ${a}.`);
    const is = b ? await meant(b, file) : await load(file!);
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
    const [port, host] = [portOf(o.port, 4010), o.host ?? "127.0.0.1"];
    // The file is read again when it changes, so that nobody has to start the server again.
    let kept: { api: Api; time: number } = { api: await load(file), time: statSync(file).mtimeMs };
    const get = async () => { const time = statSync(file).mtimeMs; if (time !== kept.time || kept.api.root["x-files"]) kept = { api: await load(file), time }; return kept.api; };
    const server = mock(get, port, host, (l) => console.log(l));
    return started(server, port, (p) => `${kept.api.title} answers from its examples at http://${host}:${p}\nAsk for another answer with the header “Prefer: code=404”. Stop it with Ctrl+C.\n`);
  }
  throw new Say(`“${command}” is not known here.\n\n${HELP}`);
}
main().catch((e) => { console.error(e instanceof Say || (e as { code?: string }).code?.startsWith("ERR_PARSE_ARGS") ? e.message : e); process.exit(1); });
