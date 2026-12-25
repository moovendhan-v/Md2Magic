import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { WebSocket } from "ws";
import docsWorker from "../../../products/docs/worker/index.js";
import { createApp } from "../dist/app.js";
import { Config } from "../dist/config.js";
import { cookiesFor, seal, unseal } from "../dist/session.js";

const SECRET = "x".repeat(40);
const DATA_DIR = path.join(mkdtempSync(path.join(os.tmpdir(), "md2magic-")), "data");
const started = [];
const listen = (handler) =>
  new Promise((done) => {
    const server = http.createServer(handler).listen(0, "127.0.0.1", () => done(server.address().port));
    started.push(server);
  });

let port, config, revoked = false, app;
/** What the stand-in GitHub hands out and has been asked. */
let expiring = false, renewals = 0, renewable = true, down = false;
const forgotten = [];

/** A request by host name, without following redirects. */
function ask(host, path, { method = "GET", headers = {}, body } = {}) {
  return new Promise((done, fail) => {
    const req = http.request({ host: "127.0.0.1", port, path, method, headers: { host: `${host}:${port}`, ...headers } }, (res) => {
      let text = "";
      res.setEncoding("utf8").on("data", (t) => (text += t)).on("end", () => done({ status: res.statusCode, headers: res.headers, text, json: () => JSON.parse(text) }));
    });
    req.on("error", fail).end(body);
  });
}
const pair = (setCookie) => setCookie.split(";")[0];

async function signIn(next = "") {
  const login = await ask("hub.localhost", `/api/auth/github/login?next=${next}`);
  const state = new URL(login.headers.location).searchParams.get("state");
  const back = await ask("hub.localhost", `/api/auth/github/callback?code=good&state=${state}`, { headers: { cookie: pair(login.headers["set-cookie"][0]) } });
  return { login, back, cookie: pair(back.headers["set-cookie"]?.find((c) => c.startsWith("md2magic_session=")) ?? "") };
}

