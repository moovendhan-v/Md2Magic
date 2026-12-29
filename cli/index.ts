import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { readDbml } from "../src/lib/dbml.ts";
import { diff, isSame } from "../src/lib/diff.ts";
import { coverage } from "../src/lib/explain.ts";
import { risks } from "../src/lib/risk.ts";
import { empty, type Schema } from "../src/lib/schema.ts";
import { fromMarkdown, kindOf } from "../src/lib/source.ts";
import { intoMarkdown, merge, toText } from "../src/lib/write.ts";
import { at, find, load, Say } from "./files.ts";
import { serve } from "./mcp.ts";
import { addTo, http, template } from "./utcp.ts";
import * as words from "./words.ts";

const HELP = `md2db ${__VERSION__}: know why every table is there

  md2db sync [file]            Write what the database looks like now into the file.
                               Reasons, groups and marks that people wrote stay.
      --url <address>          postgres://… or mysql://…  Without it: DATABASE_URL
      --from <file>            Take it from an .sql or .dbml file instead
      --only <schemas>         Only these schemas, such as public,core
      --without <tables>       Leave these tables out, such as migrations,jobs_*
  md2db check [file]           Is the file right, and what has no reason yet?
      --min <percent>          Fail when fewer tables than this say why they are there
  md2db changes <from> [to]    What changed between two commits, and what it can break
      --file <file>
  md2db table <name>           All about one table
      --file <file>
  md2db mcp [file]             The MCP server, for Claude and other AI tools
  md2db utcp init [file]       The same tools for UTCP: adds them to .utcp_config.json
  md2db utcp serve [file]      Over HTTP, with the manual at http://127.0.0.1:4012/utcp
      --port <port>

  Without a file, it takes the only .dbml file of the repository, or else the only
  Markdown file with a dbml block.`;

async function structure(o: { url?: string; from?: string }): Promise<Schema> {
  if (o.from) { if (!existsSync(o.from)) throw new Say(`There is no file ${o.from}.`); return load(resolve(o.from)); }
  const url = o.url ?? process.env.DATABASE_URL;
  if (!url) throw new Say("Set DATABASE_URL, or say --url postgres://… or --from schema.sql.");
  try {
    if (/^postgres(ql)?:/.test(url)) return await (await import("./postgres.ts")).readPostgres(url);
    if (/^(mysql|mariadb):/.test(url)) return await (await import("./mysql.ts")).readMysql(url);
  } catch (e) {
    // The address has a password in it, and must not get into a log.
    const text = (e instanceof AggregateError ? e.errors.map((x: Error) => x.message).join(", ") : (e as Error).message) || String((e as { code?: string }).code);
    throw new Say(`The database can't be read: ${text.replaceAll(url, "(its address)")}`);
  }
  throw new Say("Only the addresses of Postgres, MySQL and MariaDB are known here. For any other database, export its structure and use --from schema.sql.");
}
function pick(s: Schema, only?: string, without?: string): Schema {
  const names = (l?: string) => l?.split(",").map((x) => new RegExp(`^${x.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`));
  const [yes, no] = [names(only), names(without)];
  const tables = s.tables.filter((t) => (!yes || yes.some((r) => r.test(t.schema))) && !no?.some((r) => r.test(t.id) || r.test(t.name)));
  const ids = new Set(tables.map((t) => t.id));
  const used = new Set(tables.flatMap((t) => t.columns.map((c) => c.enum)));
  return { ...s, tables, refs: s.refs.filter((r) => ids.has(r.from.table) && ids.has(r.to.table)), enums: s.enums.filter((e) => used.has(e.id) || !yes) };
}

