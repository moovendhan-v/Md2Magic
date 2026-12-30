import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf, isSample } from "../../web/src/lib/canvas.ts";
import { DOC_ORDER } from "../../web/src/lib/doc-order.ts";

const read = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const PAGES = DOC_ORDER.map((id) => [id, read(`docs/${id}.md`)]);
/** Blocks of code: the marks that open one also close it. */
const blocks = (md) => [...md.matchAll(/^(`{3,})(\S*)\n([\s\S]*?)\n\1$/gm)].map(([, , language, source]) => ({ language, source }));
const prose = (md) => md.replace(/^(`{3,})[^\n]*\n[\s\S]*?\n\1$/gm, "").replace(/(`+)[^`\n]+\1/g, "");

test("documentation: every page is in the list, and begins with its title", () => {
  assert.deepEqual(readdirSync(new URL("../../../docs", import.meta.url)).sort(), ["monorepo.md", ...DOC_ORDER.map((id) => `${id}.md`)].sort(), "monorepo.md is for people who work on this repository, and not a page");
  for (const [id, md] of PAGES) assert.match(md, /^# \S.*\n\n/, id);
});

test("documentation: links to other pages lead somewhere", () => {
  for (const [id, md] of PAGES) {
    for (const [, to] of prose(md).matchAll(/\]\(([^)]+)\)/g)) assert.ok(/^https:/.test(to) || DOC_ORDER.includes(to.replace(/\.md$/, "")), `${id}: ${to}`);
  }
  for (const [, page] of read("apps/web/public/llms.txt").matchAll(/com\/docs\/([\w-]+)\.md/g)) assert.ok(DOC_ORDER.includes(page), page);
});

test("documentation: examples hold what they are to show", () => {
  let shown = 0;
  for (const [id, md] of PAGES) {
    for (const { language, source } of blocks(md).filter((b) => isSample(b.language, b.source))) {
      assert.ok(language);
      const parts = canvasOf({ text: source, app: "docs", path: "example.md" }).topics.flatMap((t) => t.parts);
      assert.ok(parts.some((p) => p.kind !== "text"), id);
      shown++;
    }
    for (const { source } of blocks(md).filter((b) => b.language === "json")) JSON.parse(source);
  }
  assert.ok(shown >= 7, `${shown} examples`);
});
