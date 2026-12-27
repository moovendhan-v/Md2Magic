import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../packages/md2api/dist/index.js", import.meta.url));
const example = fileURLToPath(new URL("../examples/parcels.yaml", import.meta.url));
const here = () => { const d = mkdtempSync(join(tmpdir(), "md2api-")); execFileSync("git", ["init", "-q"], { cwd: d }); return d; };
const run = (cwd, ...args) => { const r = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" }); return { ...r, all: r.stdout + r.stderr }; };
const commit = (cwd, m) => { execFileSync("git", ["add", "-A"], { cwd }); execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.com", "commit", "-qm", m], { cwd }); };

test("check, changes, show and code", () => {
  const d = here();
  assert.match(run(d, "check").all, /There is no OpenAPI/);
  mkdirSync(join(d, "models"));
  writeFileSync(join(d, "models/pet.json"), '{"type":"object","required":["name"],"properties":{"name":{"type":"string"}}}');
  writeFileSync(join(d, "package.json"), "{}");
  writeFileSync(join(d, "openapi.yaml"), "openapi: 3.0.3\ninfo: { title: Pets, version: '1' }\npaths:\n  /pets:\n    get:\n      responses: { '200': { description: ok, content: { application/json: { schema: { $ref: models/pet.json } } } } }\n");
  commit(d, "First");
  assert.equal(run(d, "check", "--min", "50").status, 1);
  assert.equal(run(d, "check", "--strict").status, 0);
  assert.match(run(d, "show", "GET", "/pets").stdout, /`name` text \(required\)/);
  assert.match(run(d, "code", "GET /pets", "--in", "Python").stdout, /requests\.get/);
  assert.match(run(d, "changes", "HEAD").stdout, /The API is the same/);
  // Also when only another file of it changed.
  writeFileSync(join(d, "models/pet.json"), '{"type":"object","properties":{"nick":{"type":"string"}}}');
  const r = run(d, "changes", "HEAD", "--fail");
  assert.match(r.stdout, /name is gone from the answer/);
  assert.equal(r.status, 1);
  writeFileSync(join(d, "openapi.yaml"), "openapi: 3.0.3\ninfo: { title: Pets\npaths: {}\n");
  assert.match(run(d, "check").all, /openapi\.yaml:\d+: /);
  assert.match(run(d, "changes", "nope").all, /doesn't know/);
  writeFileSync(join(d, "openapi.yaml"), "openapi: 3.0.3\ninfo: {}\npaths: { /a: { $ref: ../../../../../../etc/hostname } }\n");
  assert.match(run(d, "check").all, /outside of the project|no such file/);
});

test("the MCP server", async (t) => {
  const d = here();
  cpSync(example, join(d, "openapi.yaml"));
  commit(d, "First");
  const p = spawn(process.execPath, [cli, "mcp"], { cwd: d });
  t.after(() => p.kill());
  const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
  let id = 0;
  const ask = async (method, params) => { p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params })}\n`); const m = JSON.parse((await lines.next()).value); assert.equal(m.id, id); return m.result; };
  const use = async (name, args) => { const r = await ask("tools/call", { name, arguments: args }); return { text: r.content[0].text, bad: !!r.isError }; };
  assert.equal((await ask("initialize", { protocolVersion: "2025-06-18" })).protocolVersion, "2025-06-18");
  assert.equal((await ask("tools/list")).tools.length, 9);
  assert.match((await use("integration_plan")).text, /only one version/);
  assert.match((await use("integration_plan", { from: "https://example.com/a.json" })).text, /Name a commit/);
  assert.match((await use("api_overview")).text, /POST \/parcels/);
  assert.match((await use("endpoint", { name: "sendParcel" })).text, /weight_g/);
  assert.match((await use("endpoint", { name: "POST /parcel" })).text, /Similar ones/);
  assert.match((await use("model", { name: "money" })).text, /decimals lose money/);
  assert.match((await use("search_api", { words: "locker" })).text, /GET \/lockers/);
  assert.match((await use("request_example", { name: "sendParcel", language: "go" })).text, /http\.NewRequest/);
  assert.match((await use("check_json", { name: "sendParcel", json: '{"weight_g":1}' })).text, /to is missing/);
  assert.equal((await use("check_json", { name: "askPrice", status: "200", json: '{"price":{"cents":1,"currency":"EUR"},"days":2}' })).text, "It fits.");
  assert.match((await use("api_changes", {})).text, /First/);
  assert.match((await use("unexplained_endpoints", {})).text, /GET \/countries/);
  assert.equal((await use("endpoint", {})).bad, true);
});

test("the mock server answers from the examples", async (t) => {
  const d = here();
  cpSync(example, join(d, "openapi.yaml"));
  const p = spawn(process.execPath, [cli, "mock", "--port", "0"], { cwd: d });
  t.after(() => p.kill());
  const base = await new Promise((ok) => { let s = ""; p.stdout.on("data", (x) => { s += x; const m = /at (http:\S+)/.exec(s); if (m) ok(m[1]); }); });
  const get = async (path, o = {}) => { const r = await fetch(base + path, o); const text = await r.text(); let json; try { json = JSON.parse(text); } catch { /* It is text. */ } return { r, text, json }; };
  const one = await get("/v1/parcels/P-000007");
  assert.deepEqual([one.r.status, one.json.id, one.r.headers.get("access-control-allow-origin")], [200, "P-000007", "*"]);
  assert.equal((await get("/parcels")).json.data[0].status, "on_the_way");
  assert.equal((await get("/parcels/P-000007", { headers: { Prefer: "code=404" } })).json.title, "There is no such parcel");
  assert.deepEqual((await get("/parcels/wrong")).json.errors, ["parcel_id is “wrong”, which does not fit ^P-[0-9]{6}$"]);
  const post = (body, h = {}) => get("/parcels", { method: "POST", headers: { "Content-Type": "application/json", ...h }, body: JSON.stringify(body) });
  assert.deepEqual((await post({ weight_g: 1 })).json.errors, ["Idempotency-Key is missing (header)", "to is missing"]);
  const sent = await post({ weight_g: 1, to: { kind: "door", name: "A", street: "S", postcode: "1", city: "L", country: "FR" } }, { "Idempotency-Key": "3f2b8c1e-7a4d-4e9b-9c55-0d6f1a2b3c4d" });
  assert.equal(sent.r.status, 201);
  assert.equal((await get("/parcels/P-000007", { method: "DELETE" })).r.status, 204);
  assert.match((await get("/parcels/P-000007/events")).text, /^id: 41\nevent: moved/);
  assert.equal((await get("/lockers?near=45.7,4.8")).r.status, 200);
  assert.equal((await get("/nope")).r.status, 404);
  assert.equal((await get("/lockers", { method: "POST" })).r.status, 405);
  assert.equal((await get("/parcels", { method: "OPTIONS", headers: { "Access-Control-Request-Method": "POST" } })).r.status, 204);
  // It is read again when somebody writes it.
  writeFileSync(join(d, "openapi.yaml"), readFileSync(example, "utf8").replace("  /lockers:\n", "  /boxes:\n"));
  assert.equal((await get("/boxes?near=45.7,4.8")).r.status, 200);
});

/** An API with two versions: one endpoint is gone, one needs more, and one is new. */
const versions = () => {
  const d = here();
  const spec = (paths) => JSON.stringify({ openapi: "3.1.0", info: { title: "Pets", version: "1" }, paths });
  const get = (...parameters) => ({ get: { parameters, responses: { 200: { description: "ok" } } } });
  const q = (name) => ({ name, in: "query", required: true, schema: { type: "string" } });
  writeFileSync(join(d, "old.json"), spec({ "/pets": get(), "/cats": get(), "/same": get() }));
  writeFileSync(join(d, "openapi.json"), spec({ "/pets": get(), "/cats": get(), "/same": get() }));
  commit(d, "First");
  writeFileSync(join(d, "openapi.json"), spec({ "/pets": get(q("owner")), "/dogs": get(), "/same": get() }));
  commit(d, "Second");
  // It changes nothing in the API, so the plan looks further back.
  writeFileSync(join(d, "openapi.json"), `${readFileSync(join(d, "openapi.json"), "utf8")}\n`);
  commit(d, "A new line");
  return d;
};
test("a plan says what to stop, to correct and to add", () => {
  const d = versions();
  const all = run(d, "plan", "--file", "openapi.json").stdout;
  assert.match(all, /1 new, 1 updated, 1 gone/);
  assert.match(all, /Stop calling `GET \/cats`[^]*Correct `GET \/pets`[^]*New: `GET \/dogs`/);
  assert.match(all, /`owner` text \(required\)/);
  assert.doesNotMatch(all, /\/same/);
  assert.equal(run(d, "plan", "old.json", "openapi.json").stdout.replace("From old.json to openapi.json", ""), all.replace(/From \w+ to now/, ""));
  const fresh = run(d, "plan", "HEAD~2", "--only", "new", "--file", "openapi.json").stdout;
  assert.match(fresh, /GET \/dogs/);
  assert.doesNotMatch(fresh, /GET \/pets/);
  assert.match(run(d, "plan", "HEAD~1", "--file", "openapi.json").stdout, /Nothing to do/);
  assert.match(run(d, "plan", "--only", "old").all, /not one of new, updated, gone/);
});
test("UTCP: the config keeps what is in it, and the tools answer over HTTP only here", async (t) => {
  const d = versions();
  writeFileSync(join(d, ".utcp_config.json"), '{"variables":{"A":"b"},"manual_call_templates":[{"name":"other"},{"name":"md2api"}]}');
  assert.equal(run(d, "utcp", "init", "openapi.json", "--done", "old.json").status, 0);
  const kept = JSON.parse(readFileSync(join(d, ".utcp_config.json"), "utf8"));
  assert.deepEqual([kept.variables.A, kept.manual_call_templates.map((x) => x.name)], ["b", ["other", "md2api"]]);
  assert.deepEqual(kept.manual_call_templates[1].config.mcpServers.local.args.slice(2), ["mcp", "openapi.json", "--done", "old.json"]);
  writeFileSync(join(d, ".utcp_config.json"), "{");
  assert.match(run(d, "utcp", "init").all, /left as it is/);
  assert.equal(readFileSync(join(d, ".utcp_config.json"), "utf8"), "{");

  const p = spawn(process.execPath, [cli, "utcp", "serve", "openapi.json", "--done", "old.json", "--port", "0"], { cwd: d });
  t.after(() => p.kill());
  const origin = /http:\S+:\d+/.exec((await createInterface({ input: p.stdout })[Symbol.asyncIterator]().next()).value)[0];
  const manual = await (await fetch(`${origin}/utcp`)).json();
  assert.equal(manual.tools.length, 9);
  const tool = manual.tools.find((x) => x.name === "integration_plan");
  const use = (body, headers = {}) => fetch(tool.tool_call_template.url, { method: "POST", body, headers });
  assert.match((await (await use('{"only":"new"}')).json()).result, /From old\.json[^]*GET \/dogs/);
  assert.equal((await use('{"only":"all"}')).status, 422);
  assert.equal((await use("[")).status, 400);
  assert.equal((await use("{}", { origin: "https://evil.example" })).status, 403);
  assert.equal((await fetch(`${origin}/tools/nope`, { method: "POST" })).status, 404);
});
