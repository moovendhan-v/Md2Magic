import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { operationIn, toApi } from "../src/lib/api.ts";
import { code, LANGUAGES } from "../src/lib/code.ts";
import { diff, historyOf, isSame } from "../src/lib/diff.ts";
import { build, inPath, login, pairs, payload, serverUrl, shownRequest } from "../src/lib/request.ts";
import { asText, sampleOf, samplesOf } from "../src/lib/sample.ts";
import { opens, shapeOf } from "../src/lib/shape.ts";
import { fromMarkdown, intoMarkdown, kindOf, kindOfText, lineOf, read } from "../src/lib/source.ts";
import { endpoint, model, overview, partsOf, search, unexplained, usesOf } from "../src/lib/words.ts";

const text = readFileSync(new URL("../examples/parcels.yaml", import.meta.url), "utf8");
const example = async () => (await read(text, "yaml")).api;
const api = (paths, more = {}) => toApi({ openapi: "3.1.0", info: { title: "T", version: "1" }, paths, ...more });
const shape = (s, root = {}) => shapeOf(root, s);

test("reads the example", async () => {
  const a = await example();
  assert.deepEqual([a.title, a.spec, a.operations.length, a.remarks], ["Parcel API", "3.2.0", 12, []]);
  assert.deepEqual(partsOf(a).map((p) => [p.name, p.operations.length]), [["Parcels", 8], ["Places", 1], ["Prices", 2], ["Webhooks", 1]]);
  assert.deepEqual(unexplained(a).map((o) => o.id), ["GET /countries"]);
  assert.equal(operationIn(a, "askPrice").method, "QUERY");
  for (const o of a.operations) { assert.ok(endpoint(a, o).includes(o.path)); for (const [l] of LANGUAGES) assert.ok(code(shownRequest(a, o, "https://x.example"), l)); }
  for (const m of Object.keys(a.models)) assert.ok(model(a, m));
  assert.match(overview(a), /Send parcels, and know/);
  assert.ok(usesOf(a, "Money").some((o) => o.id === "GET /parcels"));
  assert.equal(usesOf(a, "Locker").length, 1);
  assert.equal(search(a, "locker nearby")[0].op.id, "GET /lockers");
  assert.ok(search(a, "weight_g").some((h) => h.model === "NewParcel"));
});

test("reads Swagger 2.0", async () => {
  const { api: a } = await read(`
swagger: "2.0"
info: { title: Old, version: 1 }
host: api.example.com
basePath: /v2
schemes: [https]
consumes: [application/json]
produces: [application/json, application/xml]
securityDefinitions: { k: { type: apiKey, name: api_key, in: query }, b: { type: basic }, o: { type: oauth2, flow: accessCode, authorizationUrl: "https://x.example/a", tokenUrl: "https://x.example/t", scopes: { r: read } } }
paths:
  /pets:
    get:
      parameters: [{ name: tags, in: query, type: array, items: { type: string }, collectionFormat: multi }, { name: ids, in: query, type: array, items: { type: integer } }, { name: s, in: query, type: array, items: { type: string }, collectionFormat: pipes }]
      responses: { 200: { description: ok, schema: { type: array, items: { $ref: "#/definitions/Pet" } }, examples: { application/json: [{ name: Rex }] } } }
    post:
      parameters: [{ name: body, in: body, required: true, schema: { $ref: "#/definitions/Pet" } }]
      responses: { 201: { description: made } }
  /pets/{id}/photo:
    post:
      consumes: [multipart/form-data]
      parameters: [{ name: id, in: path, required: true, type: integer }, { name: file, in: formData, type: file, required: true }, { name: note, in: formData, type: string }]
      responses: { default: { description: any } }
definitions: { Pet: { type: object, required: [name], properties: { name: { type: string, x-nullable: true }, age: { type: integer, minimum: 0, exclusiveMinimum: true } } } }
`, "yaml");
  const [get, post, photo] = a.operations;
  assert.deepEqual(a.servers.map((s) => s.url), ["https://api.example.com/v2"]);
  assert.deepEqual(get.params.map((p) => pairs(p.name, ["a", "b"], p).map((x) => x.join("=")).join("&")), ["tags=a&tags=b", "ids=a,b", "s=a%7Cb"]);
  assert.deepEqual(get.answers[0].media.map((m) => [m.type, m.examples.length]), [["application/json", 1], ["application/xml", 0]]);
  assert.deepEqual([post.body.required, post.body.media[0].type], [true, "application/json"]);
  assert.equal(photo.body.media[0].type, "multipart/form-data");
  assert.equal(shapeOf(a.root, photo.body.media[0].schema).props[0].required, true);
  assert.deepEqual(a.schemes.map((s) => [s.type, s.scheme, s.flows[0]?.kind]), [["apiKey", undefined, undefined], ["http", "basic", undefined], ["oauth2", undefined, "authorizationCode"]]);
  const pet = shapeOf(a.root, a.models.Pet);
  assert.deepEqual([shape(pet.props[0].schema).nullable, shape(pet.props[1].schema).rules], [true, ["more than 0"]]);
});

