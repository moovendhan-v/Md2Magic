import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { coversIn, namedIn } from "../../../check/lib.mjs";
import { comment, explain, MARK, parts, writtenFor } from "../../../explain/lib.mjs";
import { canvasOf } from "../../web/src/lib/canvas.ts";
import { fromAddress } from "../../web/src/lib/on-github.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const SHA = "a".repeat(40);
const file = (filename, additions = 20, more = {}) => ({ filename, status: "modified", additions, deletions: 0, changes: additions, patch: "@@", ...more });
const URL_ = "https://github.com/ada/shop/pull/7";
const say = (files, more = {}) => comment({ files, repo: "ada/shop", open: true, url: URL_, head: SHA, least: 1, skim: "", ...more });
const names = (list) => list.map((f) => f.filename);

test("files are read from types to documents", () => {
  const { steps, reasons } = explain([file("README.md"), file("test/pay.test.ts"), file("src/ui/pay.tsx"), file("src/pay.ts"), file("deploy/app.yml"), file("src/types/pay.ts")]);
  assert.deepEqual(steps.map((s) => [s.kind, ...names(s.files)]), [["Types and data", "src/types/pay.ts"], ["Logic", "src/pay.ts"], ["Interface", "src/ui/pay.tsx"], ["Setup", "deploy/app.yml"], ["Tests", "test/pay.test.ts"], ["Documents", "README.md"]]);
  assert.deepEqual(reasons, []);
});
test("folders join the one they are in, until there are few", () => {
  const many = ["a/x/1/i.ts", "a/x/2/i.ts", "a/y/i.ts", "a/z/i.ts", "b/i.ts"].map((f) => file(f));
  assert.deepEqual(parts(many).map((p) => [p.folder, p.files.length]).sort(), [["a/x", 2], ["a/y", 1], ["a/z", 1], ["b", 1]]);
  assert.equal(parts(["a", "b", "c", "d", "e"].map((d) => file(`${d}/i.ts`))).length, 5, "nothing in common");
  assert.deepEqual(parts(many, 1).map((p) => p.folder), [null]);
  assert.deepEqual(parts([file("docs/a.md"), file("docs/b.md")], 1).map((p) => p.folder), ["docs"]);
});
test("what can be skimmed is said with its reason, and what needs care never is", () => {
  const { reasons, care, read } = explain([
    file("package-lock.json", 900), file("dist/app.js"), file("api/client/a.ts"), file("logo.png", 0), file("old.ts", 0, { status: "removed", deletions: 9 }),
    file("new/a.ts", 0, { status: "renamed", previous_filename: "a.ts" }), file("empty.ts", 0), file(".github/workflows/x.yml", 0, { status: "renamed", previous_filename: "x.yml" }),
    file("vendor/package.json"), file("db/migrations/1.sql"), file("products/docs", 1, { patch: "-Subproject commit a\n+Subproject commit b" }),
  ], "api/client/**\n!api/client/b.ts");
  assert.deepEqual(names(read), [".github/workflows/x.yml", "vendor/package.json", "db/migrations/1.sql", "products/docs"]);
  assert.deepEqual(reasons.map((r) => r.files.length), [1, 2, 1, 1, 1, 1]);
  assert.deepEqual(care.map((c) => names(c.files)), [["db/migrations/1.sql"], [".github/workflows/x.yml"], ["vendor/package.json", "products/docs"]]);
});
test("code without a changed test is named", () => {
  const untested = (files) => names(explain(files).care.at(-1)?.files ?? []);
  assert.deepEqual(untested([file("src/pay.ts"), file("src/tiny.ts", 3)]), ["src/pay.ts"]);
  assert.deepEqual(untested([file("src/pay.ts"), file("src/ship.ts"), file("test/shop.test.ts", 20, { patch: '+import { ship } from "../src/ship"' })]), ["src/pay.ts"]);
  assert.deepEqual(untested([file("src/Pay.java"), file("src/test/PayTest.java")]), []);
  // Every folder has an index.
  assert.deepEqual(untested([file("src/pay/index.ts"), file("src/ship/index.ts"), file("test/a.test.ts", 20, { patch: '+from "../src/ship/index.ts"' })]), ["src/pay/index.ts"]);
  assert.deepEqual(untested([file("app/[id].ts"), file("test/a.test.ts")]), ["app/[id].ts"]);
});
test("names of files stay text, and lead to their changes", () => {
  const evil = say([file("src/a`](https://evil.example)|<img src=x> @ada.ts"), file("b\n# Hi.ts")]);
  assert.ok(evil.startsWith(MARK));
  assert.match(evil, /\[`src\/a\?\?\(https:\/\/evil\.example\)\?<img src=x> @ada\.ts`\]\(https:\/\/github\.com\/ada\/shop\/pull\/7\/files#diff-[0-9a-f]{64}\)/);
  assert.doesNotMatch(evil, /^# Hi/m);
  // printf %s "src/orders.ts" | shasum -a 256
  assert.ok(say([file("src/orders.ts")]).includes("/files#diff-edd1eb2be4d973ad496a71f106ee4e6d6d802deca7afa44330473116cd51f9a0)"));
});
test("a long list is folded, and a huge one stays small enough for GitHub", () => {
  const huge = say(Array.from({ length: 3000 }, (_, i) => file(`${"long-folder-name/".repeat(8)}${i % 40}/${"n".repeat(200)}${i}.${["ts", "tsx", "sql", "yml", "md"][i % 5]}`)), { total: 4000 });
  assert.ok(huge.length < 60_000, String(huge.length));
  assert.match(huge, /GitHub lists only 3000 of 4000 files/);
  assert.match(huge, /<summary>\d+ more steps?<\/summary>/);
});
test("small pull requests are left alone, unless someone wrote a tour", () => {
  const tour = { file: "pr-7.md", ref: "md2magic-explain", version: "c".repeat(40), commit: SHA };
  assert.equal(say([file("a.ts")], { least: 6 }), null);
  const small = say([file("a.ts")], { least: 6, tour });
  assert.doesNotMatch(small, /a\.ts|It was written/);
  // The page takes the address.
  const at = new URL(/\*\*\[Take the tour\]\(([^)]+)\)/.exec(small)[1]);
  assert.deepEqual({ ...fromAddress(at.search) }, { repo: "ada/shop", file: "pr-7.md", ref: "md2magic-explain", base: undefined });
  assert.ok(at.searchParams.has("tour"));
  assert.match(say([file("a.ts")], { open: false, tour }), /\/file\?repo=ada\/shop&file=pr-7\.md&version=c{40}\)/);
  assert.match(say([file("a.ts")], { tour: { ...tour, commit: "b".repeat(40) } }), /It was written for bbbbbbb, so what was pushed after that is not in it/);
  assert.match(say([file("a.ts")], { tour: { ...tour, commit: undefined } }), /does not say for which commit/);
});
test("a page says for which commit it was written", () => {
  assert.equal(writtenFor(`---\napp: md2docs\ncommit: ${SHA}\n---\n# X`), SHA);
  assert.equal(writtenFor(`---\r\ncommit: "ABCDEF1"\r\n---\r\n# X`), "abcdef1");
  assert.equal(writtenFor(`# X\n\n---\ncommit: ${SHA}\n---\n`), undefined);
  assert.equal(writtenFor("---\ncommit: [x](https://evil.example)\n---\n"), undefined);
});

test("the action links to the tour of its own repository, and keeps one comment", async (t) => {
  const calls = [], asked = [];
  let [files, comments, tour] = [[file("src/a.ts"), file("src/b.ts")], [], null];
  const github = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d)).on("end", () => {
      asked.push(req.url);
      const at = req.url.replace("/repos/ada/shop/", "");
      const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
      if (req.method !== "GET") return calls.push([req.method, at, body && JSON.parse(body).body]), send(200, {});
      if (at === "git/ref/heads/md2magic-explain") return tour ? send(200, { object: { sha: "c".repeat(40) } }) : send(404, {});
      if (at.startsWith("contents/")) return tour && at === `contents/pr-7.md?ref=${"c".repeat(40)}` ? send(200, { content: Buffer.from(tour).toString("base64") }) : send(404, {});
      send(200, at.startsWith("pulls/7/files") ? files : comments);
    });
  });
  await new Promise((done) => github.listen(0, done));
  t.after(() => github.close());
  const event = path.join(mkdtempSync(path.join(tmpdir(), "explain-")), "event.json");
  writeFileSync(event, JSON.stringify({ pull_request: { number: 7, html_url: URL_, changed_files: 2, base: { sha: "b", repo: { full_name: "ada/shop", private: false } }, head: { sha: SHA, repo: { full_name: "eve/shop", private: false } } } }));
  const run = (least = "2") => new Promise((done) => {
    let out = "";
    const child = spawn(process.execPath, [path.join(ROOT, "explain/index.mjs")], { env: { PATH: process.env.PATH, GITHUB_API_URL: `http://localhost:${github.address().port}`, GITHUB_REPOSITORY: "ada/shop", GITHUB_EVENT_PATH: event, INPUT_TOKEN: "t", "INPUT_MIN-FILES": least, INPUT_SKIM: "", INPUT_BRANCH: "md2magic-explain" } });
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => (out += d));
    child.on("close", (code) => done({ code, out }));
  });
  const first = await run();
  assert.equal(first.code, 0, first.out);
  assert.deepEqual(calls[0].slice(0, 2), ["POST", "issues/7/comments"]);
  assert.match(calls[0][2], /2 files to read/);
  comments = [{ id: 2, user: { type: "Bot" }, body: calls[0][2] }];
  tour = `---\ncommit: ${SHA}\n---\n# Two files`;
  await run();
  assert.deepEqual(calls[1].slice(0, 2), ["PATCH", "issues/comments/2"]);
  assert.match(calls[1][2], /Take the tour\]\([^)]*repo=ada\/shop&file=pr-7\.md&ref=md2magic-explain&tour\)/);
  tour = null;
  await run("6");
  assert.deepEqual(calls[2].slice(0, 2), ["DELETE", "issues/comments/2"]);
  assert.ok(asked.every((u) => u.startsWith("/repos/ada/shop/")), "a fork has no say in it");
});

