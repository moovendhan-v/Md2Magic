import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf } from "../../web/src/lib/canvas.ts";
import { MOST_STEPS } from "../../web/src/lib/from-code/flows.ts";
import { fromCode } from "../../web/src/lib/from-code/index.ts";
import { looksSecret, prose, singular } from "../../web/src/lib/from-code/words.ts";

/** The files hold `<CANARY_…>` where a secret would be. A word that looks like one is put there only now, so that no tool finds secrets in this repository. */
const file = (name) => ({ name, text: readFileSync(new URL(`./from-code/${name}`, import.meta.url), "utf8").replace(/<CANARY_(\w+)>/g, (_, of) => `${of[0]}-S3cret-Canary-${of.length}`) });
const paste = (value, name = "Pasted text") => ({ name, text: typeof value === "string" ? value : JSON.stringify(value) });

/** md2arch's own parser, from its repository, where that is checked out. */
const ARCH = new URL("../../../products/arch/src/domain/dsl/parse.ts", import.meta.url);
const real = existsSync(ARCH)
  ? await (async () => {
      const { build } = await import("esbuild");
      const out = await build({ entryPoints: [ARCH.pathname], bundle: true, write: false, format: "esm" });
      return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
    })()
  : null;

/** Reads the page as the apps do. Every line of a diagram has to be understood, and every call has to be in the file. */
async function told(source, choose) {
  const { files, flows, page: first, pageWith } = await fromCode([source]);
  const page = choose ? pageWith(new Set(flows.filter((f) => choose(f.title)).map((f) => f.key))) : first;
  if (!page) return { files, flows, page, drawn: {} };
  const calls = new Set([...page.matchAll(/^\| `([A-Z]+ [^`]+)` \|/gm)].map((m) => m[1]));
  const drawn = {};
  for (const topic of canvasOf({ text: page, app: "docs", path: "page.md" }).topics) {
    const [, source_] = /```md2arch\n([\s\S]*?)\n```/.exec(topic.raw) ?? [];
    if (!source_) continue;
    const steps = [];
    for (const line of source_.split("\n").slice(1)) {
      if (!line || /^\w+ "[^"]+" \[icon: \w+\]$/.test(line)) continue;
      const m = /^(\d+)\. (client -> api|api --> client|api --> receiver) : ([^"#[\]]+)$/.exec(line);
      assert.ok(m, `md2arch cannot read: ${line}`);
      if (m[2] === "client -> api") assert.ok(calls.has(m[3]), `invented: ${m[3]}`);
      if (m[2] !== "api --> client") assert.equal(steps.push(m[2] === "client -> api" ? m[3] : `<- ${m[3]}`), Number(m[1]));
    }
    assert.ok(steps.length >= 1 && steps.length <= MOST_STEPS);
    assert.equal(topic.raw.match(/^@note \d+: \S/gm).length, steps.length);
    assert.match(topic.raw, /^@summary: \S/m);
    if (real) {
      const { diagram, problems } = real.parse(source_);
      assert.deepEqual(problems, []);
      assert.equal(diagram.kind, "sequence");
      assert.ok(diagram.nodes.every((n) => n.icon));
    }
    drawn[topic.title] = steps;
  }
  // The shell can read the examples. Nothing in them is run.
  for (const [, code] of page.matchAll(/```sh\n([\s\S]*?)\n```/g)) execFileSync("bash", ["-n"], { input: code });
  return { files, flows, page, drawn };
}

test("an API with links: sign in, what is needed first, the links in their order, and the callback", async () => {
  const d = await told(file("shop.openapi.yml"));
  assert.deepEqual(d.files, [{ name: "shop.openapi.yml", is: "OpenAPI, 10 calls" }]);
  assert.deepEqual(d.drawn, {
    "Create and check out a cart, and add an item": ["POST /login", "GET /books", "POST /carts", "POST /carts/{cartId}/items", "POST /carts/{cartId}/checkout", "POST /orders/{orderId}/pay", "<- Payment done", "POST /orders/{orderId}/cancel"],
    "Find and read a book": ["GET /books", "GET /books/{bookId}"],
    "What the API sends to you": ["<- Book sold out"],
  });
  assert.match(d.page, /^# Bookshop API\n\nSell books from your own website\. Customers fill a cart, check out and pay\.$/m);
  assert.match(d.page, /^@summary: 7 calls, and 1 message from the API\. The links in the file give this order\.$/m);
  assert.match(d.page, /^@note 4: Put a book into the cart\. Send the cart id from step 3 and one book id from step 2\.$/m);
  assert.match(d.page, /^@note 7: .*sent as callback_url\.$/m);
  assert.match(d.page, /You get the token from `POST \/login`, in the field `access_token` of the answer\./);
  assert.match(d.page, /^export API="https:\/\/eu\.bookshop\.example\/v2"$/m);
  // Numbers from an earlier answer stand without quotes, and the example of an id is not used.
  assert.match(d.page, /"bookId": \$BOOK_ID,\n {2}"copies": 2\n/);
  assert.match(d.page, /-H "X-Shop-Key: \$X_SHOP_KEY"/);
  assert.match(d.page, /\| `GET \/old-orders` \| List orders of the old shop \(deprecated\) \|/);
  assert.match(d.page, /^- 2 of 10 calls\./m);
});

test("an API without links: life cycles, and ids that another call needs", async () => {
  const d = await told(file("projects.openapi.json"));
  assert.deepEqual(d.drawn, {
    "Create, change, publish, archive and delete a project": ["POST /projects", "GET /projects/{id}", "PATCH /projects/{id}", "POST /projects/{id}/publish", "POST /tasks", "POST /projects/{id}/archive", "DELETE /projects/{id}"],
    "Create, read and change a task": ["GET /projects", "POST /tasks", "GET /tasks/{taskId}", "PUT /tasks/{taskId}"],
    "Find and read a project": ["GET /projects", "GET /projects/{id}"],
  });
  assert.match(d.page, /# Keep "data\.id" of the answer as PROJECT_ID/);
  assert.match(d.page, /The file says nothing about signing in\./);
  assert.match(d.page, /"name": "Garden",\n {2}"apiKey": "\$API_KEY"\n/);
  // Only the flows that somebody chose.
  const one = await told(file("projects.openapi.json"), (title) => title.includes("task"));
  assert.deepEqual(Object.keys(one.drawn), ["Create, read and change a task"]);
  assert.match(one.page, /^- 2 more flows: Create, change, publish, archive and delete a project and Find and read a project\.$/m);
  const none = await told(file("projects.openapi.json"), () => false);
  assert.deepEqual(none.drawn, {});
  assert.match(none.page, /## All calls/);
});

test("Swagger 2: bodies, forms, keys and Basic", async () => {
  const d = await told(file("library.swagger.yml"));
  assert.deepEqual(d.files[0].is, "Swagger, 5 calls");
  assert.deepEqual(d.drawn["Create and return a loan"], ["POST /members", "POST /loans", "POST /loans/{loanId}/return"]);
  assert.match(d.page, /-H "X-Library-Key: \$TOKEN"/);
  assert.match(d.page, /-X DELETE "\$API\/members\/\$MEMBER_ID" \\\n {2}-u "\$LOGIN:\$PASSWORD"/);
  assert.match(d.page, /--data-urlencode "memberId=\$MEMBER_ID" \\\n {2}--data-urlencode "until=2026-01-31"/);
  assert.match(d.page, /^export API="https:\/\/library\.example\/v1"$/m);
});

test("no secret from an API's file gets into the page, or into a message about it", async () => {
  const all = ["shop.openapi.yml", "projects.openapi.json", "library.swagger.yml", "broken.openapi.yml"].map(file);
  assert.ok(all.every((f) => /canary/i.test(f.text)));
  const { files, flows, page } = await fromCode(all);
  assert.equal(files.filter((f) => f.is).length, 3);
  assert.doesNotMatch(JSON.stringify([files, flows, page]), /canary|s3cret|real\.person|internal\.|ops@|4711/i);
  assert.match(files[3].wrong, /^Line \d: /);
  // Beside others, each API says its name.
  assert.match(page, /^# From code$/m);
  assert.match(page, /^## Bookshop API: how to sign in$/m);
  // A secret in every place where text comes from.
  const bad = ["gh", "p_", "a1B2".repeat(9)].join("");
  const evil = await fromCode([paste({
    openapi: "3.0.0", info: { title: `Shop ${bad}`, description: `Fine. Your token is ${bad}. Use the key \`demo\`. Fine too.` }, servers: [{ url: `https://x.example/${bad}` }],
    components: { securitySchemes: { k: { type: "apiKey", in: "header", name: "X-Key" } } }, security: [{ k: [] }],
    paths: { "/a": { post: { summary: `Make ${bad}`, tags: [bad], requestBody: { content: { "application/json": { example: { note: bad, when: "x" }, schema: { properties: { note: { type: "string", default: bad }, when: { enum: [bad] }, plain: { const: bad } } } } } }, responses: { 201: { content: { "application/json": { schema: { properties: { id: { example: bad } } } } } } } } }, [`/a/{id}/${bad}`]: { post: {} }, "/a/{id}": { get: {} } },
  })]);
  assert.ok(evil.page);
  assert.doesNotMatch(evil.page, /a1B2|demo/);
  assert.match(evil.page, /^Fine\. Fine too\.$/m);
});

