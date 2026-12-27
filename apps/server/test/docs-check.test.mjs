import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { comment, covered, coversIn, coversOf, MARK, namedIn, stale, tickedIn } from "../../../check/lib.mjs";

const SHA = "a".repeat(40);
const PAGE = `# Shop

## How it works
<!-- covers: src/api, deploy/*.yml, !src/api/test -->
The API answers.

## The worker
It is in \`src/worker.ts\`, set up by [this file](../config/queue.json). \`package.json\` lists it.

\`\`\`md
<!-- covers: src/example -->
\`src/example.ts\`
\`\`\`
`;
const changed = (filename, more) => ({ filename, sha: `sha-${filename}`, status: "modified", ...more });
const tree = (...paths) => new Set(["docs/shop.md", ...paths]);
const check = (files, more = {}) => stale({ docs: [{ file: "docs/shop.md", text: PAGE, ...more.doc }], files, tree: tree(...files.filter((f) => f.status !== "removed").map((f) => f.filename)), ...more });
const titles = (found) => found.map((f) => f.title);

test("a topic says what it covers, and so can a file", () => {
  assert.deepEqual(coversIn("<!-- covers: ./src/api, `deploy/*.yml`\n/lib/x.ts -->"), ["src/api", "deploy/*.yml", "lib/x.ts"]);
  assert.deepEqual(coversIn("```md\n<!-- covers: src -->\n```\ntext"), [], "an example is no rule");
  for (const front of ["covers: src/api, lib", "covers: [src/api, lib]", 'covers:\n  - "src/api"\n  - lib\nother: x']) assert.deepEqual(coversOf(`---\ntitle: x\n${front}\n---\n# X\n`), ["src/api", "lib"], front);
  assert.deepEqual(coversOf("# X\ncovers: src"), []);
  assert.ok(covered("src/api/a/b.ts", ["src/api"]) && covered("src/api/b.ts", ["src/api/"]) && covered("a.yml", ["*.yml"]));
  assert.ok(!covered("src/apiary.ts", ["src/api"]) && !covered("src/api/test/a.ts", ["src/api", "!src/api/test"]));
});
test("files that a text names are found, from where the page is", () => {
  const found = namedIn("`src/a.ts:12` and `npm run x`, [b](../lib/b%20c.ts#L3), [out](https://x.y/z.ts), [d](/e.ts)", "docs/x.md");
  assert.deepEqual([...found], ["src/a.ts", "lib/b c.ts", "e.ts"]);
});
test("topics about changed code are found, and no others", () => {
  assert.deepEqual(titles(check([changed("src/api/a.ts")])), ["How it works"]);
  assert.deepEqual(titles(check([changed("src/worker.ts"), changed("deploy/x.yml")])), ["How it works", "The worker"]);
  assert.deepEqual(titles(check([changed("config/queue.json")])), ["The worker"]);
  assert.deepEqual(check([changed("package.json"), changed("src/api/test/a.ts"), changed("src/example.ts"), changed("README.md"), changed("src/other.ts")]), []);
  assert.deepEqual(check([changed("src/worker.ts")], { mentions: false }), []);
});
test("a topic that was updated is left out, and the others of its page are not", () => {
  const files = [changed("src/api/a.ts"), changed("src/worker.ts"), changed("docs/shop.md")];
  assert.deepEqual(titles(check(files, { doc: { before: PAGE.replace("The API answers.", "It was so.") } })), ["The worker"]);
  assert.deepEqual(check(files, { doc: { before: "" } }), [], "a new page");
});
test("a name that leads nowhere is always told", () => {
  const [lost, ...more] = check([{ filename: "src/worker.ts", status: "removed", sha: "1" }], { mentions: false, doc: { before: PAGE.replace("It is in", "Was in") } });
  assert.deepEqual([lost.title, lost.lost, more.length], ["The worker", [{ was: "src/worker.ts", to: null }], 0]);
  const [moved] = check([{ filename: "src/jobs.ts", previous_filename: "src/worker.ts", status: "renamed", sha: "1" }]);
  assert.deepEqual(moved.lost, [{ was: "src/worker.ts", to: "src/jobs.ts" }]);
});
test("the whole file can cover something", () => {
  const text = "---\ncovers: src\n---\n# All\n\n## One\nText\n";
  const files = [changed("src/a.ts")];
  const [all] = stale({ docs: [{ file: "a.md", text }], files, tree: tree("src/a.ts") });
  assert.deepEqual([all.topic, all.title], [null, "All"]);
  assert.deepEqual(stale({ docs: [{ file: "a.md", text, before: `${text}\nold` }], files, tree: tree("src/a.ts") }), []);
});
test("a tick stays until the code changes again", () => {
  const about = { repo: "ada/shop", ref: SHA, open: true };
  const found = check([changed("src/api/a.ts"), changed("src/worker.ts")]);
  const first = comment({ found, ticked: new Set(), ...about });
  assert.ok(first.startsWith(MARK));
  assert.match(first, /2 topics describe/);
  assert.match(first, /view\?repo=ada\/shop&file=docs\/shop\.md&ref=a{40}#how-it-works\)/);
  const ticked = tickedIn(first.replace("- [ ]", "- [x]"));
  assert.equal(ticked.size, 1);
  assert.match(comment({ found, ticked, ...about }), /One topic describes[\s\S]*- \[ \] [\s\S]*- \[x\] /);
  const again = check([changed("src/api/a.ts", { sha: "new" }), changed("src/worker.ts")]);
  assert.match(comment({ found: again, ticked, ...about }), /2 topics describe/);
  assert.match(comment({ found, ticked: new Set(found.map((f) => f.key)), ...about }), /were looked at/);
  assert.equal(comment({ found: [], ticked, ...about }), null);
  assert.match(comment({ found, ticked: new Set(), ...about, open: false }), /\/file\?repo=/);
});
test("what others wrote stays text in the comment", () => {
  const text = "# X\n\n## <img src=x> @ada [a](https://evil.example) <!-- 0123456789ab -->\n<!-- covers: src -->\nx\n";
  const evil = "src/`](https:x)@bo <!--\n````.ts";
  const out = comment({ found: stale({ docs: [{ file: "a.md", text }], files: [changed(evil)], tree: tree(evil) }), ticked: new Set(), repo: "a/b", ref: SHA, open: true });
  // Between backticks nothing counts, and a name can't end them.
  const row = out.split("\n").find((l) => l.startsWith("- [ ]")).replace(/`[^`]*`/g, "");
  assert.ok(!/<img|@ada|\]\(https:\/\/evil/.test(row), row);
  assert.equal(row.match(/<!--/g).length, 1, row);
  assert.equal(out.match(/^````/gm).length, 2, "the block for the AI ends where it should");
});

test("the action asks, keeps its comment, and can be red", async (t) => {
  const calls = [];
  const blobs = { page: PAGE, was: PAGE.replace("It is in", "Was in") };
  let files = [changed("src/api/a.ts")];
  let comments = [];
  const github = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d)).on("end", () => {
      const at = req.url.replace("/repos/ada/shop/", "");
      const send = (data) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(data));
      if (req.method !== "GET") {
        calls.push([req.method, at, body && JSON.parse(body).body]);
        return send({});
      }
      if (at.startsWith("compare/")) return send({ merge_base_commit: { sha: "base" } });
      if (at.startsWith("git/trees/")) return send({ tree: [{ type: "blob", path: "docs/shop.md", sha: at.includes("base") ? "was" : "page", size: 9 }, { type: "blob", path: "big.md", sha: "none", size: 9e6 }, { type: "blob", path: "src/api/a.ts", sha: "x", size: 1 }, { type: "blob", path: "src/worker.ts", sha: "y", size: 1 }] });
      if (at.startsWith("git/blobs/")) return send({ content: Buffer.from(blobs[at.slice(10)]).toString("base64") });
      send(at.startsWith("pulls/7/files") ? files : comments);
    });
  });
  await new Promise((done) => github.listen(0, done));
  t.after(() => github.close());
  const event = path.join(mkdtempSync(path.join(tmpdir(), "check-")), "event.json");
  writeFileSync(event, JSON.stringify({ pull_request: { number: 7, base: { sha: "c" }, head: { sha: SHA, repo: { full_name: "ada/shop", private: false } } } }));
  const run = (fail) => new Promise((done) => {
    let out = "";
    const child = spawn(process.execPath, [fileURLToPath(new URL("../../../check/index.mjs", import.meta.url))], { env: { PATH: process.env.PATH, GITHUB_API_URL: `http://localhost:${github.address().port}`, GITHUB_REPOSITORY: "ada/shop", GITHUB_EVENT_PATH: event, INPUT_TOKEN: "t", INPUT_FILES: "**/*.md", INPUT_MENTIONS: "true", INPUT_FAIL: String(fail) } });
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => (out += d));
    child.on("close", (code) => done({ code, out }));
  });
  const red = await run(true);
  assert.equal(red.code, 1, red.out);
  assert.match(red.out, /How it works/);
  assert.deepEqual(calls[0].slice(0, 2), ["POST", "issues/7/comments"]);
  comments = [{ id: 2, user: { type: "Bot" }, body: calls[0][2].replace("- [ ]", "- [x]") }];
  assert.equal((await run(true)).code, 0, "ticked");
  assert.deepEqual(calls[1].slice(0, 2), ["PATCH", "issues/comments/2"]);
  // The topic about the worker was updated in this pull request.
  files = [changed("src/worker.ts"), changed("docs/shop.md")];
  assert.equal((await run(true)).code, 0);
  assert.deepEqual(calls[2].slice(0, 2), ["DELETE", "issues/comments/2"]);
});
