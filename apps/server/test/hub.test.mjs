import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import docsWorker from "../../../products/docs/worker/index.js";
import { Config } from "../dist/config.js";
import { Gateway } from "../dist/gateway.js";
import { cookiesFor, seal, unseal } from "../dist/session.js";

// Runs the bundle that gets deployed, in Cloudflare's own runtime.
const root = path.resolve(import.meta.dirname, "../../..");
const SECRET = "x".repeat(40);
const settings = { PUBLIC_URL: "http://hub.localhost", SESSION_SECRET: SECRET, GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret" };
const config = new Config(settings);
const deployed = JSON.parse(readFileSync(path.join(root, "wrangler.jsonc"), "utf8").replace(/^ *\/\/.*$/gm, "")).assets;
const STORE = mkdtempSync(path.join(os.tmpdir(), "md2magic-"));

let mf, revoked = false;
/** What the stand-in GitHub hands out and has been asked. */
let expiring = false, renewals = 0, renewable = true, down = false;
const forgotten = [];
let unreadable = false;
const FILES = {
  "README.md": "# **Notes** of [Ada](x)\n",
  "talks/q3.md": "---\napp: md2slides\ntitle: \"Q3 review\"\n---\n# Hello\n",
  "decks/plan.md": "---\napp: md2docs\n---\n",
  "decks/team-update.md": "Nothing here says what it is",
  "intro.md": "# Intro\n:::cards\n- a\n:::\n",
  "system.md": "# System\n\n## All\n\n```md2arch\na -> b\n```\n",
  "shop-page.md": "# Shop\n\nText\n\n```arch\ndiagram architecture\nweb -> api\n```\n",
  "docs/architecture/shop.md": "",
  "old.arch": "a -> b",
  "odd.md": "---\napp: constructor\n---\n",
  "film.md": "---\napp: md2video\ntitle: Launch\n---\n\n# Hello\n",
  "node_modules/x/README.md": "# X",
};

/** The branch with the voices, at the stand-in GitHub. */
const saved = { ref: null, main: null, objects: new Map(), refuses: false, guarded: false, raced: false };
const VOICE = Buffer.concat([Buffer.from([7, 0, 0, 0]), Buffer.from('{"v":1}'), Buffer.alloc(2_000_000, 7)]);
async function voices(req, pathname, query, send) {
  const { ref, objects } = saved;
  const make = async (kind) => {
    if (saved.refuses) {
      // Read first, as GitHub does: what is left of a large one can block the next request on the same connection.
      await req.arrayBuffer();
      return send(404, { message: "Not Found" });
    }
    const sha = String(objects.size + 1).padStart(40, "f");
    objects.set(sha, { kind, ...(await req.json()) });
    return send(201, { sha });
  };
  if (pathname.endsWith(".voice")) {
    const at = query.get("ref") === "md2magic-voice" ? ref : saved.main;
    if (!at) return send(404, { message: "No commit found" });
    const entry = objects.get(objects.get(at).tree).tree[0];
    assert.equal(entry.path, "talks/a b.md.voice");
    return new Response(Buffer.from(objects.get(entry.sha).content, "base64"));
  }
  const what = pathname.slice("/repos/ada/notes/git/".length);
  if (req.method === "GET" && what === "ref/heads/md2magic-voice") return ref ? send(200, { object: { sha: ref } }) : send(404, { message: "Not Found" });
  if (req.method === "GET" && what === "ref/heads/main") return send(200, { object: { sha: saved.main ?? "0".repeat(40) } });
  if (req.method === "GET" && what === `commits/${"0".repeat(40)}`) return send(200, { tree: { sha: "9".repeat(40) } });
  if (req.method === "PATCH" && what === "refs/heads/main") {
    const body = await req.json();
    assert.equal(body.force, false, "nobody's commits are lost");
    if (saved.guarded) return send(422, { message: "Changes must be made through a pull request." });
    if (!saved.raced) return (saved.raced = true), send(422, { message: "Update is not a fast forward" });
    saved.main = body.sha;
    return send(200, {});
  }
  if (req.method === "GET" && what.startsWith("commits/")) return send(200, { tree: { sha: objects.get(what.slice(8)).tree } });
  if (req.method === "POST" && ["blobs", "trees", "commits"].includes(what)) return make(what);
  if (req.method === "POST" && what === "refs") {
    const body = await req.json();
    assert.equal(body.ref, "refs/heads/md2magic-voice");
    saved.ref = body.sha;
    return send(201, {});
  }
  if (req.method === "PATCH" && what === "refs/heads/md2magic-voice") {
    const body = await req.json();
    assert.equal(body.force, true);
    saved.ref = body.sha;
    return send(200, {});
  }
  return send(404, { message: "Not Found" });
}

/** Stands in for GitHub: every request that leaves the Worker ends up here. */
async function github(req) {
  const { host, pathname, searchParams } = new URL(req.url);
  const send = (status, data) => Response.json(data, { status });
  if (host === "github.com" && pathname === "/login/oauth/access_token") {
    if (down) return send(503, {});
    const ask = await req.json();
    if (ask.grant_type === "refresh_token") {
      renewals++;
      await new Promise((r) => setTimeout(r, 20));
      return send(200, renewable && ask.refresh_token === "ref" ? { access_token: "tok2", scope: "", expires_in: 28800, refresh_token: "ref2" } : { error: "bad_refresh_token" });
    }
    return send(200, ask.code === "good" ? { access_token: "tok", scope: "repo", ...(expiring ? { expires_in: 60, refresh_token: "ref" } : {}) } : { error: "bad" });
  }
  assert.equal(host, "api.github.com");
  const auth = req.headers.get("authorization");
  if (req.method === "DELETE" && pathname === "/applications/id/token") {
    forgotten.push([(await req.json()).access_token, auth]);
    return new Response(null, { status: 204 });
  }
  if (revoked || !["Bearer tok", "Bearer tok2"].includes(auth)) return send(401, { message: "Bad credentials" });
  if (pathname === `/repos/ada/notes/git/blobs/${"a".repeat(40)}`) return req.headers.get("accept").includes("raw") ? new Response("<svg/>") : send(200, {});
  if (pathname === "/repos/ada/notes/git/trees/HEAD") {
    return send(200, { truncated: false, tree: [...Object.keys(FILES), "logo.svg", "system.all.svg", "system.sub/x.svg", "README.dark.svg"].map((path, i) => ({ path, type: "blob", sha: String(i).padStart(40, "0"), size: 10 })) });
  }
  if (pathname === "/repos/ada/notes/contents/talks/a%20b.md") {
    const text = { HEAD: "# Now\n", ["c".repeat(40)]: "# Then\n" }[searchParams.get("ref")];
    return text && req.headers.get("accept").includes("raw") ? new Response(text) : send(404, { message: "Not Found" });
  }
  if (pathname === "/repos/ada/notes/commits") {
    assert.equal(searchParams.get("path"), "talks/a b.md");
    const commit = (sha, author) => ({ sha, commit: { message: "Say it better\n\nwith more words", author: { name: "Ada L", date: "2026-01-02T00:00:00Z" } }, author });
    return send(200, searchParams.get("page") === "1" ? Array.from({ length: 50 }, () => commit("c".repeat(40), { login: "ada", avatar_url: "https://example.com/a.png" })) : [commit("d".repeat(40), null)]);
  }
  if (pathname === "/repos/ada/notes") return send(200, { default_branch: "main", private: false, permissions: { push: !saved.refuses } });
  if (pathname === "/repos/ada/notes/contents/talks/img/a%20b.svg") return new Response("<svg/>");
  if (pathname === "/repos/ada/notes/contents/talks/img/large.png") return new Response(Buffer.alloc(12_000_001));
  if (pathname === "/repos/ada/notes/contents/talks") return send(200, [{ path: "talks/a b.md" }, ...(saved.main ? [{ path: "talks/a b.md.voice" }] : [])]);
  if (pathname.startsWith("/repos/ada/notes/git/") || pathname === "/repos/ada/notes/contents/talks/a%20b.md.voice") return voices(req, pathname, searchParams, send);
  if (pathname === "/repos/ada/empty/git/trees/HEAD") return send(409, { message: "Git Repository is empty." });
  if (pathname.startsWith("/repos/")) return send(404, { message: "Not Found" });
  if (pathname === "/graphql") {
    if (unreadable) return send(502, {});
    const { query, variables } = await req.json();
    assert.deepEqual(variables, { owner: "ada", name: "notes" });
    const asked = [...query.matchAll(/(f\d+): object\(oid: "0*(\d+)"\)/g)];
    return send(200, { data: { repository: Object.fromEntries(asked.map(([, key, i]) => [key, { text: Object.values(FILES)[i || 0] }])) } });
  }
  if (pathname === "/user") return send(200, { id: auth.endsWith("tok2") ? 2 : 1, login: "ada", name: "Ada", avatar_url: "https://example.com/a.png" });
  return send(200, [{ full_name: "ada/notes", private: true, html_url: "https://github.com/ada/notes", pushed_at: "2026-01-01T00:00:00Z", description: null, language: null }]);
}

/** Stands in for a product: tells what reached it, and tries to set cookies of its own. */
const ECHO = `export default { async fetch(req, env) {
  if (req.headers.get("upgrade") === "websocket") {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.addEventListener("message", (e) => server.send("echo " + e.data));
    return new Response(null, { status: 101, webSocket: client });
  }
  const url = new URL(req.url);
  if (url.pathname === "/api/auth/me") return Response.json({ user: /_session=/.test(req.headers.get("cookie")) && !env.REFUSES ? {} : null });
  if (url.pathname === "/page") return new Response("<html><head></head><body>hi</body></html>", { headers: { "content-type": "text/html", etag: "x" } });
  const headers = new Headers([["set-cookie", "sw_session=evil"], ["set-cookie", "theme=dark"]]);
  return new Response(JSON.stringify({ url: req.url, method: req.method, headers: Object.fromEntries(req.headers), body: await req.text() }), { headers });
} }`;

/** A request by host name, without following redirects. */
async function ask(host, path, { method = "GET", headers = {}, body } = {}) {
  const res = await mf.dispatchFetch(`http://${host}${path}`, { method, headers, body, redirect: "manual" });
  const text = await res.text();
  const setCookie = res.headers.getSetCookie();
  return { status: res.status, headers: { ...Object.fromEntries(res.headers), "set-cookie": setCookie }, text, json: () => JSON.parse(text) };
}
const pair = (setCookie) => setCookie.split(";")[0];

async function signIn(next = "") {
  const login = await ask("hub.localhost", `/api/auth/github/login?next=${next}`);
  const state = new URL(login.headers.location).searchParams.get("state");
  const back = await ask("hub.localhost", `/api/auth/github/callback?code=good&state=${state}`, { headers: { cookie: pair(login.headers["set-cookie"][0]) } });
  return { login, back, cookie: pair(back.headers["set-cookie"]?.find((c) => c.startsWith("md2magic_session=")) ?? "") };
}

before(async () => {
  const compatibilityDate = "2026-09-25";
  mf = new Miniflare(convertV4MiniflareOptions({
    resourcePersistencePath: STORE,
    workers: [
      {
        name: "hub",
        modules: true,
        scriptPath: path.join(root, "apps/server/bundle/worker.js"),
        modulesRoot: path.join(root, "apps/server/bundle"), // or it depends on where the tests are started
        compatibilityDate,
        bindings: settings,
        durableObjects: { SESSIONS: { className: "UserSession", useSQLite: true }, SHARED: { className: "SharedFile", useSQLite: true }, SHARE_LISTS: { className: "ShareList", useSQLite: true } },
        ratelimits: { PAGES_LIMIT: { namespace_id: "2101", simple: { limit: 20, period: 60 } } },
        serviceBindings: { DOCS: "refusing", SLIDES: "echo", ARCH: "broken" },
        assets: { directory: path.join(root, "apps/server/assets"), binding: "ASSETS", run_worker_first: deployed.run_worker_first, headers: readFileSync(path.join(root, "apps/server/assets/_headers"), "utf8"), assetConfig: { not_found_handling: deployed.not_found_handling }, routerConfig: { has_user_worker: true } },
        outboundService: github,
      },
      { name: "echo", modules: true, script: ECHO, compatibilityDate },
      { name: "refusing", modules: true, script: ECHO, compatibilityDate, bindings: { REFUSES: true } },
      { name: "broken", modules: true, script: `export default { fetch() { throw new Error("down"); } }`, compatibilityDate },
    ],
  }));
  await mf.ready;
});
after(async () => {
  await mf?.dispose();
  rmSync(STORE, { recursive: true });
});

test("signing in gives one session for the hub and everything below it", async () => {
  const { back, cookie } = await signIn();
  assert.equal(back.headers.location, "/dashboard");
  assert.match(back.headers["set-cookie"][0], /Domain=hub\.localhost; Path=\/; HttpOnly; SameSite=Lax/);
  assert.match(cookie, /^md2magic_session=[\w-]{43}$/);
  assert.deepEqual((await ask("hub.localhost", "/api/auth/me", { headers: { cookie } })).json(), {
    configured: true, user: { login: "ada", name: "Ada", avatar: "https://example.com/a.png" },
  });
  assert.equal((await ask("hub.localhost", "/api/repos", { headers: { cookie } })).json()[0].id, "ada/notes");
});

test("a repository lists what each app can open", async () => {
  const { cookie } = await signIn();
  const list = async (repo) => ask("hub.localhost", `/api/repos/${repo}/files`, { headers: { cookie } });
  const { files } = (await list("ada/notes")).json();
  assert.deepEqual(files.map((f) => [f.path, f.app, f.tagged, f.title]), [
    ["README.md", "docs", false, "Notes of Ada"],
    ["talks/q3.md", "slides", true, "Q3 review"],
    ["decks/plan.md", "docs", true, "Plan"],
    ["decks/team-update.md", "slides", false, "Team update"],
    ["intro.md", "slides", false, "Intro"],
    ["system.md", "arch", false, "System"],
    ["shop-page.md", "arch", false, "Shop"],
    ["docs/architecture/shop.md", "arch", false, "Shop"],
    ["old.arch", "arch", false, "Old"],
    ["odd.md", "docs", false, "Odd"],
    ["film.md", "docs", true, "Launch"],
  ]);
  assert.deepEqual(files.filter((f) => f.site).map((f) => [f.path, f.site]), [["film.md", "video"]]);
  assert.deepEqual(files.filter((f) => f.pictures).map((f) => [f.path, f.pictures.map((p) => [p.path, p.name])]), [["system.md", [["system.all.svg", "All"]]]]);
  const excerpt = Object.fromEntries(files.map((f) => [f.path, f.excerpt]));
  assert.equal(excerpt["README.md"], "# **Notes** of [Ada](x)");
  assert.ok(!excerpt["talks/q3.md"]?.includes("app: md2slides"), "without its front matter");
  assert.equal(excerpt["system.md"], undefined, "a diagram has a picture instead");
  assert.deepEqual((await list("ada/empty")).json(), { files: [], truncated: false });
  assert.equal((await list("ada/gone")).status, 404);
  for (const bad of ["ada/..%2f..%2fuser", "..%2e/x", "ada/a%20b"]) assert.equal((await list(bad)).status, 400, bad);
  assert.equal((await ask("hub.localhost", "/api/repos/ada/notes/files")).status, 401);

  unreadable = true;
  const guessed = (await list("ada/notes")).json().files;
  unreadable = false;
  assert.deepEqual(guessed.slice(0, 4).map((f) => f.app), ["docs", "docs", "slides", "slides"]);
});

test("a file is read as it is now or was in a version", async () => {
  const { cookie } = await signIn();
  const get = (what, query, headers = { cookie }) => ask("hub.localhost", `/api/repos/ada/notes/${what}?${new URLSearchParams(query)}`, { headers });
  const path = "talks/a b.md";
  assert.deepEqual((await get("file", { path })).json(), { text: "# Now\n" });
  assert.deepEqual((await get("file", { path, version: "c".repeat(40) })).json(), { text: "# Then\n" });
  assert.equal((await get("file", { path, version: "e".repeat(40) })).status, 404);
  const first = (await get("versions", { path })).json();
  assert.deepEqual(first.versions[0], { id: "c".repeat(40), message: "Say it better", author: "ada", avatar: "https://example.com/a.png", date: "2026-01-02T00:00:00Z" });
  assert.equal(first.more, true);
  const last = (await get("versions", { path, page: 2 })).json();
  assert.deepEqual([last.versions.map((v) => v.author), last.more], [["Ada L"], false]);

  for (const bad of ["", "../x.md", "a//b.md", "a/./b.md", "secrets.env", ".github/workflows/x.yml"]) for (const what of ["file", "versions"]) assert.equal((await get(what, { path: bad })).status, 400, bad);
  for (const version of ["main", "HEAD&x=1", "c".repeat(39)]) assert.equal((await get("file", { path, version })).status, 400, version);
  for (const page of ["0", "x", "1.5"]) assert.equal((await get("versions", { path, page })).status, 400, page);
  for (const what of ["file", "versions"]) assert.equal((await get(what, { path }, {})).status, 401);
});

test("a diagram's picture is shown to who may see it, and never as a page", async () => {
  const { cookie } = await signIn();
  const picture = (repo, sha, headers = { cookie }) => ask("hub.localhost", `/api/repos/${repo}/pictures/${sha}`, { headers });
  const res = await picture("ada/notes", "a".repeat(40));
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /^image\/svg\+xml/);
  assert.equal(res.headers["content-disposition"], "attachment");
  assert.match(res.headers["cache-control"], /^private/);
  assert.equal((await picture("ada/notes", "b".repeat(40))).status, 404);
  assert.equal((await picture("ada/notes", "..%2f..%2fx")).status, 400);
  assert.equal((await picture("ada/notes", "a".repeat(40), {})).status, 401);
});

