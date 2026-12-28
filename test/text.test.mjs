import assert from "node:assert/strict";
import { test } from "node:test";
import { around, fenced, isApi, lineOfPart } from "../src/text.ts";

const NOTE = "# The shop\n\nIntro\n\n## How it *works*\n\nBefore it.\n\n```md2arch\nA -> B\n# no heading\n```\n\n@note 1: First.\n\n### Next\n\n````md\n```dbml\n````\n\n```dbml\nTable a {}\n```\n";
test("what is around a diagram", () => {
  const start = NOTE.split("\n").indexOf("```md2arch");
  assert.deepEqual(around(NOTE, start), { heading: "How it works", before: "Before it.", after: "@note 1: First." });
  assert.deepEqual(around("```md2arch\nA\n```", 0), { before: "", after: "" });
});
test("the line of a block, not of an example in another block", () => {
  assert.equal(lineOfPart(NOTE, "arch", 0), 9);
  assert.equal(NOTE.split("\n")[lineOfPart(NOTE, "db", 0)], "Table a {}");
  assert.equal(lineOfPart(NOTE, "slides", 3), 1);
});
test("a fence is longer than those inside", () => assert.equal(fenced("x", "```a\n```"), "````x\n```a\n```\n````\n"));
test("what is an API", () => {
  for (const yes of ["openapi: 3.1.0", '{\n  "swagger": "2.0"', "# hi\nopenapi: '3.0.3'"]) assert.ok(isApi(yes), yes);
  for (const no of ["name: x", "text: openapi 3", "asyncapi: 3.0.0"]) assert.ok(!isApi(no), no);
});
