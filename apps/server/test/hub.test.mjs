import assert from "node:assert/strict";
import http from "node:http";
import { after, before, test } from "node:test";
import { WebSocket } from "ws";
import docsWorker from "../../../products/docs/worker/index.js";
import { createApp } from "../dist/app.js";
import { Config } from "../dist/config.js";
import { cookiesFor, seal, unseal } from "../dist/session.js";

const SECRET = "x".repeat(40);
const started = [];
const listen = (handler) =>
  new Promise((done) => {
    const server = http.createServer(handler).listen(0, "127.0.0.1", () => done(server.address().port));
    started.push(server);
  });

let port, config, revoked = false, app;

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
      if (req.url === "/login/oauth/access_token") return send(200, JSON.parse(body).code === "good" ? { access_token: "tok", scope: "repo" } : { error: "bad" });
      if (revoked || req.headers.authorization !== "Bearer tok") return send(401, { message: "Bad credentials" });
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
    PUBLIC_URL: `http://hub.localhost:${port}`, SESSION_SECRET: SECRET, GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret",
    GITHUB_WEB: `http://127.0.0.1:${github}`, GITHUB_API: `http://127.0.0.1:${github}`,
    DOCS_UPSTREAM: `http://127.0.0.1:${echo}`, SLIDES_UPSTREAM: `http://127.0.0.1:${echo}`, ARCH_UPSTREAM: "http://127.0.0.1:1",
  });
  app = await createApp(config, { logger: false });
  await app.listen(port, "127.0.0.1");
});
after(async () => {
  await app?.close();
  started.forEach((s) => s.close());
});

test("signing in gives one session for the hub and everything below it", async () => {
  const { back, cookie } = await signIn();
  assert.equal(back.headers.location, "/dashboard");
  assert.match(back.headers["set-cookie"][0], /Domain=hub\.localhost; Path=\/; HttpOnly; SameSite=Lax/);
  assert.ok(!cookie.includes("tok"));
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
  const central = `md2magic_session=${seal({ token: "tok", login: "ada", avatar: "a", until }, SECRET)}`;
  const env = { GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "s", SESSION_SECRET: SECRET };
  const me = (cookie) => docsWorker.fetch(new Request("http://docs/api/auth/me", { headers: { cookie } }), env).then((r) => r.json());
  assert.deepEqual((await me(cookiesFor(config.product("docs"), central, config))).user, { login: "ada", avatar: "a" });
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