test("a shared file opens with its password only, for as long as its owner wants", async () => {
  const { cookie } = await signIn();
  const origin = "http://hub.localhost";
  const send = (path, body, headers = {}, method = "POST") => ask("hub.localhost", path, { method, headers: { origin, ...headers }, body: body && JSON.stringify(body) });
  const file = { repo: "ada/notes", file: "talks/a b.md", title: "Now", app: "docs" };
  const share = (more, headers = { cookie }) => send("/api/shares", { ...file, ...more }, headers);

  assert.equal((await share({ password: "correct horse" }, {})).status, 401);
  assert.equal((await share({ password: "correct horse" }, { cookie, origin: "http://evil.example" })).status, 403);
  assert.equal((await share({})).status, 400, "it has to be said that there is no password");
  assert.equal((await share({ password: "short" })).status, 400);
  assert.equal((await share({ password: null, days: 0 })).status, 400);
  assert.equal((await share({ password: null, file: "../x.md" })).status, 400);
  assert.equal((await share({ password: null, file: "gone.md" })).status, 404, "only what the person can open");

  const made = (await share({ password: "correct horse", days: 7 })).json();
  assert.match(made.id, /^[\w-]{22}$/);
  assert.equal(made.password, true);
  const list = async () => (await ask("hub.localhost", "/api/shares", { headers: { cookie } })).json();
  assert.deepEqual((await list()).map((s) => [s.id, s.repo, s.file]), [[made.id, "ada/notes", "talks/a b.md"]]);

  const open = (body, headers = {}, id = made.id) => send(`/api/shared/${id}`, body, headers);
  assert.deepEqual((await open({})).json(), { locked: true }, "and nothing about the file");
  assert.equal((await open({ password: "wrong horse" })).status, 403);
  const opened = await open({ password: "correct horse" });
  assert.deepEqual({ ...opened.json(), updated: 0 }, { title: "Now", file: "a b.md", app: "docs", text: "# Now\n", updated: 0 });
  assert.match(opened.headers["set-cookie"][0], /; Path=\/api\/shared\/[\w-]{22}; HttpOnly; SameSite=Strict/);
  const ticket = pair(opened.headers["set-cookie"][0]);
  assert.equal((await open({}, { cookie: ticket })).json().text, "# Now\n");
  assert.deepEqual((await open({}, { cookie: `${ticket.slice(0, -2)}xx` })).json(), { locked: true });

  // The same link, with its password, when the text is put there again.
  assert.equal((await share({})).json().id, made.id);
  assert.equal((await open({}, { cookie: ticket })).json().title, "Now");
  // Another password ends what the old one opened.
  await share({ password: "another horse" });
  assert.deepEqual((await open({}, { cookie: ticket })).json(), { locked: true });
  assert.equal((await open({ password: "correct horse" })).status, 403);

  const from = (ip) => ({ "cf-connecting-ip": ip });
  const many = await Promise.all(Array.from({ length: 14 }, () => open({ password: "guess guess" }, from("1.1.1.1"))));
  assert.equal(many.filter((r) => r.status === 403).length, 10);
  assert.equal((await open({ password: "another horse" }, from("1.1.1.1"))).status, 429);
  assert.equal((await open({ password: "another horse" }, from("2.2.2.2"))).status, 200, "others can still open it");

  // Nobody else can end it.
  assert.equal((await send(`/api/shares/${made.id}`, null, {}, "DELETE")).status, 401);
  assert.equal((await send(`/api/shares/${"x".repeat(22)}`, null, { cookie }, "DELETE")).status, 404);
  assert.equal((await send(`/api/shares/${made.id}`, null, { cookie }, "DELETE")).status, 200);
  assert.equal((await open({ password: "another horse" }, from("2.2.2.2"))).status, 404);
  assert.deepEqual(await list(), []);

  const free = (await share({ password: null })).json();
  assert.equal((await open({}, {}, free.id)).json().text, "# Now\n");
  const page = await ask("hub.localhost", `/s/${free.id}`);
  assert.match(page.headers["x-robots-tag"], /noindex/);
  assert.equal(page.headers["referrer-policy"], "no-referrer");
});

