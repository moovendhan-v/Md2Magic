import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { mkdirSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const CLI = new URL("../packages/md2magic-image/dist/index.js", import.meta.url).pathname;
const skip = !existsSync(CLI) && "run `npm run package` first";
const run = (...a) => execFileSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
const dir = mkdtempSync(join(tmpdir(), "md2image-"));

test("check, find and new", { skip }, () => {
  const file = join(dir, "post.md");
  run("new", file);
  assert.match(run("check", file), /ready/);
  assert.match(run("find", "before and after"), /^versus:/);
  assert.match(run("find", "how our AWS cloud is built"), /^diagram:/);
  const article = join(dir, "article.md");
  writeFileSync(article, "# Less is more\n\nWe removed half of our code.\n\n## What went first\n\n- The old login\n- A cache\n");
  run("from", article);
  assert.match(run("check", join(dir, "article-infographic.md")), /ready/);
  const bad = join(dir, "bad.md");
  writeFileSync(bad, "# A\n@use punh\n");
  const r = spawnSync(process.execPath, [CLI, "check", bad], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /bad\.md:2: error: .*`punch`/);
});
test("the page is only for this computer and for the page itself", { skip }, async (t) => {
  const file = join(dir, "open.md");
  writeFileSync(file, "# One\n");
  const child = spawn(process.execPath, [CLI, file, "--no-open", "--port", "0"], { stdio: ["ignore", "pipe", "inherit"] });
  t.after(() => child.kill());
  const url = await new Promise((done) => child.stdout.once("data", (d) => done(/http\S+/.exec(String(d))[0])));
  const { port } = new URL(url);
  const as = (host, path) => new Promise((done) => request({ port, host: "127.0.0.1", path, headers: { host } }, (r) => { r.resume(); done(r.statusCode); }).end());
  assert.equal(await as("evil.example", "/"), 403);
  assert.equal(await as(`localhost:${port}`, "/_doc/text"), 403);
  assert.equal(await as(`localhost:${port}`, "/..%2f..%2fpackage.json"), 404);
  const page = await fetch(url);
  assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
  const headers = { "x-md2image": /md2image-token" content="([^"]+)"/.exec(await page.text())[1] };
  assert.equal(await (await fetch(`${url}_doc/text`, { headers })).text(), "# One\n");
  assert.equal((await fetch(`${url}_doc/text`, { method: "PUT", body: "# Two\n" })).status, 403);
  assert.equal((await fetch(`${url}_doc/text`, { method: "PUT", body: "# Two\n", headers })).status, 204);
  assert.equal(readFileSync(file, "utf8"), "# Two\n");
  // Files of your own: only pictures beside the file, and to read, only what the file names.
  const own = (name, more) => fetch(`${url}_doc/own?name=${encodeURIComponent(name)}`, { headers, ...more });
  writeFileSync(join(dir, "secret.png"), "no");
  assert.equal((await own("secret.png")).status, 404);
  for (const bad of ["../x.png", ".env", ".x.png", "a/../../b.png", "/etc/a.png", "a/.b/c.png"]) for (const method of ["GET", "PUT"]) assert.equal((await own(bad, { method, ...(method === "PUT" && { body: "x" }) })).status, 400, bad);
  assert.equal((await own("song.png", { method: "PUT", body: "la" })).status, 204);
  assert.equal((await own("song.png", { method: "PUT", body: "la" })).status, 204);
  assert.equal((await own("song.png", { method: "PUT", body: "other" })).status, 409);
  assert.equal(readFileSync(join(dir, "song.png"), "utf8"), "la");
  writeFileSync(file, "# Two\n\n![](song.png)\n");
  assert.equal(await (await own("song.png")).text(), "la");
  // A Markdown file is only read, and only if this one names it. So is a picture that it has.
  mkdirSync(join(dir, "talks"), { recursive: true });
  writeFileSync(join(dir, "talks/deck.md"), "# Deck\n\n![](price.png)\n");
  writeFileSync(join(dir, "talks/price.png"), "p");
  writeFileSync(join(dir, "talks/other.png"), "o");
  assert.equal((await own("talks/deck.md")).status, 404);
  assert.equal((await own("talks/price.png")).status, 404);
  writeFileSync(file, "# Two\n\n![](talks/deck.md#1)\n");
  assert.match(await (await own("talks/deck.md")).text(), /^# Deck/);
  assert.equal(await (await own("talks/price.png")).text(), "p");
  assert.equal((await own("talks/other.png")).status, 404);
  assert.equal((await own("new.md", { method: "PUT", body: "x" })).status, 400);
  // An image is only taken by `make`.
  assert.equal((await fetch(`${url}_doc/image?name=a.png`, { method: "PUT", body: "x", headers })).status, 404);
  const events = (await fetch(`${url}_doc/events?token=${headers["x-md2image"]}`)).body.getReader();
  await events.read();
  setTimeout(() => writeFileSync(file, "# Three\n"), 100);
  assert.match(new TextDecoder().decode((await events.read()).value), /data/);
  await events.cancel();
});
test("MCP finds whole templates by problem and returns the original source", { skip }, () => {
  const cases = [
    ["intermittent Playwright failures in CI", "flaky-test"],
    ["slow Postgres query", "slow-query"],
    ["undo a bad release", "rollback"],
    ["rename API field", "api-migration"],
    ["memory keeps growing", "memory-leak"],
    ["architecture decision record", "design-decision"],
  ];
  const calls = [
    ...cases.map(([words]) => ({ name: "find_image_template", arguments: { words } })),
    { name: "find_image_template" },
    { name: "get_image_template", arguments: { id: "Engineering/rollback" } },
    { name: "get_image_template", arguments: { id: "unknown" } },
    { name: "find_image_template", arguments: { words: "zzzxxyy" } },
  ];
  const input = calls.map((params, id) => JSON.stringify({ jsonrpc: "2.0", method: "tools/call", id, params })).join("\n") + "\n";
  const results = execFileSync(process.execPath, [CLI, "mcp"], { input, encoding: "utf8" }).trim().split("\n")
    .map((line) => JSON.parse(line)).sort((a, b) => a.id - b.id).map((r) => r.result);
  const text = (i) => results.at(i).content[0].text;
  for (const [i, [words, slug]] of cases.entries()) assert.equal(JSON.parse(text(i))[0].id, `Engineering/${slug}`, words);
  const all = JSON.parse(text(-4));
  const catalog = JSON.parse(readFileSync(new URL("../examples/catalog.json", import.meta.url), "utf8"));
  assert.deepEqual(all.map((t) => t.id).sort(), Object.keys(catalog).sort());
  for (const t of all) assert.ok(t.title && t.description && t.genre && t.look.theme && t.look.accent, t.id);
  assert.equal(text(-3), readFileSync(new URL("../examples/Engineering/rollback.md", import.meta.url), "utf8"));
  assert.equal(results.at(-2).isError, true);
  assert.deepEqual(JSON.parse(text(-1)), []);
});

test("the MCP server", { skip }, () => {
  const ask = [{ method: "initialize", params: {} }, { method: "tools/list" }, { method: "tools/call", params: { name: "image_guide" } }, { method: "tools/call", params: { name: "check_images", arguments: { file: "nothing.md" } } }, { method: "nope" }].map((m, id) => JSON.stringify({ jsonrpc: "2.0", id, ...m })).join("\n");
  const got = execFileSync(process.execPath, [CLI, "mcp"], { input: `${ask}\n`, encoding: "utf8" }).trim().split("\n").map((l) => JSON.parse(l)).sort((a, b) => a.id - b.id);
  assert.equal(got[0].result.serverInfo.name, "md2image");
  assert.deepEqual(got[1].result.tools.map((x) => x.name), ["image_guide", "find_layout", "find_image_template", "get_image_template", "check_images", "make_images"]);
  assert.match(got[2].result.content[0].text, /How to write images/);
  assert.equal(got[3].result.isError, true);
  assert.equal(got[4].error.code, -32601);
});
test("images from the terminal", { skip }, () => {
  const file = join(dir, "short.md");
  const md = "---\nsizes: carousel, github\nbackground: gradient\n---\n# Short\n\n## Two\n\n- One\n- Two\n";
  writeFileSync(file, md);
  const out = join(dir, "out");
  const made = run("make", file, "--out", out).trim().split("\n").map((p) => p.slice(out.length + 1)).sort();
  assert.deepEqual(made, ["short-1-carousel.png", "short-1-github.png", "short-2-carousel.png", "short-2-github.png", "short-carousel.pdf"]);
  const png = readFileSync(join(out, "short-1-github.png"));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1280, 640]);
  assert.ok(png.length > 5_000 && png.length < 1_000_000);
  assert.equal(readFileSync(join(out, "short-carousel.pdf"), "latin1").match(/\/Type \/Page /g).length, 2);
  // It has its text inside.
  assert.equal(run("source", join(out, "short-2-carousel.png")), md);
});
