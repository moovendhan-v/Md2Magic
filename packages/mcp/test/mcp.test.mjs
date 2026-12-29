import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

const cli = path.join(import.meta.dirname, "../dist/cli.js");
const dir = mkdtempSync(path.join(tmpdir(), "md2magic-mcp-"));
// Stands in for npx: a server that answers with what it was asked, asks which folder is open, and can end.
writeFileSync(path.join(dir, "npx"), `#!${process.execPath}
const say = (m) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\\n");
let call;
require("node:readline").createInterface({ input: process.stdin }).on("line", (l) => {
  const m = JSON.parse(l);
  if (m.method === "initialize") return say({ id: m.id, result: { capabilities: {}, asked: m.params.capabilities } });
  if (m.id === undefined) return;
  if (m.id === "folder") return say({ id: call.id, result: { content: [{ type: "text", text: JSON.stringify({ run: process.argv.slice(2), ...call.params, folder: m.result, pid: process.pid }) }] } });
  if (m.params.name === "get_example") process.exit(1);
  call = m;
  say({ id: "folder", method: "roots/list" });
});
`);
chmodSync(path.join(dir, "npx"), 0o755);

function start() {
  const p = spawn(process.execPath, [cli], { cwd: dir, env: { ...process.env, PATH: `${dir}:${process.env.PATH}` }, stdio: ["pipe", "pipe", "inherit"] });
  const open = new Map();
  let rest = "", id = 0;
  p.stdout.setEncoding("utf8").on("data", (d) => {
    rest += d;
    for (let i; (i = rest.indexOf("\n")) >= 0; rest = rest.slice(i + 1)) {
      const m = JSON.parse(rest.slice(0, i));
      if (m.method === "roots/list") p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: m.id, result: { roots: [{ uri: "file:///shop" }] } })}\n`);
      else open.get(m.id)?.(m);
    }
  });
  const ask = (method, params) => new Promise((ok) => { open.set(++id, ok); p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`); });
  const use = async (name, args) => (await ask("tools/call", { name, arguments: args })).result;
  return { p, ask, use, open };
}

test("two tools reach all the others", { timeout: 20_000 }, async () => {
  const { p, ask, use, open } = start();
  const hello = (await ask("initialize", { protocolVersion: "2025-06-18", capabilities: { roots: {} } })).result;
  assert.equal(hello.protocolVersion, "2025-06-18");
  const listed = (await ask("tools/list")).result.tools;
  assert.deepEqual(listed.map((t) => t.name), ["find_tool", "use_tool"]);
  assert.ok(JSON.stringify(listed).length < 2000, "it stays small");
  const found = JSON.parse((await use("find_tool", { query: "create a slide deck" })).content[0].text);
  assert.equal(found[0].name, "slides.create_deck");
  assert.ok(found[0].inputs.properties.markdown);
  assert.match((await use("find_tool", { query: "change a diagram" })).content[0].text, /arch\.patch_diagram/);
  assert.match((await use("find_tool", { query: "what is new in the api, what to integrate" })).content[0].text, /api\.integration_plan/);
  assert.match((await use("find_tool", { query: "join two database tables" })).content[0].text, /db\.join_path/);
  assert.match((await use("find_tool", { query: "make an animated video from markdown" })).content[0].text, /video\.make_video/);
  assert.match((await use("find_tool", { query: "turn a blog post into an infographic" })).content[0].text, /image\.make_images/);
  assert.match((await use("find_tool", {})).content[0].text, /md2magic\.make_page[\s\S]*docs\.get_syntax[\s\S]*slides\.read_deck/);

  const first = JSON.parse((await use("use_tool", { name: "slides.create_deck", arguments: { markdown: "# A" } })).content[0].text);
  assert.match(first.run.join(" "), /^-y @cybertechmind\/md2magic-slides@\d+\.\d+\.\d+$/);
  assert.deepEqual([first.name, first.arguments, first.folder.roots[0].uri], ["create_deck", { markdown: "# A" }, "file:///shop"]);
  assert.equal(JSON.parse((await use("use_tool", { name: "slides.read_deck" })).content[0].text).pid, first.pid, "it stays started");
  assert.deepEqual(JSON.parse((await use("use_tool", { name: "api.integration_plan" })).content[0].text).run, ["-y", "@cybertechmind/md2magic-api", "mcp"]);
  // One that ends says so, and the next time it is started again.
  const ended = await use("use_tool", { name: "slides.get_example" });
  assert.equal(ended.isError, true);
  assert.match(ended.content[0].text, /ended/);
  assert.notEqual(JSON.parse((await use("use_tool", { name: "slides.read_deck" })).content[0].text).pid, first.pid);

  assert.equal((await use("use_tool", { name: "docs.nothing" })).isError, true);
  assert.equal((await use("use_tool", { name: "slides.read_deck", arguments: [1] })).isError, true);
  assert.equal((await ask("tools/call", { name: "other" })).error.code, -32602);
  const wrong = new Promise((ok) => open.set(null, ok));
  p.stdin.write("no\n");
  assert.equal((await wrong).error.code, -32700);
  p.stdin.end();
  assert.equal(await new Promise((ok) => p.on("exit", ok)), 0);
});

test("the UTCP config keeps what is in the file", () => {
  const file = path.join(dir, ".utcp_config.json");
  writeFileSync(file, JSON.stringify({ variables: { A: "1" }, manual_call_templates: [{ name: "mine" }, { name: "md2magic" }] }));
  execFileSync(process.execPath, [cli, "utcp", "init"], { cwd: dir });
  const now = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual([now.variables.A, now.manual_call_templates.map((t) => t.name)], ["1", ["mine", "md2magic", "md2magic_slides", "md2magic_arch", "md2magic_db", "md2magic_api", "md2magic_video", "md2magic_image"]]);
  writeFileSync(file, "{");
  assert.throws(() => execFileSync(process.execPath, [cli, "utcp", "init"], { cwd: dir, stdio: "pipe" }), /is not JSON/);
  assert.equal(readFileSync(file, "utf8"), "{");
});
