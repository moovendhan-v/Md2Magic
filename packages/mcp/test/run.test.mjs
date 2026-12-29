import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const cli = path.join(import.meta.dirname, "../dist/cli.js");
const dir = realpathSync.native(mkdtempSync(path.join(tmpdir(), "md2magic-run-test-")));
const isWindows = process.platform === "win32";
writeFileSync(path.join(dir, "setup.md"), "# Set up\n\n1. Say hello\n\n   ```sh\n   echo hello\n   ```\n");

let server, address, key;
const changes = [];
let waiting = [];
const heard = () => { for (const ok of waiting.splice(0)) ok(); };
const next = () => new Promise((ok) => waiting.push(ok));
const ask = (at, { headers = {}, ...rest } = {}) => fetch(address + at, { headers: { "x-md2magic-key": key, ...headers }, ...rest });
const post = (at, body) => ask(at, { method: "POST", body: JSON.stringify(body) });
/** Runs it and waits until it has ended. */
async function run(text, language = "") {
  const from = changes.length;
  assert.equal((await post("/api/run", { text, language })).status, 204);
  const end = () => changes.slice(from).find((c) => c.text === text && c.state === "ended");
  while (!end()) await next();
  return { code: end().code, output: changes.slice(from).filter((c) => c.text === text).map((c) => c.more ?? "").join("") };
}

before(async () => {
  server = spawn(process.execPath, [cli, "run", "setup.md", "--no-open"], { cwd: dir, stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, npm_config_prefix: "/nowhere" } });
  let said = "";
  for await (const d of server.stdout.iterator({ destroyOnReturn: false })) if (/#[a-f\d]{64}/.test(said += d)) break;
  server.stdout.resume();
  [, address, key] = /(http:\/\/127\.0\.0\.1:\d+)\/#([a-f\d]{64})/.exec(said);
  const { body } = await ask("/api/commands");
  void (async () => {
    let rest = "";
    for await (const d of body.pipeThrough(new TextDecoderStream())) {
      const lines = (rest + d).split("\n");
      rest = lines.pop();
      changes.push(...lines.map((l) => JSON.parse(l)));
      heard();
    }
  })().catch(() => {});
});
after(() => server.kill());

test("run: the page and its file", async () => {
  const page = await ask("/", { headers: { "x-md2magic-key": "" } });
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-security-policy"), /default-src 'none'; script-src 'self';/);
  const html = await page.text();
  for (const [, file] of html.matchAll(/(?:src|href)="\.(\/[^"]+)"/g)) assert.equal((await ask(file)).status, 200, file);
  const file = await (await ask("/api/file")).json();
  assert.equal(file.name, "setup.md");
  assert.match(file.text, /echo hello/);
  assert.equal(file.machine.split("-")[0], { win32: "windows", darwin: "mac", linux: "linux" }[process.platform]);
});

test("run: nobody else can ask for anything", async () => {
  for (const at of ["/api/file", "/api/commands"]) assert.equal((await ask(at, { headers: { "x-md2magic-key": "" } })).status, 403);
  assert.equal((await ask("/api/run", { method: "POST", body: "{}", headers: { "x-md2magic-key": "0".repeat(64) } })).status, 403);
  assert.equal((await ask("/api/run", { method: "POST", body: "{}", headers: { origin: "https://example.com" } })).status, 403);
  const named = await new Promise((ok) => http.get(`${address}/`, { headers: { host: "example.com" } }, (r) => { r.resume(); ok(r.statusCode); }));
  assert.equal(named, 403, "a name of another website that leads here");
  assert.equal((await ask("/%2e%2e/cli.js")).status, 404);
  assert.equal((await post("/api/run", { text: "select 1", language: "sql" })).status, 404);
  assert.equal(changes.filter((c) => c.text).length, 0);
});

test("run: how a command went", async () => {
  const good = await run("echo hello");
  assert.equal(good.code, 0);
  assert.equal(good.output.trim(), "hello");
  assert.notEqual((await run("this-program-is-not-there")).code, 0);
  assert.equal((await run(isWindows ? "node -e \"process.exit(3)\"" : "exit 3")).code, 3);
  if (!isWindows) assert.equal((await run("cd /not/there\necho next")).output.includes("next"), false, "it stops at the first line that fails");
});

test("run: the next command goes on in the folder and with the variables of the last", async () => {
  assert.equal((await run("mkdir app\ncd app")).code, 0);
  assert.ok(existsSync(path.join(dir, "app")));
  assert.equal((await run('node -p "process.cwd()"')).output.trim(), path.join(dir, "app"));
  await run(isWindows ? "$env:COLOUR_OF_TEST = 'blue'" : "export COLOUR_OF_TEST=blue");
  assert.equal((await run('node -p "process.env.COLOUR_OF_TEST"')).output.trim(), "blue");
  assert.equal((await run('node -p "typeof process.env.npm_config_prefix"')).output.trim(), "undefined", "what npx sets is not passed on");
  await run("exit 1");
  assert.equal((await run('node -p "process.cwd() + 1"')).output.trim(), `${path.join(dir, "app")}1`);
});

test("run: a program that goes on can be stopped, with all that it started", async () => {
  const text = 'node -e "console.log(process.pid); setInterval(() => {}, 1000)"';
  const from = changes.length;
  const ended = run(text);
  const pid = () => Number(/\d+/.exec(changes.slice(from).map((c) => c.more ?? "").join(""))?.[0]);
  while (!pid()) await next();
  const program = pid();
  assert.equal((await post("/api/stop", { text })).status, 204);
  assert.notEqual((await ended).code, 0);
  await new Promise((ok) => setTimeout(ok, 300));
  assert.throws(() => process.kill(program, 0), "it is gone");
});
