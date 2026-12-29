import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { mkdirSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const CLI = new URL("../packages/md2video/dist/index.js", import.meta.url).pathname;
const skip = !existsSync(CLI) && "run `npm run package` first";
const run = (...a) => execFileSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
const dir = mkdtempSync(join(tmpdir(), "md2video-"));

test("check, find and new", { skip }, () => {
  const file = join(dir, "film.md");
  run("new", file);
  assert.match(run("check", file), /ready/);
  assert.match(run("find", "a loop that starts again"), /^cycle:/);
  assert.match(run("find", "how our AWS cloud is built"), /^diagram:/);
  const bad = join(dir, "bad.md");
  writeFileSync(bad, "# A\n@use lin\n");
  const r = spawnSync(process.execPath, [CLI, "check", bad], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /bad\.md:2: error: .*`line`/);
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
  assert.equal(await as(`localhost:${port}`, "/_film/text"), 403);
  assert.equal(await as(`localhost:${port}`, "/..%2f..%2fpackage.json"), 404);
  const page = await fetch(url);
  assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
  const headers = { "x-md2video": /md2video-token" content="([^"]+)"/.exec(await page.text())[1] };
  assert.equal(await (await fetch(`${url}_film/text`, { headers })).text(), "# One\n");
  assert.equal((await fetch(`${url}_film/text`, { method: "PUT", body: "# Two\n" })).status, 403);
  assert.equal((await fetch(`${url}_film/text`, { method: "PUT", body: "# Two\n", headers })).status, 204);
  assert.equal(readFileSync(file, "utf8"), "# Two\n");
  // Files of your own: only sounds, pictures and videos beside the film, and to read, only what the film names.
  const own = (name, more) => fetch(`${url}_film/own?name=${encodeURIComponent(name)}`, { headers, ...more });
  writeFileSync(join(dir, "secret.mp3"), "no");
  assert.equal((await own("secret.mp3")).status, 404);
  for (const bad of ["../x.mp3", ".env", ".x.mp3", "a/../../b.mp3", "/etc/a.mp3", "a/.b/c.png"]) for (const method of ["GET", "PUT"]) assert.equal((await own(bad, { method, ...(method === "PUT" && { body: "x" }) })).status, 400, bad);
  assert.equal((await own("song.mp3", { method: "PUT", body: "la" })).status, 204);
  assert.equal((await own("song.mp3", { method: "PUT", body: "la" })).status, 204);
  assert.equal((await own("song.mp3", { method: "PUT", body: "other" })).status, 409);
  assert.equal(readFileSync(join(dir, "song.mp3"), "utf8"), "la");
  writeFileSync(file, "---\nmusic: song.mp3\n---\n# Two\n");
  assert.equal(await (await own("song.mp3")).text(), "la");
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
  // A video is only taken by `make`.
  assert.equal((await fetch(`${url}_film/video`, { method: "PUT", body: "x", headers })).status, 404);
  const events = (await fetch(`${url}_film/events?token=${headers["x-md2video"]}`)).body.getReader();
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
    ...cases.map(([words]) => ({ name: "find_film_template", arguments: { words } })),
    { name: "find_film_template" },
    { name: "get_film_template", arguments: { id: "Engineering/rollback" } },
    { name: "get_film_template", arguments: { id: "unknown" } },
    { name: "find_film_template", arguments: { words: "zzzxxyy" } },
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
  const ask = [{ method: "initialize", params: {} }, { method: "tools/list" }, { method: "tools/call", params: { name: "film_guide" } }, { method: "tools/call", params: { name: "check_film", arguments: { file: "nothing.md" } } }, { method: "nope" }].map((m, id) => JSON.stringify({ jsonrpc: "2.0", id, ...m })).join("\n");
  const got = execFileSync(process.execPath, [CLI, "mcp"], { input: `${ask}\n`, encoding: "utf8" }).trim().split("\n").map((l) => JSON.parse(l)).sort((a, b) => a.id - b.id);
  assert.equal(got[0].result.serverInfo.name, "md2video");
  assert.deepEqual(got[1].result.tools.map((x) => x.name), ["film_guide", "find_animation", "find_film_template", "get_film_template", "check_film", "film_changes", "make_video"]);
  assert.match(got[2].result.content[0].text, /How to write a film/);
  assert.equal(got[3].result.isError, true);
  assert.equal(got[4].error.code, -32601);
});
test("a video from the terminal", { skip }, () => {
  const file = join(dir, "short.md");
  writeFileSync(file, "---\nvoice: none\nmusic: none\nformat: square\ncredit: false\n---\n# Short\n");
  const out = join(dir, "short.mp4");
  assert.equal(run("make", file, "--out", out).trim(), out);
  const video = readFileSync(out);
  assert.equal(video.toString("latin1", 4, 8), "ftyp");
  assert.ok(video.length > 10_000);
  // It has its text inside, so it is known when it is old.
  assert.equal(run("source", out), readFileSync(file, "utf8"));
  assert.match(run("changes", file, out), /Nothing/);
  assert.equal(run("make", file).trim(), out);
  assert.equal(readFileSync(out).compare(video), 0);
  writeFileSync(file, `${readFileSync(file, "utf8")}\n## More\n\nText\n`);
  assert.match(run("changes", file, out), /\+ “More” is new/);
  assert.match(run("check", file), /short\.mp4 is of an older version/);
  // The subtitles as a file, and none of them in the picture.
  writeFileSync(file, "---\nvoice: none\nmusic: none\nformat: square\ncredit: false\n---\n# Short\n\n@say Hello there.\n");
  assert.deepEqual(run("make", file, "--srt", "--no-subtitles").trim().split("\n"), [out, join(dir, "short.srt")]);
  assert.match(readFileSync(join(dir, "short.srt"), "utf8"), /^1\n00:00:00,750 --> 00:00:0\d,\d{3}\nHello there\.\n$/);
});
test("versions in Git", { skip }, () => {
  const repo = mkdtempSync(join(tmpdir(), "md2video-"));
  const git = (...a) => execFileSync("git", ["-c", "user.name=T", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...a], { cwd: repo });
  const file = join(repo, "film.md");
  git("init", "-q");
  writeFileSync(file, "# One\n");
  git("add", "film.md");
  git("commit", "-qm", "First");
  writeFileSync(file, "# One\n\n## Two\n\nText\n");
  assert.match(run("changes", file), /“Two” is new/);
  assert.notEqual(spawnSync(process.execPath, [CLI, "changes", file, "nothing"]).status, 0);
  assert.notEqual(spawnSync(process.execPath, [CLI, "changes", file, "--", "--output=x"]).status, 0);
  assert.ok(!existsSync(join(repo, "x")));
});