before(async () => {
  const github = await listen((req, res) => {
    let body = "";
    req.on("data", (t) => (body += t)).on("end", () => {
      const send = (status, data) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
      if (req.url === "/login/oauth/access_token") {
        if (down) return send(503, {});
        const ask = JSON.parse(body);
        if (ask.grant_type === "refresh_token") {
          renewals++;
          return setTimeout(() => send(200, renewable && ask.refresh_token === "ref" ? { access_token: "tok2", scope: "", expires_in: 28800, refresh_token: "ref2" } : { error: "bad_refresh_token" }), 20);
        }
        return send(200, ask.code === "good" ? { access_token: "tok", scope: "repo", ...(expiring ? { expires_in: 60, refresh_token: "ref" } : {}) } : { error: "bad" });
      }
      if (req.method === "DELETE" && req.url === "/applications/id/token") {
        forgotten.push([JSON.parse(body).access_token, req.headers.authorization]);
        return res.writeHead(204).end();
      }
      if (revoked || !["Bearer tok", "Bearer tok2"].includes(req.headers.authorization)) return send(401, { message: "Bad credentials" });
      if (req.url === "/user") return send(200, { login: "ada", name: "Ada", avatar_url: "https://example.com/a.png" });
      send(200, [{ full_name: "ada/notes", private: true, html_url: "https://github.com/ada/notes", pushed_at: "2026-01-01T00:00:00Z", description: null, language: null }]);
    });
  });
  // Stands in for a product: tells what reached it, and tries to set cookies of its own.
  const echo = await listen((req, res) => {
    let body = "";
    req.on("data", (t) => (body += t)).on("end", () =>
      res.writeHead(200, { "set-cookie": ["sw_session=evil", "theme=dark"] }).end(JSON.stringify({ url: req.url, method: req.method, headers: req.headers, body })));
  });
  // The hub has to know its own port, so take a free one first.
  const probe = http.createServer().listen(0, "127.0.0.1");
  await new Promise((r) => probe.once("listening", r));
  port = probe.address().port;
  await new Promise((r) => probe.close(r));
  config = new Config({
    PUBLIC_URL: `http://hub.localhost:${port}`, SESSION_SECRET: SECRET, GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret", DATA_DIR,
    GITHUB_WEB: `http://127.0.0.1:${github}`, GITHUB_API: `http://127.0.0.1:${github}`,
    DOCS_UPSTREAM: `http://127.0.0.1:${echo}`, SLIDES_UPSTREAM: `http://127.0.0.1:${echo}`, ARCH_UPSTREAM: "http://127.0.0.1:1",
  });
  app = await createApp(config, { logger: false });
  await app.listen(port, "127.0.0.1");
});
after(async () => {
  await app?.close();
  started.forEach((s) => s.close());
  rmSync(path.dirname(DATA_DIR), { recursive: true });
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

test("signing in for a product ends there, and never on another site", async () => {
  assert.equal((await signIn("slides")).back.headers.location, `http://slides.hub.localhost:${port}/app`);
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
  const seen = (await ask("slides.hub.localhost", "/api/x?y=1", { method: "POST", body: "deck", headers: { cookie: `sw_session=stale; keep=1; ${cookie}`, "x-forwarded-host": "evil" } }));
  const got = seen.json();
  assert.equal(got.body, "deck");
  assert.equal(got.url, "/api/x?y=1");
  assert.equal(got.headers["x-forwarded-host"], `slides.hub.localhost:${port}`);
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
  assert.equal((await ask("arch.hub.localhost", "/api/auth/github/login")).headers.location, `http://hub.localhost:${port}/api/auth/github/login?next=arch`);
  const origin = `http://arch.hub.localhost:${port}`;
  const out = await ask("arch.hub.localhost", "/api/auth/logout", { method: "POST", headers: { origin } });
  assert.deepEqual(out.json(), { ok: true });
  assert.match(out.headers["set-cookie"][0], /^md2magic_session=; Domain=hub\.localhost;.*Max-Age=0/);
  for (const host of ["arch.hub.localhost", "hub.localhost"]) {
    assert.equal((await ask(host, "/api/auth/logout", { method: "POST", headers: { origin: "http://evil.example" } })).status, 403);
  }
});

test("a product that is down answers 502 and shows as offline", async () => {
  assert.equal((await ask("arch.hub.localhost", "/")).status, 502);
  const list = (await ask("hub.localhost", "/api/products")).json();
  assert.deepEqual(list.map((p) => [p.id, p.online]), [["docs", true], ["slides", true], ["arch", false]]);
});

test("unknown hosts are sent to the hub", async () => {
  assert.equal((await ask("localhost", "/dashboard")).headers.location, `http://hub.localhost:${port}/dashboard`);
});

test("a token revoked on GitHub ends the session", async () => {
  const { cookie } = await signIn();
  revoked = true;
  const res = await ask("hub.localhost", "/api/repos", { headers: { cookie } });
  revoked = false;
  assert.equal(res.status, 401);
  assert.match(res.headers["set-cookie"][0], /^md2magic_session=;/);
});

test("settings that would break the login stop the server", () => {
  const env = { PUBLIC_URL: "https://hub.example.com" };
  assert.throws(() => new Config({ ...env, DOCS_URL: "https://docs.example.com" }), /COOKIE_DOMAIN/);
  assert.ok(new Config({ ...env, DOCS_URL: "https://docs.example.com", COOKIE_DOMAIN: "example.com" }));
  assert.throws(() => new Config({ ...env, DOCS_URL: "http://docs.hub.example.com" }), /https/);
  assert.throws(() => new Config({ ...env, DOCS_URL: "https://hub.example.com" }), /own address/);
  assert.throws(() => new Config({ GITHUB_CLIENT_ID: "a", GITHUB_CLIENT_SECRET: "b", SESSION_SECRET: "short" }), /SESSION_SECRET/);
});

test("the phone remote passes messages between a computer and a phone", async () => {
  const room = "a".repeat(32);
  const connect = (as, origin = `http://slides.hub.localhost:${port}`) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/api/remote/${room}?as=${as}`, { headers: { host: `slides.hub.localhost:${port}`, origin } });
    ws.inbox = [];
    ws.on("message", (d, binary) => ws.inbox.push(binary ? d : d.toString()));
    return new Promise((done, fail) => ws.on("open", () => done(ws)).on("error", fail));
  };
  const until = async (check) => { for (let i = 0; i < 100 && !check(); i++) await new Promise((r) => setTimeout(r, 10)); assert.ok(check()); };
  await assert.rejects(connect("phone", "http://evil.example"), /403/);
  const computer = await connect("computer");
  const phone = await connect("phone");
  await until(() => computer.inbox.includes('{"computer":true,"phones":1}'));
  phone.send(Buffer.from("next"));
  await until(() => computer.inbox.some((m) => Buffer.isBuffer(m) && m.toString() === "next"));
  phone.send("ping");
  await until(() => phone.inbox.includes("pong"));
  computer.close();
  await until(() => phone.inbox.includes('{"computer":false,"phones":1}'));
  phone.close();
});

/** What a product is handed for a session. */
async function handed(cookie, headers = {}) {
  const got = (await ask("slides.hub.localhost", "/api/x", { headers: { cookie, ...headers } })).json().headers.cookie;
  return got ? unseal(got.slice("sw_session=".length), SECRET) : null;
}

test("the store holds no readable token or session id, and only its owner may read it", async () => {
  const { cookie } = await signIn();
  const files = readdirSync(DATA_DIR);
  assert.ok(files.includes("sessions.db"));
  for (const f of files) {
    const text = readFileSync(path.join(DATA_DIR, f), "latin1");
    assert.ok(!text.includes(cookie.split("=")[1]) && !text.includes('"token"'));
    assert.equal(statSync(path.join(DATA_DIR, f)).mode & 0o077, 0);
  }
  assert.equal(statSync(DATA_DIR).mode & 0o077, 0);
});

test("signing out ends the session on the server and revokes the token", async () => {
  for (const host of ["hub.localhost", "arch.hub.localhost"]) {
    const { cookie } = await signIn();
    forgotten.length = 0;
    await ask(host, "/api/auth/logout", { method: "POST", headers: { cookie, origin: `http://${host}:${port}` } });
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
  assert.equal((await handed(cookie, { origin: `http://slides.hub.localhost:${port}` })).login, "ada");
  assert.equal(await handed(cookie, { origin: `http://docs.hub.localhost:${port}` }), null);
});