async function main() {
  const { values: o, positionals: [command, a, b] } = parseArgs({ allowPositionals: true, options: { url: { type: "string" }, from: { type: "string" }, only: { type: "string" }, without: { type: "string" }, min: { type: "string" }, file: { type: "string" }, port: { type: "string" }, help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" } } });
  if (o.version) return console.log(__VERSION__);
  if (o.help || !command) return console.log(HELP);
  if (command === "mcp") return serve(a ?? o.file);
  if (command === "utcp") {
    const named = b ?? o.file;
    const args = named ? [named] : [];
    if (!a) return console.log(JSON.stringify({ manual_call_templates: [template(args)] }, null, 2));
    if (a === "init") return console.log(addTo(resolve(".utcp_config.json"), args));
    if (a !== "serve") throw new Say("Say md2db utcp, md2db utcp init, or md2db utcp serve.");
    const port = Number(o.port ?? 4012);
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Say(`“${o.port}” is not a port.`);
    const server = http(named, port);
    server.on("error", (e: NodeJS.ErrnoException) => { console.error(e.code === "EADDRINUSE" ? `Port ${port} is in use. Take another one with --port.` : e.message); process.exit(1); });
    server.on("listening", () => { const at = server.address(); console.log(`The manual for UTCP is at http://127.0.0.1:${typeof at === "object" && at ? at.port : port}/utcp\nStop it with Ctrl+C.`); });
    return;
  }
  if (command === "sync") {
    let file: string;
    try { file = a ? resolve(a) : find(o.file); } catch (e) { if (a || o.file || !/There is no \.dbml/.test((e as Error).message)) throw e; file = resolve("docs/database.dbml"); }
    if (kindOf(file) === "sql") throw new Say("It writes DBML. Give it a .dbml or .md file.");
    const text = existsSync(file) ? readFileSync(file, "utf8") : "";
    const was = text.trim() && !(kindOf(file) === "md" && !/^ {0,3}(`{3,}|~{3,})[ \t]*dbml\b/im.test(text)) ? await load(file) : undefined;
    // In Markdown, the text around the block is not part of it.
    const inside = was && kindOf(file) === "md" ? readDbml(fromMarkdown(text).dbml).schema : was;
    const db = pick(await structure(o), o.only, o.without);
    if (!db.tables.length) throw new Say("There is no table in it. The file stays as it is.");
    const is = merge(inside, db);
    const d = diff(inside ?? empty(), is);
    const name = relative(process.cwd(), file);
    if (inside && isSame(d)) return console.log(`${name} is up to date.`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, kindOf(file) === "md" ? intoMarkdown(text, toText(is)) : toText(is));
    console.log(inside ? `${name} is written.\n\n${words.changes(d, risks(inside, is))}` : `${name} is written, with ${is.tables.length} tables.`);
    const c = coverage(is);
    if (c.missing.length) console.log(`\n${c.missing.length} of ${c.tables} tables have no reason yet. See them with: npx @cybertechmind/md2magic-db check`);
    return;
  }
  if (command === "check") {
    const file = find(a ?? o.file);
    const s = await load(file);
    const c = coverage(s);
    const percent = Math.floor((c.explained / (c.tables || 1)) * 100);
    console.log(`${relative(process.cwd(), file)}: ${c.tables} tables, ${c.explained} say why they are there (${percent}%).`);
    if (c.missing.length) console.log(`\nNo reason yet:\n${c.missing.map((t) => `  ${t.id}`).join("\n")}`);
    const real = s.settings?.filter((x) => x.hasValue) ?? [];
    if (real.length) { console.error(`\nThese secrets seem to have a real value in the file: ${real.map((x) => `${x.name} (line ${x.line})`).join(", ")}. Take it out, and change the secret.`); process.exitCode = 1; }
    if (o.min && percent < Number(o.min)) { console.error(`\nAt least ${o.min}% is wanted.`); process.exitCode = 1; }
    return;
  }
  if (command === "changes") {
    if (!a) throw new Say("Say from which commit, branch or tag, such as: md2db changes main");
    const file = find(o.file);
    const was = (await at(file, a)) ?? empty();
    const is = b ? ((await at(file, b)) ?? empty()) : await load(file);
    return console.log(words.changes(diff(was, is), risks(was, is)));
  }
  if (command === "table") {
    const s = await load(find(o.file));
    const t = s.tables.find((x) => x.id === a || x.name === a);
    if (!t) throw new Say(`There is no table “${a ?? ""}”.`);
    return console.log(words.table(s, t));
  }
  throw new Say(`“${command}” is not known here.\n\n${HELP}`);
}
main().catch((e) => { console.error(e instanceof Say || (e as { code?: string }).code?.startsWith("ERR_PARSE_ARGS") ? e.message : e); process.exit(1); });