test("an app saves files with one commit, and takes nobody's place unasked", async () => {
  const { cookie } = await signIn();
  const origin = "http://hub.localhost";
  const blob = (body, headers = { cookie, origin }) => ask("hub.localhost", "/api/repos/ada/notes/blob", { method: "POST", headers, body });
  const save = (what, headers = { cookie, origin }) => ask("hub.localhost", "/api/repos/ada/notes/save", { method: "POST", headers, body: JSON.stringify(what) });
  const before = { ...saved, objects: new Map(saved.objects) };
  const kept = saved.objects.size;
  for (const send of [blob, save]) {
    assert.equal((await send({ x: 1 }.toString(), { origin })).status, 401);
    assert.equal((await send("x", { cookie, origin: "http://evil.example" })).status, 403);
    assert.equal((await send("x", { cookie })).status, 403);
  }
  assert.equal((await blob(Buffer.alloc(12_000_001))).status, 413);
  const sha = "f".repeat(40);
  for (const path of ["../x.md", "/x.md", "a//x.md", ".github/workflows/x.yml", "a/.env", ".gitlab-ci.yml", "x.sh", "x", ".md", "a\\b.md", 3]) assert.equal((await save({ message: "x", files: [{ path, sha }] })).status, 400, String(path));
  for (const what of [{ files: [{ path: "a.md", sha }] }, { message: "x", files: [] }, { message: "x", files: [{ path: "a.md", sha: "1" }] }, { message: "x", files: [{ path: "a.md", sha }, { path: "a.md", sha }] }, null]) assert.equal((await save(what)).status, 400);
  assert.equal(saved.objects.size, kept, "nothing reached GitHub");
  saved.refuses = true;
  assert.equal((await blob("x")).status, 403, "someone who may only read");
  saved.refuses = false;

  const one = (await blob("# Film")).json().sha;
  const two = (await blob("png")).json().sha;
  assert.equal(Buffer.from(saved.objects.get(one).content, "base64").toString(), "# Film");
  const taken = await save({ message: "Again", files: [{ path: "talks/a b.md", sha: one }] });
  assert.equal(taken.status, 409);
  assert.match(taken.json().message, /talks\/a b\.md is already there/);
  saved.guarded = true;
  assert.equal((await save({ message: "x", files: [{ path: "new/film.md", sha: one }] })).status, 422, "only pull requests");
  saved.guarded = false;
  saved.raced = false;
  const done = await save({ message: "Add the film", files: [{ path: "new/film.md", sha: one }, { path: "new/film-images/1.png", sha: two }] });
  assert.equal(done.status, 201);
  assert.deepEqual(done.json(), { branch: "main", sha: saved.main }, "also when someone else pushed in between");
  const commit = saved.objects.get(saved.main);
  assert.equal(commit.message, "Add the film");
  assert.equal(commit.parents.length, 1, "the history goes on");
  assert.deepEqual(saved.objects.get(commit.tree).tree.map((f) => f.path), ["new/film.md", "new/film-images/1.png"]);
  assert.equal((await save({ message: "Again", replace: true, files: [{ path: "talks/a b.md", sha: one }] })).status, 201);
  Object.assign(saved, before);
});

