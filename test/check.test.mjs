import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { check, written } from "../src/lib/check.ts";
import { iconTest } from "../src/lib/icons.ts";

const KNOWN = [{ id: "cards", needs: { what: "a list with `-`", has: (s) => s.items.length > 0 } }, { id: "cycle" }];
const about = (md) => check(md, KNOWN, (i) => i !== "nothing").filter((n) => n.level === "error").map((n) => `${n.line} ${n.text}`);

test("what is wrong is said with its line and a way out", () => {
  const md = "---\nformat: tal\nmusik: calm\nversion: 9\n---\n# A\n\n@sya Hello\n\n## B\n@use cycel\n- :nothing: One\n\n## C\n@use cards\nText\n\n## D\n```md2arch\ndiagram architecture\nshop \"The shop\" [icon: postgresql]\n1. shop -> table\n```\n@step 2: x\n@show shap: y\n@show The shop: z";
  const got = about(md);
  const has = (start, ...words) => assert.ok(got.some((g) => g.startsWith(start) && words.every((w) => g.includes(w))), `${start} ${words}\n${got.join("\n")}`);
  has("2 ", "`wide`");
  has("3 ", "`music`");
  has("4 ", "version 9");
  has("8 ", "`say`");
  has("11 ", "`cycle`");
  has("12 ", "`nothing`");
  has("15 ", "needs a list");
  has("21 ", "`postgres`");
  has("24 ", "number 2", "It has 1");
  has("25 ", "`shop`");
  assert.equal(got.length, 10, got.join("\n"));
  assert.match(written("f.md", check(md, KNOWN)), /^f\.md:2: error: /);
});
test("a block without an end, and settings without an end", () => {
  assert.ok(about("# A\n```ts\nx").some((t) => t.startsWith("2 ")));
  assert.ok(about("---\ntitle: A\n# B").some((t) => t.startsWith("1 ")));
  assert.ok(about("").length);
});
test("two things in one scene, and too much of one", () => {
  assert.match(about("# A\n## B\n- One\n\n| a | b |\n|--|--|\n| 1 | 2 |").join(), /a list and a table/);
  assert.match(about(`# A\n## B\n${"- x\n".repeat(9)}`).join(), /9 items/);
});
test("@ in code and addresses in text are no mistakes", () => {
  assert.deepEqual(about("# A\n\nWrite to me@example.com\n\n```py\n@decorator\ndef a(): pass\n```"), []);
});
const files = (dir) => readdirSync(new URL(dir, import.meta.url));
test("every example is right", async () => {
  const hasIcon = await iconTest();
  const ids = files("../src/animations").filter((f) => !f.includes(".")).map((id) => ({ id }));
  const examples = readdirSync(new URL("../examples", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".md"));
  const all = [...examples.map((f) => `../examples/${f}`), ...ids.filter((a) => a.id !== "credit").map((a) => `../src/animations/${a.id}/example.md`)];
  for (const f of all) assert.deepEqual(check(readFileSync(new URL(f, import.meta.url), "utf8"), ids, hasIcon).map((n) => `${f}:${n.line} ${n.text}`), []);
});
