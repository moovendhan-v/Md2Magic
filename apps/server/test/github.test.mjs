import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { comment, link, MARK, wanted } from "../../../preview/lib.mjs";
import { badgeOf, fromAddress, fromLink, pictureOf, viewUrl } from "../../web/src/lib/on-github.ts";

const SHA = "a".repeat(40);
const BASE = "b".repeat(40);

test("a badge opens the file it was made for", () => {
  for (const at of [{ repo: "ada/notes", file: "README.md", ref: "HEAD" }, { repo: "ada/a.b_c", file: "docs/50% (new) & ü.md", ref: "feat/x" }]) {
    const url = new URL(viewUrl(at, true));
    assert.deepEqual({ ...fromAddress(url.search) }, { ...at, base: undefined });
    assert.ok(url.searchParams.has("tour"));
    // Brackets in it would end the link in Markdown.
    assert.match(badgeOf(at), /^\[!\[Take a tour\]\([^()\s]+\)\]\([^()\s]+\)$/);
  }
  assert.equal(fromAddress("?example=https"), undefined);
  assert.equal(fromAddress("?repo=ada/notes").file, "README.md");
  for (const bad of ["repo=ada", "repo=ada/..", "repo=../x", "repo=ada/notes/x", "repo=ada/notes&file=../../eve/x/HEAD/a.md", "repo=ada/notes&file=/a.md", "repo=ada/notes&file=a.html", "repo=ada/notes&ref=../../../eve/x/HEAD", "repo=ada/notes&base=a b"]) assert.equal(fromAddress(`?${bad}`), null, bad);
});
test("the address of a file on GitHub is understood", () => {
  const is = (link) => { const at = fromLink(link); return at && [at.repo, at.file, at.ref].join(" "); };
  assert.equal(is("https://github.com/ada/notes"), "ada/notes README.md HEAD");
  assert.equal(is(" github.com/ada/notes.git "), "ada/notes README.md HEAD");
  assert.equal(is("https://github.com/ada/notes/blob/main/docs/a%20b.md?plain=1#L3"), "ada/notes docs/a b.md HEAD");
  assert.equal(is("https://github.com/ada/notes/blob/v2/docs/a.md"), "ada/notes docs/a.md v2");
  for (const bad of ["https://example.com/ada/notes", "https://github.com/ada", "https://github.com/ada/notes/blob/main/a.png", "https://github.com/ada/notes/blob/main/%E0.md"]) assert.equal(is(bad), null, bad);
});
test("pictures beside a file come from the same repository only", () => {
  const at = { repo: "ada/notes", file: "docs/a.md", ref: SHA };
  assert.equal(pictureOf("img/x y.png", at), `https://raw.githubusercontent.com/ada/notes/${SHA}/docs/img/x%20y.png`);
  assert.equal(pictureOf("../../../../eve/x.png", at), `https://raw.githubusercontent.com/ada/notes/${SHA}/eve/x.png`);
  for (const out of ["http://example.com/x.png", "//example.com/x.png", "data:image/png;base64,AA"]) assert.equal(pictureOf(out, at), undefined, out);
});
test("the preview lists the pages of a pull request", () => {
  const patterns = "**/*.md\n!docs/old/**\n";
  assert.ok(wanted("README.md", patterns) && wanted("docs/a.md", patterns));
  assert.ok(!wanted("docs/old/a.md", patterns) && !wanted("a.txt", "**/*"));
  const files = [{ filename: "docs/a.md", status: "modified" }, { filename: "b.md", status: "added" }, { filename: "c.md", status: "removed" }, { filename: "x.ts", status: "modified" }];
  const about = { files, patterns, repo: "ada/notes", ref: SHA, base: BASE };
  const open = comment({ ...about, open: true });
  assert.ok(open.startsWith(MARK));
  assert.match(open, /These 2 pages/);
  // What it links to is what the page understands.
  const [first, , second] = [...open.matchAll(/\]\((https:[^)]+\/view[^)]+)\)/g)].map((m) => fromAddress(new URL(m[1]).search));
  assert.deepEqual({ ...first }, { repo: "ada/notes", file: "docs/a.md", ref: SHA, base: BASE });
  assert.deepEqual([second.file, second.base], ["b.md", undefined]);
  assert.match(comment({ ...about, open: false }), /\/file\?repo=ada\/notes&file=docs\/a\.md&version=a{40}\)/);
  assert.equal(comment({ ...about, files: files.slice(2), open: true }), null);
  const evil = comment({ ...about, files: [{ filename: "a`](https://evil.example)|<img> @ada.md", status: "added" }], open: true });
  assert.match(evil, /^\| \[`a\?\?\(https:\/\/evil\.example\)\?<img> @ada\.md`\]\(https:\/\/md2magic[^\s()]+\) \| New \|/m);
  assert.ok(link({ repo: "a/b", file: "x (1).md", ref: SHA, open: true }).includes("x%20%281%29.md"));
});
test("the action keeps one comment of its own up to date", async (t) => {
  const calls = [];
  let [files, comments, refuse] = [[], [], false];
  const github = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d)).on("end", () => {
      const at = req.url.replace("/repos/ada/notes/", "");
      const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
      if (req.method !== "GET") {
        calls.push([req.method, at, body && JSON.parse(body).body]);
        return refuse ? send(403, {}) : req.method === "DELETE" ? res.writeHead(204).end() : send(200, {});
      }
      if (at.startsWith("compare/")) return send(200, { merge_base_commit: { sha: BASE } });
      send(200, at.startsWith("pulls/7/files") ? files : comments);
    });
  });
  await new Promise((done) => github.listen(0, done));
  t.after(() => github.close());
  const dir = mkdtempSync(path.join(tmpdir(), "preview-"));
  const event = path.join(dir, "event.json");
  writeFileSync(event, JSON.stringify({ pull_request: { number: 7, base: { sha: "c".repeat(40) }, head: { sha: SHA, repo: { full_name: "bo/notes", private: false } } } }));
  const run = () => new Promise((done) => {
    let out = "";
    const child = spawn(process.execPath, [fileURLToPath(new URL("../../../preview/index.mjs", import.meta.url))], { env: { PATH: process.env.PATH, GITHUB_API_URL: `http://localhost:${github.address().port}`, GITHUB_REPOSITORY: "ada/notes", GITHUB_EVENT_PATH: event, GITHUB_STEP_SUMMARY: path.join(dir, "summary.md"), INPUT_TOKEN: "t", INPUT_FILES: "**/*.md" } });
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => (out += d));
    child.on("close", (code) => done({ code, out }));
  });
  files = [{ filename: "a.md", status: "modified" }];
  // Someone else wrote the same mark.
  comments = [{ id: 1, user: { type: "User" }, body: `${MARK} hi` }];
  assert.equal((await run()).code, 0);
  assert.deepEqual(calls[0].slice(0, 2), ["POST", "issues/7/comments"]);
  assert.match(calls[0][2], new RegExp(`repo=bo/notes&file=a\\.md&ref=${SHA}&base=${BASE}`));
  comments.push({ id: 2, user: { type: "Bot" }, body: calls[0][2] });
  await run();
  assert.equal(calls.length, 1, "nothing is new");
  comments[1].body = `${MARK} old`;
  await run();
  assert.deepEqual(calls[1].slice(0, 2), ["PATCH", "issues/comments/2"]);
  files = [];
  await run();
  assert.deepEqual(calls[2].slice(0, 2), ["DELETE", "issues/comments/2"]);
  files = [{ filename: "a.md", status: "modified" }];
  refuse = true;
  const refused = await run();
  assert.equal(refused.code, 0);
  assert.match(refused.out, /::warning::The comment could not be written/);
  assert.match(readFileSync(path.join(dir, "summary.md"), "utf8"), /a\.md/);
});