test("writes parameters like the tables of OpenAPI", () => {
  const list = ["blue", "black", "brown"], obj = { R: 100, G: 200, B: 150 };
  const q = (v, style, explode) => pairs("color", v, { style, explode }).map((x) => x.join("=")).join("&");
  assert.equal(q("", "form", false), "color=");
  assert.equal(q("blue", "form", true), "color=blue");
  assert.equal(q(list, "form", false), "color=blue,black,brown");
  assert.equal(q(list, "form", true), "color=blue&color=black&color=brown");
  assert.equal(q(obj, "form", false), "color=R,100,G,200,B,150");
  assert.equal(q(obj, "form", true), "R=100&G=200&B=150");
  assert.equal(q(list, "spaceDelimited", false), "color=blue%20black%20brown");
  assert.equal(q(list, "pipeDelimited", false), "color=blue%7Cblack%7Cbrown");
  assert.equal(q(obj, "deepObject", true), "color[R]=100&color[G]=200&color[B]=150");
  const p = (v, style, explode) => inPath("color", v, { style, explode });
  assert.equal(p("blue", "matrix", false), ";color=blue");
  assert.equal(p(list, "matrix", false), ";color=blue,black,brown");
  assert.equal(p(list, "matrix", true), ";color=blue;color=black;color=brown");
  assert.equal(p(obj, "matrix", false), ";color=R,100,G,200,B,150");
  assert.equal(p(obj, "matrix", true), ";R=100;G=200;B=150");
  assert.equal(p("blue", "label", false), ".blue");
  assert.equal(p(list, "label", false), ".blue,black,brown");
  assert.equal(p(list, "label", true), ".blue.black.brown");
  assert.equal(p(obj, "label", true), ".R=100.G=200.B=150");
  assert.equal(p(list, "simple", true), "blue,black,brown");
  assert.equal(p(obj, "simple", false), "R,100,G,200,B,150");
  assert.equal(p(obj, "simple", true), "R=100,G=200,B=150");
  assert.equal(p("../a b/c", "simple", false), "..%2Fa%20b%2Fc");
  assert.deepEqual(pairs("f", "a/b&c?d", { reserved: true }), [["f", "a/b&c?d"]]);
  assert.deepEqual(pairs("f", { a: 1 }, { content: "application/json" }), [["f", "%7B%22a%22%3A1%7D"]]);
});