test("text from an API's file stays text", async () => {
  const odd = '<img src=x onerror=alert(1)> ```\n## "x" | [a](javascript:1) $(id) `id` \\';
  const d = await told(paste({
    openapi: "3.1.0", info: { title: odd, description: odd }, webhooks: { [odd]: { post: { summary: odd } } },
    paths: {
      "/things": { post: { summary: odd, tags: [odd], operationId: odd, requestBody: { content: { "application/json": { schema: { properties: { [odd]: {}, kind: { enum: ["$(id)"] }, size: { example: '"; id; "' } } } } } }, responses: { 201: { content: { "application/json": { schema: { properties: { id: {} } } } } } } } },
      '/things/{id}/$(id)`"': { get: { parameters: [{ name: '$(id)"', in: "query", required: true, example: '"$(id)' }, { name: "X-A\nB", in: "header", required: true, schema: { default: "$(id)" } }], responses: {} } },
      "/things/{id}": { delete: { responses: {} } },
    },
  }));
  assert.ok(Object.keys(d.drawn).length > 1);
  assert.doesNotMatch(d.page, /<img|\$\(id|javascript:|onerror=/);
});

test("references in a circle, to nowhere and to other places", async () => {
  const start = Date.now();
  const { page, files } = await told(paste({
    openapi: "3.0.0", info: { title: "Round" },
    paths: {
      "/nodes": { post: { requestBody: { $ref: "#/components/requestBodies/Node" }, responses: { 201: { content: { "application/json": { schema: { $ref: "#/components/schemas/Node" } } } } } } },
      "/nodes/{nodeId}": { $ref: "#/components/pathItems/Node" },
      "/other": { $ref: "https://example.com/other.yaml" },
      "/gone": { get: { parameters: [{ $ref: "#/components/parameters/gone" }], responses: { 200: { $ref: "other.yaml#/x" } } } },
      "/loop": { $ref: "#/paths/~1loop" },
    },
    components: {
      requestBodies: { Node: { content: { "application/json": { schema: { $ref: "#/components/schemas/Node" } } } } },
      pathItems: { Node: { get: {}, delete: {} } },
      schemas: {
        Node: { allOf: [{ $ref: "#/components/schemas/Node" }, { $ref: "#/components/schemas/Base" }], properties: { next: { $ref: "#/components/schemas/Node" }, all: { type: "array", items: { $ref: "#/components/schemas/Node" } }, self: { $ref: "#/components/schemas/Self" } } },
        Base: { required: ["name", "next"], properties: { id: { type: "string" }, name: { type: "string" } } },
        Self: { $ref: "#/components/schemas/Self" },
      },
    },
  }));
  assert.equal(files[0].is, "OpenAPI, 4 calls");
  assert.match(page, /^## Create, read and delete a node$/m);
  assert.match(page, /^- 2 references to other files or addresses, which are not followed\.$/m);
  assert.match(page, /^- 1 reference to something that is not in the file\.$/m);
  // Each schema has the next one twice, thirty deep.
  const schemas = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`S${i}`, { allOf: [{ $ref: `#/components/schemas/S${i + 1}` }, { $ref: `#/components/schemas/S${i + 1}` }], properties: { a: { $ref: `#/components/schemas/S${i + 1}` }, b: { $ref: `#/components/schemas/S${i + 1}` } } }]));
  await told(paste({ openapi: "3.0.0", paths: { "/s": { post: { requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/S0" } } } }, responses: { 200: { content: { "application/json": { schema: { $ref: "#/components/schemas/S0" } } } } } } } }, components: { schemas } }));
  assert.ok(Date.now() - start < 3000);
});

test("an API with hundreds of calls stays readable, and says what is left out", async () => {
  const paths = {};
  for (let i = 0; i < 160; i++) {
    const name = `thing${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}q`;
    const schema = { properties: { id: { type: "integer" }, title: { type: "string" } } };
    const json = { content: { "application/json": { schema } } };
    paths[`/${name}s`] = { get: { tags: [name], responses: { 200: json } }, post: { tags: [name], requestBody: json, responses: { 201: json } } };
    paths[`/${name}s/{id}`] = { get: { tags: [name], responses: { 200: json } }, delete: { tags: [name], responses: {} } };
  }
  const start = Date.now();
  const d = await told(paste({ openapi: "3.0.0", info: { title: "Large" }, paths }));
  assert.ok(Date.now() - start < 5000);
  assert.equal(d.files[0].is, "OpenAPI, 640 calls");
  assert.equal(Object.keys(d.drawn).length, 6);
  assert.equal(d.flows.length, 12);
  assert.match(d.page, /^- 40 calls that are not in the table either, because it ends after 600\.$/m);
  assert.ok(d.page.length < 120_000);
});

test("signing up and in, OAuth, and calls that are named after what they do", async () => {
  const token = { content: { "application/json": { schema: { properties: { data: { type: "object", properties: { accessToken: { type: "string" } } } } } } } };
  const order = { content: { "application/json": { schema: { properties: { orderId: { type: "string" } } } } } };
  const d = await told(paste({
    openapi: "3.0.0", info: { title: "Names" }, security: [{ o: ["a"] }],
    components: { securitySchemes: { o: { type: "oauth2", flows: { clientCredentials: { tokenUrl: ["https://me:", "pw@auth.example/token"].join(""), scopes: {} } } } } },
    paths: {
      "/auth/register": { post: { security: [], responses: {} } }, "/auth/refresh": { post: { responses: { 200: token } } }, "/auth/login": { post: { security: [], responses: { 200: token } } }, "/auth/logout": { post: { responses: {} } }, "/me": { get: { responses: {} } },
      "/createOrder": { post: { operationId: "createOrder", responses: { 200: order } } },
      "/getOrder": { get: { operationId: "getOrder", parameters: [{ name: "orderId", in: "query", required: true, schema: { type: "string" } }], responses: {} } },
      "/cancelOrder": { post: { operationId: "cancelOrder", requestBody: { content: { "application/json": { schema: { properties: { orderId: { type: "string" } } } } } }, responses: {} } },
    },
  }));
  assert.deepEqual(d.drawn["Sign up, sign in, read who you are, renew the token and sign out"], ["POST /auth/register", "POST /auth/login", "GET /me", "POST /auth/refresh", "POST /auth/logout"]);
  const orders = Object.values(d.drawn).find((s) => s.includes("POST /createOrder"));
  assert.deepEqual(orders.slice(0, 3), ["POST /auth/login", "POST /createOrder", "GET /getOrder"]);
  assert.match(d.page, /"\$API\/getOrder\?orderId=\$ORDER_ID"/);
  // Of an address, only the place is shown.
  assert.match(d.page, /https:\/\/auth\.example\/token/);
  assert.doesNotMatch(d.page, /me:pw/);
});

test("what is no API that can be read says so", async () => {
  const wrong = async (value) => (await fromCode([paste(value)])).files[0].wrong;
  assert.match(await wrong({ openapi: "4.0.0", paths: {} }), /version/);
  assert.match(await wrong({ swagger: "1.2", info: {} }), /version/);
  assert.match(await wrong({ name: "x", version: "1" }), /not a Docker Compose file/);
  assert.match(await wrong('{ "openapi": "3.0.0", "paths": { '), /^Line \d/);
  const empty = await fromCode([paste({ openapi: "3.0.0", info: { title: "x" }, paths: {} })]);
  assert.equal(empty.page, undefined);
  // Strange values in every place do no harm.
  for (const x of [null, 1, "x", [], [null], {}]) await told(paste({ openapi: 3, info: x, servers: x, security: x, tags: x, components: { schemas: x, securitySchemes: x }, webhooks: x, paths: { "/a": x, "/b/{c}": { parameters: x, post: { summary: x, operationId: x, tags: x, parameters: x, requestBody: x, responses: x, callbacks: x, security: x } }, "/__proto__/{constructor}": { get: { responses: { 200: { content: x, links: x } } } } } }));
});

test("words", () => {
  assert.deepEqual(["orders", "addresses", "categories", "boxes", "status", "people", "bus", "cases"].map(singular), ["order", "address", "category", "box", "status", "person", "bus", "case"]);
  assert.equal(prose("# Title\n\nSee [the guide](https://x.example/a). More at https://x.example. It's <b>good</b>."), "See the guide. It's good.");
  assert.ok(looksSecret("4f3c".repeat(5)) && !looksSecret("2026-01-31T12:00:00Z") && !looksSecret("a very ordinary sentence about notifications"));
});
