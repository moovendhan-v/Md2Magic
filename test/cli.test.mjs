import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../packages/md2db/dist/index.js", import.meta.url));
const here = () => { const d = mkdtempSync(join(tmpdir(), "md2db-")); execFileSync("git", ["init", "-q"], { cwd: d }); return d; };
const env = { ...process.env, DATABASE_URL: "" };
const run = (cwd, ...args) => { const r = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8", env }); return { ...r, all: r.stdout + r.stderr }; };
const commit = (cwd, m) => { execFileSync("git", ["add", "-A"], { cwd }); execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.com", "commit", "-qm", m], { cwd }); };

test("sync writes a file, keeps the reasons, and says what changed", () => {
  const d = here();
  writeFileSync(join(d, "schema.sql"), "CREATE TABLE users (id bigint PRIMARY KEY, email varchar(200) NOT NULL);\nCREATE TABLE posts (id bigint PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id));");
  writeFileSync(join(d, "db.md"), "# My shop\n\nText that stays.\n");
  assert.equal(run(d, "sync", "db.md", "--from", "schema.sql").status, 0);
  let md = readFileSync(join(d, "db.md"), "utf8");
  assert.match(md, /Text that stays\.\n\n```dbml\n/);
  md = md.replace("Table users {", "Table users {\n  Note: 'People who can sign in.'");
  writeFileSync(join(d, "db.md"), md);
  commit(d, "First");
  assert.match(run(d, "sync", "db.md", "--from", "schema.sql").stdout, /up to date/);
  writeFileSync(join(d, "schema.sql"), "CREATE TABLE users (id bigint PRIMARY KEY, email varchar(100) NOT NULL, born date NOT NULL);\nCREATE TABLE posts (id bigint PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id));");
  const r = run(d, "sync", "--from", "schema.sql");
  assert.match(r.stdout, /born is new and must have a value/);
  md = readFileSync(join(d, "db.md"), "utf8");
  assert.match(md, /People who can sign in/);
  assert.match(md, /Text that stays/);
  assert.match(run(d, "changes", "HEAD").stdout, /varchar\(200\) becomes varchar\(100\)/);
  assert.equal(run(d, "check", "--min", "80").status, 1);
  assert.equal(run(d, "check", "--min", "50").status, 0);
});

test("mistakes are said in words, and the password is not", () => {
  const d = here();
  assert.match(run(d, "check").all, /There is no \.dbml file/);
  assert.match(run(d, "sync").all, /DATABASE_URL/);
  const r = run(d, "sync", "--url", "postgres://me:placeholder@127.0.0.1:1/x");
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.all, /placeholder|at .*\.js/);
  writeFileSync(join(d, "a.dbml"), "Table a {\n  id\n}");
  assert.match(run(d, "check").all, /a\.dbml:\d: /);
  assert.match(run(d, "changes", "--output=x").all, /Unknown option/);
  assert.match(run(d, "changes", "nope").all, /doesn't know/);
});

test("the MCP server answers", async (t) => {
  const d = here();
  writeFileSync(join(d, "shop.md"), readFileSync(new URL("../examples/shop.md", import.meta.url)));
  commit(d, "First");
  const p = spawn(process.execPath, [cli, "mcp"], { cwd: d, env });
  t.after(() => p.kill());
  const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
  let id = 0;
  const ask = async (method, params) => { p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params })}\n`); const m = JSON.parse((await lines.next()).value); assert.equal(m.id, id); return m.result ?? m; };
  const use = async (name, args) => { const r = await ask("tools/call", { name, arguments: args }); return { text: r.content[0].text, bad: !!r.isError }; };
  assert.equal((await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } })).protocolVersion, "2025-06-18");
  p.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  assert.equal((await ask("tools/list")).tools.length, 9);
  assert.match((await use("database_overview")).text, /orders: One purchase/);
  assert.match((await use("table", { name: "orders" })).text, /`email`.*never log or show it/);
  const path = async (from, to) => (await use("join_path", { from, to })).text;
  assert.match(await path("users", "products"), /reviews/);
  assert.equal((await path("users", "products")).split("\n").length, 3);
  assert.equal((await path("returns", "users")).split("\n").length, 4);
  assert.match((await use("private_data")).text, /users\.password_hash: secret/);
  assert.match((await use("events")).text, /order\.paid/);
  assert.match((await use("settings")).text, /DATABASE_URL\*\* \(required, secret/);
  assert.match((await use("search_database", { words: "receipt" })).text, /orders\.email/);
  assert.match((await use("unexplained_tables")).text, /product_tags/);
  assert.match((await use("database_changes")).text, /First/);
  assert.match((await use("database_changes", { from: "HEAD" })).text, /the same/);
  assert.deepEqual(await use("table", { name: "order" }).then((r) => [r.bad, /orders/.test(r.text)]), [true, true]);
  assert.equal((await use("table", {})).bad, true);
  assert.equal((await ask("nope")).error.code, -32601);
});

test("UTCP: the config keeps what is in it, and the tools answer over HTTP only here", async (t) => {
  const d = here();
  writeFileSync(join(d, "shop.md"), readFileSync(new URL("../examples/shop.md", import.meta.url)));
  writeFileSync(join(d, ".utcp_config.json"), '{"variables":{"A":"b"},"manual_call_templates":[{"name":"other"},{"name":"md2db"}]}');
  assert.equal(run(d, "utcp", "init", "shop.md").status, 0);
  const kept = JSON.parse(readFileSync(join(d, ".utcp_config.json"), "utf8"));
  assert.deepEqual([kept.variables.A, kept.manual_call_templates.map((x) => x.name)], ["b", ["other", "md2db"]]);
  writeFileSync(join(d, ".utcp_config.json"), "{");
  assert.match(run(d, "utcp", "init").all, /left as it is/);
  const p = spawn(process.execPath, [cli, "utcp", "serve", "--port", "0"], { cwd: d, env });
  t.after(() => p.kill());
  const origin = /http:\S+:\d+/.exec((await createInterface({ input: p.stdout })[Symbol.asyncIterator]().next()).value)[0];
  const manual = await (await fetch(`${origin}/utcp`)).json();
  const use = (name, body, headers = {}) => fetch(manual.tools.find((x) => x.name === name).tool_call_template.url, { method: "POST", body, headers });
  assert.match((await (await use("table", '{"name":"orders"}')).json()).result, /orders/);
  assert.equal((await use("table", "{}")).status, 422);
  assert.equal((await use("table", "{}", { origin: "https://evil.example" })).status, 403);
});