test("builds a request", () => {
  const a = api({ "/a/{id}": { get: { security: [{ k: [], c: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, { name: "X-A", in: "header", schema: { type: "array" } }, { name: "c", in: "cookie", schema: { type: "string" } }, { name: "Authorization", in: "header", schema: { type: "string" } }], responses: {} } } }, { components: { securitySchemes: { k: { type: "apiKey", in: "query", name: "key" }, c: { type: "http", scheme: "basic" } } } });
  const [o] = a.operations;
  const [id, xa, c, au] = o.params;
  const r = build(o, { server: "https://x.example", params: new Map([[id, "1/2"], [xa, ["a", "b\r\nEvil: 1"]], [c, "v"], [au, "no"]]), login: login(a.schemes, o.needs[0], { k: "s&t", c: "ä:b" }) });
  assert.deepEqual(r, { method: "GET", url: "https://x.example/a/1%2F2?key=s%26t", headers: [["Authorization", "Basic w6Q6Yg=="], ["X-A", "a,b Evil: 1"], ["Cookie", "c=v"]], body: undefined });
  assert.equal(serverUrl({ url: "https://{a}.x/{b}/", variables: { a: { default: "eu" }, b: { default: "v1" } } }, { b: "v2" }), "https://eu.x/v2");
  assert.equal(serverUrl({ url: "/v1", variables: {} }, {}, "https://x.example/docs/openapi.json"), "https://x.example/v1");
});

test("a schema in words", () => {
  assert.deepEqual(shape({ type: "string", minLength: 1, maxLength: 40 }).rules, ["1 to 40 characters"]);
  assert.deepEqual(shape({ type: "integer", exclusiveMinimum: 0, maximum: 5 }).rules, ["more than 0", "at most 5"]);
  assert.deepEqual([shape({ type: ["string", "null"] }).nullable, shape({ type: ["string", "integer"] }).type], [true, "text or whole number"]);
  assert.equal(shape({ enum: ["a", null] }).nullable, true);
  assert.deepEqual([shape({}).kind, shape(true).kind, shape(false).kind, shape({ type: "object", additionalProperties: false }).extra], ["any", "any", "nothing", undefined]);
  const values = shape({ oneOf: [{ const: 1, title: "Small", description: "Fits a letterbox" }, { const: 2 }, { type: "null" }] });
  assert.deepEqual([values.type, values.nullable, values.groups.length, values.values], ["whole number", true, 0, [{ value: 1, note: "Small: Fits a letterbox" }, { value: 2, note: undefined }]]);
  const root = { components: { schemas: { A: { type: "object", required: ["x"], properties: { x: { type: "string" } } }, B: { type: "object", properties: { y: { type: "integer" } } } } } };
  const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
  const all = shape({ allOf: [ref("A"), ref("B"), { required: ["y"], properties: { x: { maxLength: 3 } } }] }, root);
  assert.deepEqual(all.props.map((p) => [p.name, p.required, shapeOf(root, p.schema).rules]), [["x", true, ["at most 3 characters"]], ["y", true, []]]);
  const maybe = shape({ oneOf: [ref("A"), { type: "null" }], description: "Mine" }, root);
  assert.deepEqual([maybe.type, maybe.nullable, maybe.note, maybe.props.length, maybe.groups.length], ["A", true, "Mine", 1, 0]);
  assert.equal(shape({ type: "array", items: ref("A") }, root).type, "list of A");
  assert.deepEqual(shape({ ...ref("A"), description: "Beside" }, root).note, "Beside");
  const depends = shape({ type: "object", properties: { kind: {} }, if: { properties: { kind: { const: "x" } } }, then: { required: ["a"] } }).groups[0];
  assert.deepEqual([depends.how, depends.choices.map((c) => c.label)], ["depends", ["When kind is “x”"]]);
});

test("things that contain themselves have an end", () => {
  const root = { components: { schemas: { Tree: { type: "object", required: ["kids"], properties: { name: { type: "string" }, kids: { type: "array", items: { $ref: "#/components/schemas/Tree" } }, up: { $ref: "#/components/schemas/Tree" } } }, L: { type: "array", items: { $ref: "#/components/schemas/L" } }, S: { $ref: "#/components/schemas/S" }, C: { allOf: [{ $ref: "#/components/schemas/C" }] }, O: { oneOf: [{ $ref: "#/components/schemas/O" }, { type: "string" }] } } } };
  const s = (n) => ({ $ref: `#/components/schemas/${n}` });
  assert.deepEqual(sampleOf(root, s("Tree"), "send"), { name: "name", kids: [] });
  for (const n of ["L", "S", "C", "O"]) { shapeOf(root, s(n)); opens(root, shapeOf(root, s(n))); sampleOf(root, s(n), "send"); }
  const a = toApi({ openapi: "3.0.0", info: {}, paths: { "/t": { post: { requestBody: { content: { "application/json": { schema: s("Tree") } } }, responses: {} } } }, ...root });
  assert.match(endpoint(a, a.operations[0]), /the same as above/);
  assert.ok(isSame(diff(a, a)));
  for (const n of Object.keys(root.components.schemas)) model(a, n);
});

test("examples fit the schema", async () => {
  assert.equal(sampleOf({}, { type: "integer", minimum: 100 }, "send"), 100);
  assert.equal(sampleOf({}, { type: "number", exclusiveMaximum: 1, multipleOf: 0.5 }, "send"), 0.5);
  assert.equal(sampleOf({}, { type: "string", minLength: 12 }, "send").length >= 12, true);
  assert.deepEqual(sampleOf({}, { type: "object", properties: { a: { type: "string", readOnly: true }, b: { type: "string", writeOnly: true } } }, "send"), { b: "b" });
  const a = await example();
  const send = operationIn(a, "sendParcel");
  assert.deepEqual(samplesOf(a.root, send.body.media[0], "send").map((e) => e.name), ["To a door", "To a locker"]);
  const back = samplesOf(a.root, send.answers[0].media[0], "answer")[0].value;
  assert.deepEqual([back.id, back.to.kind, back.price], ["P-204117", "door", { cents: 890, currency: "EUR" }]);
  assert.match(asText(a.root, operationIn(a, "followParcel").answers[0].media[0], samplesOf(a.root, operationIn(a, "followParcel").answers[0].media[0], "answer")[0].value), /^id: 41\nevent: moved\ndata: \{"status"/);
  const xml = { type: "application/xml", schema: { type: "object", xml: { name: "pet" }, properties: { id: { type: "integer", xml: { attribute: true } }, tags: { type: "array", xml: { wrapped: true }, items: { type: "string", xml: { name: "tag" } } } } }, examples: [], parts: {} };
  assert.equal(asText({}, xml, { id: 1, tags: ["a<", "b"] }), '<?xml version="1.0" encoding="UTF-8"?>\n<pet id="1">\n  <tags>\n    <tag>a&lt;</tag>\n    <tag>b</tag>\n  </tags>\n</pet>');
});

test("code can't be broken by what is in a value", () => {
  const evil = `it's "x" $(id) \`id\` #{1} \\ \n`;
  const r = { method: "POST", url: "https://x.example/a?b='c", headers: [["Content-Type", "application/json"], ["X", "a'b"]], body: { as: "text", type: "application/json", text: JSON.stringify({ a: evil, "b-c": [true, null, 1.5], __proto__x: 1 }) } };
  assert.match(code(r, "curl"), /'https:\/\/x\.example\/a\?b='\\''c'/);
  const js = code(r, "js");
  const sent = {};
  new Function("fetch", `return (async () => { ${js} })()`)(async (u, o) => { Object.assign(sent, { u, o }); return { ok: true, text: async () => "", json: async () => ({}) }; });
  assert.deepEqual([sent.u, JSON.parse(sent.o.body).a], [r.url, evil]);
  assert.match(code(r, "ruby"), /\\#\{1\}/);
  assert.match(code(r, "python"), /True,\n\s+None,\n\s+1\.5/);
  const form = payload({}, { type: "application/x-www-form-urlencoded", examples: [], parts: {} }, { a: "1 2", l: ["x", "y"] });
  assert.deepEqual(form, { as: "form", fields: [["a", "1 2"], ["l", "x"], ["l", "y"]] });
});

test("Markdown, mistakes and files", async () => {
  const md = "# Us\n\n```js\na: 1\n```\n\n````openapi\nopenapi: 3.1.0\ninfo: { title: In here, version: '1' }\npaths:\n  /a: {get: {responses: {}}\n````\nmore";
  assert.equal(fromMarkdown(md).found, true);
  const bad = await read(md, "md");
  assert.ok(bad.problems[0].line >= 11 && bad.problems[0].line <= 12, JSON.stringify(bad.problems));
  assert.equal(fromMarkdown(intoMarkdown(md, "openapi: 3.0.0")).spec.trim(), "openapi: 3.0.0");
  assert.match((await read("a: 1", "yaml")).problems[0].message, /not an API/);
  assert.match((await read('{"openapi": "3.0.0",\n "info": }', "json")).problems[0].message, /not JSON/);
  assert.equal((await read('{"openapi": "3.0.0",\n "a": [1, {}, []],\n "info": }', "json")).problems[0].line, 3);
  assert.equal((await read("", "yaml")).problems.length, 1);
  assert.deepEqual([kindOf("a/b.JSON"), kindOf("x.yml"), kindOf("r.md"), kindOfText(' {"a":1}'), kindOfText("```openapi"), kindOfText("openapi: 3")], ["json", "yaml", "md", "json", "md", "yaml"]);
});

test("an API in several files", async () => {
  const files = { "paths/a.yaml": "get: { responses: { '200': { description: ok, content: { application/json: { schema: { $ref: '../models/all.yaml#/Pet' } } } } } }", "models/all.yaml": "Pet: { type: object, properties: { own: { $ref: '#/Owner' }, tree: { $ref: ./tree.json } } }\nOwner: { type: string, maxLength: 3 }", "models/tree.json": '{"type":"object","properties":{"up":{"$ref":"tree.json"},"pet":{"$ref":"all.yaml#/Pet"}}}' };
  const asked = [];
  const { api: a } = await read("openapi: 3.0.3\ninfo: { title: M, version: '1' }\npaths: { /a: { $ref: paths/a.yaml }, /b: { $ref: gone.yaml } }", "yaml", async (p) => { asked.push(p); if (!files[p]) throw new Error("It is not there."); return files[p]; });
  assert.deepEqual(asked.sort(), ["gone.yaml", "models/all.yaml", "models/tree.json", "paths/a.yaml"]);
  const s = shapeOf(a.root, a.operations[0].answers[0].media[0].schema);
  assert.deepEqual(s.props.map((p) => shapeOf(a.root, p.schema).type), ["text", "tree"]);
  assert.match(a.remarks[0], /gone\.yaml can't be read/);
  assert.match((await read("openapi: 3.0.3\ninfo: {}\npaths: { /a: { $ref: a.yaml } }", "yaml")).api.remarks[0], /belongs to this API/);
});

test("finds what is not right", () => {
  const a = api({ "/a/{id}": { get: { operationId: "x", security: [{ nope: [] }], responses: { 200: { $ref: "#/components/responses/No" } } }, post: { operationId: "x", responses: {} } } });
  assert.equal(a.remarks.length, 5);
  assert.equal(a.operations[0].params[0].name, "id");
});

test("says what can break", () => {
  const schema = (props, required = []) => ({ type: "object", required, properties: props });
  const one = (o, more) => api({ "/a/{x}": { post: { parameters: [{ name: "x", in: "path", required: true, schema: { type: "string" } }], ...o } } }, more);
  const json = (s) => ({ content: { "application/json": { schema: s } } });
  const was = one({ parameters: [{ name: "x", in: "path", required: true, schema: { type: "string" } }, { name: "q", in: "query", schema: { type: "string" } }], requestBody: json(schema({ a: { type: "string" }, k: { type: "string", enum: ["1", "2"] }, n: { type: "string", maxLength: 9 } })), responses: { 200: { description: "", ...json(schema({ r: { type: "string" }, s: { type: "string", enum: ["1"] }, t: { type: "integer" } }, ["r", "s", "t"])) }, 201: { description: "" } } });
  const is = api({ "/a/{y}": { post: { parameters: [{ name: "y", in: "path", required: true, schema: { type: "string" } }, { name: "z", in: "query", required: true, schema: { type: "string" } }], requestBody: json(schema({ a: { type: "string" }, k: { type: "string", enum: ["1"] }, n: { type: "string", maxLength: 5 }, b: { type: "string" } }, ["a", "b"])), responses: { 200: { description: "", ...json(schema({ s: { type: "string", enum: ["1", "3"] }, t: { type: ["integer", "null"] } }, ["s"])) } } } }, "/new": { get: { responses: {} } } });
  const d = diff(was, is);
  assert.deepEqual(d.count, { added: 1, removed: 0, changed: 1 });
  const risks = d.risks.map((r) => r.what);
  for (const w of ["The query value z is new, and has to be sent", "The query value q is not known any more", "b is new, and has to be sent", "a has to be sent now", "k can't be 2 any more", "n has narrower limits", "r is gone from the answer", "s can be 3 in the answer now", "t may be missing in the answer now", "t can be null in the answer now", "It does not answer 201 any more"]) assert.ok(risks.includes(w), `${w}\n${risks.join("\n")}`);
  assert.equal(risks.length, 11);
  assert.deepEqual(diff(is, was).risks.filter((r) => r.op === "GET /new").map((r) => r.what), ["It is gone"]);
  // What is only more is no risk.
  const more = one({ responses: { 200: { description: "", ...json(schema({ r: { type: "string" } }, ["r"])) } } });
  const most = one({ parameters: [{ name: "x", in: "path", required: true, schema: { type: "string" } }, { name: "o", in: "query", schema: { type: "string" } }], responses: { 200: { description: "", ...json(schema({ r: { type: "string" }, extra: { type: "string" } }, ["r"])) } } });
  assert.deepEqual(diff(more, most).risks, []);
  const h = historyOf([{ version: 1, api: was }, { version: 2, api: is, diff: d }], "POST /a/{y}");
  assert.deepEqual(h.map((x) => [x.version, x.change.kind]), [[2, "changed"], [1, "added"]]);
});

test("one kind becomes several, and a limit behind a $ref", () => {
  const door = { type: "object", required: ["street"], properties: { street: { type: "string" } } };
  const with_ = (to, max) => api({ "/p": { post: { requestBody: { content: { "application/json": { schema: { type: "object", properties: { to, w: { $ref: "#/components/schemas/W" } } } } } }, responses: { 200: { description: "", content: { "application/json": { schema: { type: "object", properties: { to } } } } } } } } }, { components: { schemas: { W: { type: "integer", maximum: max } } } });
  const [a, b] = [with_(door, 50), with_({ oneOf: [{ ...door, title: "Door" }, { title: "Locker", type: "object", properties: { id: { type: "string" } } }] }, 30)];
  assert.deepEqual(diff(a, b).risks.map((r) => r.what), ["w has narrower limits", "An answer can be of a new kind, to (Locker)"]);
  assert.deepEqual(diff(b, a).risks.map((r) => r.what), ["to (Locker) is not known any more"]);
});

test("text from somebody else can't do harm", async () => {
  const { api: a } = await read(JSON.stringify({ openapi: "3.1.0", info: { title: "x", contact: { url: "javascript:alert(1)" } }, externalDocs: { url: "javascript:1" }, paths: { "/a": { get: { externalDocs: { url: "data:x" }, responses: {} } } }, components: { schemas: JSON.parse('{"__proto__": {"type": "string"}, "constructor": {"type": "object", "properties": {"toString": {"type": "string"}}}}') } }), "json");
  assert.deepEqual([a.contact.url, a.more, a.operations[0].more], [undefined, undefined, undefined]);
  assert.equal({}.type, undefined);
  assert.equal(shapeOf(a.root, { $ref: "#/toString" }).kind, "any");
  shapeOf(a.root, a.models.constructor);
  const bomb = `openapi: 3.0.0\na: &a [1,1,1,1,1,1,1,1,1]\n${"bcdefghi".split("").map((c, i) => `${c}: &${c} [${Array(9).fill(`*${"abcdefgh"[i]}`)}]`).join("\n")}`;
  assert.equal((await read(bomb, "yaml")).problems.length, 1);
});

test("finds the line where something is written", () => {
  const text = ["openapi: 3.1.0", "paths:", "  /a:", "    get: {}", "  /a/{id}:", "    get: {}", "    delete: {}", "components:", "  schemas:", "    A: {}"].join("\n");
  assert.equal(lineOf(text, { method: "DELETE", path: "/a/{id}" }), 7);
  // A method that is not under its path belongs to the next one.
  assert.equal(lineOf(text, { method: "DELETE", path: "/a" }), 3);
  assert.equal(lineOf(text, { model: "A" }), 10);
  assert.equal(lineOf(text, { model: "B" }), undefined);
  assert.equal(lineOf(JSON.stringify({ paths: { "/a": { get: {} } } }, null, 2), { method: "GET", path: "/a" }), 4);
});
