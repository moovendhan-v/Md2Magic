import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { operationIn } from "../src/lib/api.ts";
import { code } from "../src/lib/code.ts";
import { choicesOf, fromInput } from "../src/lib/fill.ts";
import { misfits } from "../src/lib/fits.ts";
import { samplesOf } from "../src/lib/sample.ts";
import { read } from "../src/lib/source.ts";

test("says what does not fit, and nothing about what does", async () => {
  const { api: a } = await read(readFileSync(new URL("../examples/parcels.yaml", import.meta.url), "utf8"), "yaml");
  // Every example that is made or written fits its own schema.
  for (const o of a.operations) {
    for (const m of o.body?.media ?? []) for (const e of samplesOf(a.root, m, "send")) if (e.value !== "(file)" && m.schema && !m.type.startsWith("multipart")) assert.deepEqual(misfits(a.root, m.schema, e.value, "send"), [], o.id);
    for (const x of o.answers) for (const m of x.media) if (m.schema && /json/.test(m.type)) for (const e of samplesOf(a.root, m, "answer")) assert.deepEqual(misfits(a.root, m.schema, e.value, "answer"), [], `${o.id} ${x.status}`);
  }
  const schema = operationIn(a, "sendParcel").body.media[0].schema;
  assert.deepEqual(misfits(a.root, schema, { weight_g: 40000, to: { kind: "locker", name: "A", phone: "1" } }, "send"), ["weight_g is 40000, and the largest is 30000", "to.locker_id is missing"]);
  assert.deepEqual(misfits(a.root, schema, { weight_g: "1", to: { kind: "door", name: "A", street: "S", postcode: 69001, city: "L", country: "fr" }, labels: { a: 1 } }, "send"), ["weight_g is text, and should be a whole number", "to.postcode is a whole number, and should be text", "to.country is “fr”, which does not fit ^[A-Z]{2}$", "labels.a is a whole number, and should be text"]);
  assert.deepEqual(misfits(a.root, schema, [], "send"), ["The body is a list, and should be an object"]);
  const back = operationIn(a, "getParcel").answers[0].media[0].schema;
  const good = samplesOf(a.root, operationIn(a, "getParcel").answers[0].media[0], "answer")[0].value;
  assert.deepEqual(misfits(a.root, back, { ...good, sent_at: null, more: 1 }, "answer"), []);
  assert.deepEqual(misfits(a.root, back, { ...good, status: "lost", id: null }, "answer"), ["id is null, and the file does not allow that", "status is “lost”, which is not one of “waiting”, “on_the_way”, “delivered”, “returned”"]);
});
test("a pattern that never ends is left out, and a thing in itself has an end", () => {
  assert.deepEqual(misfits({}, { type: "string", pattern: "^(a+)+$" }, `${"a".repeat(40)}!`, "send"), []);
  const root = { components: { schemas: { T: { type: "object", properties: { t: { $ref: "#/components/schemas/T" }, n: { type: "integer" } } } } } };
  assert.deepEqual(misfits(root, { $ref: "#/components/schemas/T" }, { t: { t: { n: "x" } } }, "answer"), ["t.t.n is text, and should be a whole number"]);
  assert.deepEqual(misfits(root, { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/T" }] }, "x", "answer"), []);
  assert.equal(misfits(root, { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/T" }] }, 5, "answer").length, 1);
});
test("what is typed becomes a value of the right kind", () => {
  const v = (schema, text) => fromInput({}, schema, text);
  assert.deepEqual([v({ type: "integer" }, "7"), v({ type: "string" }, "7"), v({ type: "boolean" }, "true"), v({ type: "string" }, "")], [{ value: 7 }, { value: "7" }, { value: true }, undefined]);
  assert.deepEqual(v({ type: "integer" }, "9007199254740993"), { value: "9007199254740993" });
  assert.deepEqual(v({ type: "array", items: { type: "integer" } }, "1, 2"), { value: [1, 2] });
  assert.match(v({ type: "array", items: { type: "integer" } }, "1, x").error, /Number 2/);
  assert.deepEqual(v({ type: "object", properties: { a: {} } }, '{"a":1}'), { value: { a: 1 } });
  assert.ok(v({ type: "object", properties: { a: {} } }, "a").error);
  assert.deepEqual(choicesOf({}, { type: "integer", enum: [1, 2] }), ["1", "2"]);
  assert.deepEqual(v({ type: "integer", enum: [1, 2] }, "2"), { value: 2 });
});
test("Python has four spaces, and texts stay as they are", () => {
  const c = code({ method: "POST", url: "https://x.example", headers: [["A", "two  spaces"]], body: { as: "text", type: "application/json", text: '{"a":{"b":"x  y"}}' } }, "python");
  assert.equal(c, 'import requests\n\nresponse = requests.post(\n    "https://x.example",\n    headers={\n        "A": "two  spaces",\n    },\n    json={\n        "a": {\n            "b": "x  y",\n        },\n    },\n)\nresponse.raise_for_status()\nprint(response.text)');
});