test("an app gets the pictures of a file, and nothing else that way", async () => {
  const { cookie } = await signIn();
  const get = (path, headers = { cookie }) => ask("hub.localhost", `/api/repos/ada/notes/image?${new URLSearchParams({ path })}`, { headers });
  const got = await get("talks/img/a b.svg");
  assert.equal(got.status, 200);
  assert.equal(got.text, "<svg/>");
  assert.match(got.headers["content-type"], /^image\/svg\+xml/);
  // It is never a page of this site, whoever wrote it.
  assert.equal(got.headers["content-disposition"], "attachment");
  assert.equal(got.headers["x-content-type-options"], "nosniff");
  assert.equal(got.headers["cross-origin-resource-policy"], "same-origin");
  assert.equal((await get("talks/img/a b.svg", {})).status, 401);
  assert.equal((await get("talks/img/none.png")).status, 404);
  assert.equal((await get("talks/img/large.png")).status, 413);
  for (const path of ["../a.png", "/a.png", "a//b.png", "a/./b.png", ".env", "a.md", "a.html", ".png", "a\\b.png", ""]) assert.equal((await get(path)).status, 400, path);
});

test("a voice is saved on a branch of its own, and goes with a shared link", async () => {
  const { cookie } = await signIn();
  const origin = "http://hub.localhost";
  const at = (path = "talks/a b.md", more = { to: "branch" }) => `/api/repos/ada/notes/voice?${new URLSearchParams({ path, ...more })}`;
  const raw = async (path, headers = { cookie }) => {
    const res = await mf.dispatchFetch(`${origin}${path}`, { headers });
    return { status: res.status, body: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") };
  };
  const save = (body, headers = { cookie, origin }, path) => ask("hub.localhost", at(path), { method: "POST", headers, body });

  assert.equal((await raw(at())).status, 204, "no voice is no mistake");
  // Small ones, because these are refused before they are read.
  const few = VOICE.subarray(0, 100);
  assert.equal((await save(few, { origin })).status, 401);
  assert.equal((await save(few, { cookie, origin: "http://evil.example" })).status, 403);
  assert.equal((await save(few, { cookie })).status, 403);
  assert.equal((await save(few, undefined, "../x.md")).status, 400);
  assert.equal((await save(few, undefined, ".github/workflows/x.yml")).status, 400);
  assert.equal((await save("<html>")).status, 400);
  assert.equal((await ask("hub.localhost", at(undefined, {}), { method: "POST", headers: { cookie, origin }, body: few })).status, 400, "it has to be said where");
  assert.equal((await save(Buffer.concat([VOICE, Buffer.alloc(12_000_000)]))).status, 413);
  assert.equal(saved.objects.size, 0, "nothing reached GitHub");
  saved.refuses = true;
  assert.equal((await save(VOICE)).status, 403, "someone who may only read");
  saved.refuses = false;

  assert.equal((await save(VOICE)).status, 201);
  const first = saved.ref;
  assert.deepEqual(saved.objects.get(first).parents, [], "the branch has no history");
  const got = await raw(at());
  assert.ok(got.body.equals(VOICE));
  assert.equal(got.type, "application/octet-stream");
  assert.equal((await raw(at(), {})).status, 401);
  // Again: the others on the branch stay.
  assert.equal((await save(VOICE)).status, 201);
  assert.notEqual(saved.ref, first);
  assert.equal(saved.objects.get(saved.objects.get(saved.ref).tree).base_tree, saved.objects.get(first).tree);

  const post = (path, body, headers = {}) => ask("hub.localhost", path, { method: "POST", headers: { origin, ...headers }, body: JSON.stringify(body) });
  const { id } = (await post("/api/shares", { repo: "ada/notes", file: "talks/a b.md", title: "Now", app: "docs", password: "correct horse" }, { cookie })).json();
  assert.equal((await raw(`/api/shared/${id}/voice`, {})).status, 204, "not without the password");
  const ticket = pair((await post(`/api/shared/${id}`, { password: "correct horse" })).headers["set-cookie"][0]);
  assert.ok((await raw(`/api/shared/${id}/voice`, { cookie: ticket })).body.equals(VOICE));
  await ask("hub.localhost", `/api/shares/${id}`, { method: "DELETE", headers: { origin, cookie } });
  assert.equal((await raw(`/api/shared/${id}/voice`, { cookie: ticket })).status, 204);

  // Beside the file: a commit like any other, after what others pushed.
  const packed = (hash) => {
    const head = Buffer.from(JSON.stringify({ v: 1, voice: "af_heart", hash }));
    const size = Buffer.alloc(4);
    size.writeUInt32LE(head.length);
    return Buffer.concat([size, head, Buffer.from(hash)]);
  };
  const beside = (body) => ask("hub.localhost", at(undefined, { to: "main" }), { method: "POST", headers: { cookie, origin }, body });
  const home = async () => (await ask("hub.localhost", "/api/repos/ada/notes/voice-home?path=talks/a%20b.md", { headers: { cookie } })).json();
  assert.deepEqual(await home(), { branch: "main", push: true, public: true, beside: false });
  saved.guarded = true;
  const refused = await beside(packed("old"));
  assert.equal(refused.status, 409);
  assert.match(refused.json().message, /md2magic-voice/);
  saved.guarded = false;
  assert.equal((await beside(packed("old"))).status, 201);
  const commit = saved.objects.get(saved.main);
  assert.deepEqual(commit.parents, ["0".repeat(40)], "the history goes on");
  assert.equal(saved.objects.get(commit.tree).base_tree, "9".repeat(40));
  assert.equal((await home()).beside, true);
  // The one that was made for this text is right, wherever it is.
  await save(packed("new"));
  const said = async (hash) => (await raw(at(undefined, { hash }))).body.subarray(-3).toString();
  assert.deepEqual([await said("old"), await said("new"), await said("other")], ["old", "new", "old"]);
  saved.ref = saved.main = null;
});

test("an AI tool makes a page that ends by itself, and gets its link", async () => {
  const post = (path, body, headers = {}) => ask("hub.localhost", path, { method: "POST", headers, body });
  const from = (ip) => ({ "cf-connecting-ip": ip });
  const md = "---\napp: md2docs\n---\n# How `DNS` works\n\n## Names\n\nA name leads to a number.\n";
  const res = await post("/api/pages", md, { "content-type": "text/markdown", ...from("3.3.3.3") });
  assert.equal(res.status, 201);
  const made = res.json();
  assert.match(made.url, /^http:\/\/hub\.localhost\/s\/[\w-]{22}$/);
  assert.ok(Math.abs(Date.parse(made.expires) - Date.now() - 30 * 86_400_000) < 60_000);
  const id = made.url.split("/").pop();
  const open = async () => (await post(`/api/shared/${id}`, "{}")).json();
  const page = await open();
  assert.deepEqual([page.title, page.text, page.app, page.until], ["How DNS works", md, "docs", Date.parse(made.expires)]);
  assert.equal((await post("/api/pages", JSON.stringify({ markdown: "# A" }), { "content-type": "application/json" })).status, 201);

  assert.equal((await post("/api/pages", "")).status, 400);
  assert.equal((await post("/api/pages", "no title")).status, 400);
  assert.equal((await post("/api/pages", `# A\n${"x".repeat(200_000)}`)).status, 413);
  assert.equal((await post("/api/pages", `# A\n${"x".repeat(500_000)}`)).status, 413);
  assert.equal((await post("/api/pages", md, { origin: "http://evil.example" })).status, 403, "not with the browsers of a website's visitors");

  // Only who made it can end it early.
  const end = (key) => ask("hub.localhost", `/api/pages/${id}?key=${key}`, { method: "DELETE" });
  assert.equal((await end("wrong")).status, 404);
  assert.equal((await ask("hub.localhost", made.remove.replace("http://hub.localhost", ""), { method: "DELETE" })).status, 200);
  assert.equal((await open()).message, "This link does not work any more");

  const many = await Promise.all(Array.from({ length: 30 }, () => post("/api/pages", md, from("4.4.4.4"))));
  assert.ok(many.some((r) => r.status === 429));
  assert.equal((await post("/api/pages", md, from("5.5.5.5"))).status, 201);
});

test("the same over MCP", async () => {
  const send = (body, headers = {}) => ask("hub.localhost", "/api/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers }, body: JSON.stringify({ jsonrpc: "2.0", ...body }) });
  const call = async (method, params) => (await send({ id: 1, method, params })).json();
  assert.equal((await call("initialize", { protocolVersion: "2025-03-26" })).result.protocolVersion, "2025-03-26");
  assert.equal((await call("initialize", { protocolVersion: "1999-01-01" })).result.protocolVersion, "2025-06-18");
  assert.equal((await send({ method: "notifications/initialized" })).status, 202);
  assert.deepEqual((await call("tools/list")).result.tools.map((t) => t.name), ["get_file_format", "make_page", "find_tool", "use_tool"]);
  // The other tools are found when they are needed, and asked at the product they belong to.
  const use = async (name, args) => (await call("tools/call", { name, arguments: args })).result;
  assert.equal(JSON.parse((await use("find_tool", { query: "check my slides" })).content[0].text)[0].name, "validate_slides");
  assert.match((await use("find_tool", {})).content[0].text, /- list_diagram_icons: /);
  assert.doesNotMatch((await use("find_tool", {})).content[0].text, /make_page/);
  const echo = JSON.parse((await use("use_tool", { name: "search_slides", arguments: { query: "a&b", limit: 2, secret: "x" } })).content[0].text);
  assert.match(JSON.stringify(echo), /\/api\/tools\/search\?query=a%26b&limit=2"/);
  assert.equal((await use("use_tool", { name: "make_page", arguments: { markdown: "# X" } })).isError, true);
  assert.match((await use("use_tool", { name: "nothing" })).content[0].text, /There is no tool "nothing"/);
  assert.equal((await use("use_tool", { name: "search_slides", arguments: [1] })).isError, true);
  assert.match((await call("tools/call", { name: "get_file_format" })).result.content[0].text, /^# Md2Magic files/);
  const made = (await call("tools/call", { name: "make_page", arguments: { markdown: "# Queues\n\nText" } })).result;
  assert.equal(made.isError, false);
  const id = /\/s\/([\w-]{22})\n/.exec(made.content[0].text)[1];
  assert.equal((await ask("hub.localhost", `/api/shared/${id}`, { method: "POST" })).json().title, "Queues");
  assert.equal((await call("tools/call", { name: "make_page", arguments: {} })).result.isError, true);
  assert.equal((await call("tools/call", { name: "other" })).error.code, -32602);
  assert.equal((await call("resources/list")).error.code, -32601);
  assert.equal((await send({ id: 1, method: "ping" }, { origin: "http://evil.example" })).status, 403);
  assert.equal((await ask("hub.localhost", "/api/mcp", { method: "POST", body: "no" })).json().error.code, -32600);
  assert.equal((await ask("hub.localhost", "/api/mcp")).status, 405);
});

test("other apps can show files in /view, and no other page of the hub", async () => {
  const csp = async (path) => (await ask("hub.localhost", path)).headers["content-security-policy"];
  assert.match(await csp("/view"), /frame-ancestors \*$/);
  assert.doesNotMatch(await csp("/view"), /youtube/);
  assert.match(await csp("/shelf"), /frame-src 'none';.*frame-ancestors http:\/\/\*\.hub\.localhost$/, "only for the apps");
  // It gets public files from GitHub, and the pages with a login do not.
  assert.match(await csp("/view"), /connect-src 'self' https:\/\/raw\.githubusercontent\.com;/);
  assert.match(await csp("/dashboard"), /connect-src 'self';/);
  for (const path of ["/", "/dashboard", "/view/x", "/viewer", "/s/x"]) assert.match(await csp(path), /frame-ancestors 'none'$/, path);
  const page = await ask("hub.localhost", "/view");
  assert.equal(page.status, 200);
  assert.match(page.text, /<title>View a file · Md2Magic/);
  assert.match(page.headers["x-robots-tag"], /noindex/);
  for (const path of ["/skill.md", "/skill-explain.md", "/examples/https.md", "/examples/runbook-postgres-connections.md", "/examples/set-up-a-project.md"]) assert.match((await ask("hub.localhost", path)).headers["content-type"], /^text\/markdown/, path);
});

test("databases are drawn by md2db only where its address is set", async () => {
  const off = new Config(settings), on = new Config({ ...settings, DB_FRAMES: "https://db.example/x" });
  const csp = async (c) => (await new Gateway(c, {}, { fetch: async () => new Response("") }).handle(new Request("http://hub.localhost/dashboard"))).headers.get("content-security-policy");
  assert.equal(off.databases, null);
  assert.doesNotMatch(await csp(off), /db\.example/);
  assert.match(await csp(on), /frame-src [^;]*https:\/\/db\.example\/embed[ ;]/);
  assert.deepEqual((await import("../dist/files.js")).describe("db/shop_main.dbml", "Table a { id int }"), { path: "db/shop_main.dbml", title: "Shop main", app: "db", tagged: false });
});

test("OpenAPI files are found by what they say, and shown by md2api only where its address is set", async () => {
  const on = new Config({ ...settings, API_FRAMES: "https://api.example/x" });
  assert.equal(new Config(settings).apis, null);
  const { headers } = await new Gateway(on, {}, { fetch: async () => new Response("") }).handle(new Request("http://hub.localhost/dashboard"));
  assert.match(headers.get("content-security-policy"), /frame-src [^;]*https:\/\/api\.example\/embed[ ;]/);
  const { describeApi, isNamedApi, mayBeApi } = await import("../dist/files.js");
  const title = (path, text) => describeApi(path, text)?.title;
  assert.deepEqual(describeApi("a/parcels.yaml", "openapi: 3.1.0\ninfo:\n  version: 1\n\n  title: Parcels API # v1\n  contact:\n    title: x\n"), { path: "a/parcels.yaml", title: "Parcels API", app: "api", tagged: false });
  assert.equal(title("a.yaml", "swagger: '2.0'\ninfo: { title: Shop API, version: \"2\" }\n"), "Shop API");
  assert.equal(title("a.json", JSON.stringify({ openapi: "3.0.0", info: { version: "1", title: "Pay, fast" } }, null, 2)), "Pay, fast");
  assert.equal(title("a.json", JSON.stringify({ openapi: "3.0.0", info: { title: "Pay" } })), "Pay");
  assert.equal(title("api/pay-openapi.yaml", ""), "Pay openapi", "too large to be read");
  assert.deepEqual([title("ci.yaml", ""), title("ci.yaml", "name: openapi\n"), title("openapi.yaml", "Pet:\n  type: object\n"), title("k8s.yaml", "kind: X\nspec:\n  openapi: 3.0.0\n")], [undefined, undefined, undefined, undefined]);
  assert.deepEqual(["openapi.yaml", "docs/swagger.v2.json", "x/shop.openapi.yml", "openapi-generator.json", "openapitools.json", "swagger-config.yaml", "node_modules/x/openapi.yaml"].map(isNamedApi), [true, true, true, false, false, false, false]);
  assert.deepEqual(["deploy/a.yaml", "shop-api.json", "package.json", "docker-compose.dev.yml", ".github/workflows/ci.yml", "data.json"].map(mayBeApi), [true, true, false, false, false, false]);
});

test("signing in for a product ends there, and never on another site", async () => {
  assert.equal((await signIn("slides")).back.headers.location, `http://slides.hub.localhost/app`);
  assert.equal((await signIn("https://evil.example")).back.headers.location, "/dashboard");
});

test("a callback without the matching state is refused", async () => {
  const { login } = await signIn();
  const cookie = pair(login.headers["set-cookie"][0]);
  for (const [query, headers] of [["code=good&state=wrong", { cookie }], ["code=good&state=x", {}], ["code=good", { cookie }], ["state=a&state=b&code=good", { cookie }]]) {
    const res = await ask("hub.localhost", `/api/auth/github/callback?${query}`, { headers });
    assert.match(res.headers.location, /^\/login\?error=/);
    assert.ok(!res.headers["set-cookie"].some((c) => c.startsWith("md2magic_session=")));
  }
});

test("products get the login in their own cookie, and stale or planted ones are dropped", async () => {
  const { cookie } = await signIn();
  const seen = (await ask("slides.hub.localhost", "/api/x?y=1", { method: "POST", body: "deck", headers: { cookie: `sw_session=stale; keep=1; ${cookie}` } }));
  const got = seen.json();
  assert.equal(got.body, "deck");
  // The products build links from the address they were called at.
  assert.equal(got.url, "http://slides.hub.localhost/api/x?y=1");
  const cookies = got.headers.cookie.split("; ");
  assert.deepEqual(cookies.map((c) => c.split("=")[0]), ["keep", "sw_session"]);
  assert.equal(unseal(cookies[1].slice("sw_session=".length), SECRET).login, "ada");
  assert.deepEqual(seen.headers["set-cookie"], ["theme=dark"]);
  // signed out, a leftover product cookie is worth nothing
  assert.equal((await ask("slides.hub.localhost", "/", { headers: { cookie: "sw_session=stale" } })).json().headers.cookie, undefined);
});

test("md2docs' own code accepts the login", async () => {
  const until = Date.now() + 60_000;
  const session = { token: "tok", login: "ada", avatar: "a", until, refresh: "ref" };
  const env = { GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "s", SESSION_SECRET: SECRET };
  const me = (cookie) => docsWorker.fetch(new Request("http://docs/api/auth/me", { headers: { cookie } }), env).then((r) => r.json());
  assert.deepEqual((await me(cookiesFor(config.product("docs"), "", session, config))).user, { login: "ada", avatar: "a" });
});

test("expired and tampered sessions are no session", () => {
  assert.equal(unseal(seal({ token: "t", until: Date.now() - 1 }, SECRET), SECRET), null);
  assert.equal(unseal(seal({ token: "t", until: Date.now() + 1e6 }, "other"), SECRET), null);
  assert.equal(unseal("garbage", SECRET), null);
});

test("login and logout inside a product are the hub's", async () => {
  assert.equal((await ask("arch.hub.localhost", "/api/auth/github/login")).headers.location, `http://hub.localhost/api/auth/github/login?next=arch`);
  const origin = `http://arch.hub.localhost`;
  const out = await ask("arch.hub.localhost", "/api/auth/logout", { method: "POST", headers: { origin } });
  assert.deepEqual(out.json(), { ok: true });
  assert.match(out.headers["set-cookie"][0], /^md2magic_session=; Domain=hub\.localhost;.*Max-Age=0/);
  assert.match(out.headers["set-cookie"][1], /^md2magic_repo=; Domain=hub\.localhost; .*Max-Age=0/, "the repository goes with the login");
  for (const host of ["arch.hub.localhost", "hub.localhost"]) {
    assert.equal((await ask(host, "/api/auth/logout", { method: "POST", headers: { origin: "http://evil.example" } })).status, 403);
  }
});

test("a product that is down answers 502 and shows as offline", async () => {
  assert.equal((await ask("arch.hub.localhost", "/")).status, 502);
  const list = (await ask("hub.localhost", "/api/products")).json();
  assert.deepEqual(list.map((p) => [p.id, p.online]), [["docs", true], ["slides", true], ["arch", false]]);
});

test("a product that refuses the login is named on the dashboard, and doesn't ask for it in a loop", async () => {
  const { cookie } = await signIn();
  const list = (await ask("hub.localhost", "/api/products", { headers: { cookie } })).json();
  assert.deepEqual(list.map((p) => p.accepts), [false, true, null]);
  assert.equal((await signIn("docs")).back.headers.location, "/dashboard");
});

test("signed-in people get the app switcher in the products' pages", async () => {
  const { cookie } = await signIn();
  const page = (headers) => ask("slides.hub.localhost", "/page", { headers });
  const document = { "sec-fetch-dest": "document" };
  const res = await page({ cookie, ...document });
  const data = JSON.parse(res.text.match(/data-md2magic="([^"]+)"/)[1].replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
  assert.equal(data.current, "slides");
  assert.equal(data.apps.docs, "http://docs.hub.localhost/app?github=1");
  assert.equal(data.apps.hub, "http://hub.localhost/dashboard");
  const fromRepo = await ask("slides.hub.localhost", `/page?repo=${encodeURIComponent('ada/notes"><b>')}`, { headers: { cookie, ...document } });
  assert.ok(fromRepo.text.includes("/dashboard?repo=ada%2Fnotes%22%3E%3Cb%3E&quot;"), "back to the same repository, as text only");
  assert.equal(res.headers["cache-control"], "private, no-store");
  assert.equal(res.headers.etag, undefined);
  for (const headers of [document, { cookie, "sec-fetch-dest": "iframe" }]) assert.ok(!(await page(headers)).text.includes("md2magic"));
  const script = await ask("slides.hub.localhost", "/_md2magic/switcher.js");
  assert.match(script.headers["content-type"], /javascript/);
});

test("unknown hosts are sent to the hub", async () => {
  assert.equal((await ask("localhost", "/dashboard")).headers.location, `http://hub.localhost/dashboard`);
});

test("a branch preview shows the website at its own address", async () => {
  const at = async (env) => {
    const gateway = new Gateway(new Config({ PUBLIC_URL: "https://hub.example.com", ...env }), null, { fetch: async () => new Response("page") }, null);
    return (await gateway.handle(new Request("https://branch.example.workers.dev/"))).status;
  };
  assert.equal(await at({}), 302);
  assert.equal(await at({ PREVIEW: "1" }), 200);
});

test("a token revoked on GitHub ends the session", async () => {
  const { cookie } = await signIn();
  revoked = true;
  const res = await ask("hub.localhost", "/api/repos", { headers: { cookie } });
  revoked = false;
  assert.equal(res.status, 401);
  assert.match(res.headers["set-cookie"][0], /^md2magic_session=;/);
});

test("settings that would break the login are refused", () => {
  const env = { PUBLIC_URL: "https://hub.example.com" };
  assert.throws(() => new Config({ ...env, DOCS_URL: "https://docs.example.com" }), /COOKIE_DOMAIN/);
  assert.ok(new Config({ ...env, DOCS_URL: "https://docs.example.com", COOKIE_DOMAIN: "example.com" }));
  assert.throws(() => new Config({ ...env, DOCS_URL: "http://docs.hub.example.com" }), /https/);
  assert.throws(() => new Config({ ...env, DOCS_URL: "https://hub.example.com" }), /own address/);
  assert.equal(new Config({ GITHUB_CLIENT_ID: "a", GITHUB_CLIENT_SECRET: "b", SESSION_SECRET: "short" }).authConfigured, false);
});

test("WebSockets, which the phone remote uses, reach the product", async () => {
  const res = await mf.dispatchFetch("http://slides.hub.localhost/api/remote/x", { headers: { upgrade: "websocket" } });
  assert.equal(res.status, 101);
  const reply = new Promise((done) => res.webSocket.addEventListener("message", (e) => done(e.data)));
  res.webSocket.accept();
  res.webSocket.send("next");
  assert.equal(await reply, "echo next");
  res.webSocket.close();
});

test("the website is served with its security headers, and a missing script is not a page", async () => {
  for (const page of ["/", "/dashboard"]) {
    const res = await ask("hub.localhost", page);
    assert.equal(res.status, 200);
    assert.match(res.text, /<div id="root">/);
    assert.match(res.headers["content-security-policy"], /script-src 'self'/);
    assert.match(res.headers["content-security-policy"], /frame-src http:\/\/docs\.hub\.localhost\/embed http:\/\/slides\.hub\.localhost\/embed http:\/\/arch\.hub\.localhost\/embed https:\/\/www\.youtube-nocookie\.com\/embed\/;/);
  }
  assert.equal((await ask("hub.localhost", "/_md2magic/assets/gone.js")).status, 404);
  assert.equal((await ask("hub.localhost", "/some/page")).status, 200);
  const script = (await ask("hub.localhost", "/")).text.match(/\/_md2magic\/assets\/[^"]+\.js/)[0];
  // Served without the Worker, at the products' addresses too. Everything else starts it: that costs a request each time.
  for (const host of ["hub.localhost", "slides.hub.localhost"]) {
    const res = await ask(host, script);
    assert.equal(res.status, 200);
    assert.equal(res.headers["content-security-policy"], undefined);
    assert.match(res.headers["cache-control"], /max-age=300, stale-while-revalidate/);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
  }
});

test("diagrams and slides can come from another address than the apps", () => {
  const other = new Config({ ...settings, ARCH_FRAMES: "http://arch.example" });
  assert.deepEqual(other.products.map((p) => p.frames), ["http://docs.hub.localhost", "http://slides.hub.localhost", "http://arch.example"]);
});

/** What a product is handed for a session. */
async function handed(cookie, headers = {}) {
  const got = (await ask("slides.hub.localhost", "/api/x", { headers: { cookie, ...headers } })).json().headers.cookie;
  return got ? unseal(got.slice("sw_session=".length), SECRET) : null;
}

test("the documentation can be read as plain text, with its arrows and dashes", async () => {
  for (const [address, type] of [["/docs/present.md", "text/markdown"], ["/llms-docs.txt", "text/plain"], ["/llms-full.txt", "text/plain"]]) {
    const res = await mf.dispatchFetch(`http://hub.localhost${address}`);
    assert.equal(res.headers.get("content-type"), `${type}; charset=utf-8`, address);
  }
});

test("the store holds no readable token or session id", async () => {
  const { cookie } = await signIn();
  const id = cookie.split("=")[1];
  const files = readdirSync(STORE, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  const text = files.map((f) => f.name + readFileSync(path.join(f.parentPath, f.name), "latin1")).join("\n");
  // The key the session is kept under is there, so this did look in the right place.
  assert.ok(text.includes("session"));
  for (const secret of [id, '"token"', '"login"']) assert.ok(!text.includes(secret), secret);
});

test("signing out ends the session on the server and revokes the token", async () => {
  for (const host of ["hub.localhost", "arch.hub.localhost"]) {
    const { cookie } = await signIn();
    forgotten.length = 0;
    await ask(host, "/api/auth/logout", { method: "POST", headers: { cookie, origin: `http://${host}` } });
    assert.deepEqual(forgotten, [["tok", `Basic ${btoa("id:secret")}`]]);
    // a copy of the cookie made earlier is dead too
    assert.equal((await ask("hub.localhost", "/api/auth/me", { headers: { cookie } })).json().user, null);
  }
});

test("an expiring token is renewed once, and products never see the refresh token", async () => {
  expiring = true;
  renewals = 0;
  const { cookie } = await signIn();
  const seen = await Promise.all([handed(cookie), handed(cookie), handed(cookie)]);
  expiring = false;
  assert.deepEqual(seen.map((s) => s.token), ["tok2", "tok2", "tok2"]);
  assert.ok(seen.every((s) => !("refresh" in s) && !("expires" in s)));
  assert.equal((await handed(cookie)).token, "tok2");
  assert.equal(renewals, 1);
});

test("a refused renewal ends the session, an unreachable GitHub does not", async () => {
  expiring = true;
  const { cookie } = await signIn();
  expiring = false;
  down = true;
  assert.equal((await handed(cookie)).token, "tok");
  down = false;
  renewable = false;
  assert.equal(await handed(cookie), null);
  renewable = true;
  assert.equal(await handed(cookie), null);
});

test("a page of one app gets no session in another", async () => {
  const { cookie } = await signIn();
  assert.equal((await handed(cookie, { origin: `http://slides.hub.localhost` })).login, "ada");
  assert.equal(await handed(cookie, { origin: `http://docs.hub.localhost` }), null);
});