test("the skill saves a page on its branch, and leaves the work of the user alone", () => {
  const script = /```bash\n(page=[\s\S]*?)```/.exec(readFileSync(path.join(ROOT, "skills/md2magic/explain.md"), "utf8"))[1];
  const dir = mkdtempSync(path.join(tmpdir(), "tour-"));
  const [work, page] = [path.join(dir, "work"), path.join(dir, "pr 1.md")];
  const env = { PATH: process.env.PATH, HOME: dir, GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "Ada", GIT_AUTHOR_EMAIL: "ada@example.com", GIT_COMMITTER_NAME: "Ada", GIT_COMMITTER_EMAIL: "ada@example.com" };
  const git = (...args) => execFileSync("git", args, { cwd: work, env, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  mkdirSync(work);
  execFileSync("git", ["init", "-q", "--bare", path.join(dir, "origin.git")], { env });
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", path.join(dir, "origin.git"));
  writeFileSync(path.join(work, "a.txt"), "one");
  git("add", ".");
  git("commit", "-qm", "one");
  writeFileSync(path.join(work, "a.txt"), "two");
  git("add", ".");
  writeFileSync(path.join(work, "a.txt"), "three");
  const state = () => [git("status", "--porcelain=v2", "--branch"), git("diff", "--cached"), git("diff")].join("\n");
  const before = state();
  const save = (number, text) => {
    writeFileSync(page, text);
    const out = execFileSync("sh", ["-c", script.replace(/^page=.*$/m, `page='${page}'`).replace(/^number=.*$/m, `number=${number}`)], { cwd: work, env, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return out.trim().split("\n").at(-1);
  };
  const first = save(1, "# One");
  assert.equal(git("ls-remote", "origin", "refs/heads/md2magic-explain").split("\t")[0], first);
  save(2, "# Two");
  const last = save(1, "# One, again");
  // Other pages stay, and no commit is lost.
  assert.equal(git("ls-tree", "--name-only", last), "pr-1.md\npr-2.md");
  assert.equal(git("show", `${last}:pr-1.md`), "# One, again");
  assert.equal(git("rev-list", "--count", last), "3");
  assert.equal(state(), before);
});

test("the start page of this repository is true about names", () => {
  const text = readFileSync(path.join(ROOT, "START-HERE.md"), "utf8");
  const { topics } = canvasOf({ text, app: "docs", path: "START-HERE.md" });
  for (const at of topics.flatMap((t) => coversIn(t.raw))) assert.ok(existsSync(path.join(ROOT, at)), at);
  const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 15 && links.every((to) => namedIn(text, "START-HERE.md").has(to)));
  for (const to of links) assert.ok(existsSync(path.join(ROOT, to)), to);
  assert.equal(topics.flatMap((t) => t.parts).filter((p) => p.kind === "diagram").length, 2);
});
