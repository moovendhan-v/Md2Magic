import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { KEY, pagesIn } from "../../../common/scripts/indexnow.mjs";
import { changedOn } from "../../../common/scripts/page-dates.mjs";

test("a page has the date of its files, or none", () => {
  const date = changedOn("package.json");
  // A check on GitHub has only the last commit.
  if (date) assert.match(date, /^\d{4}-\d\d-\d\dT[\d:]+(Z|[+-]\d\d:\d\d)$/);
  assert.throws(() => changedOn("package.json", "lost.md"), /no lost\.md/);
});

test("only pages that changed after a time are sent, and without a date none", () => {
  const sitemap = `<urlset><url><loc>https://a.example/</loc><lastmod>2027-01-02T00:00:00+05:30</lastmod></url>\n<url>\n<loc>https://a.example/old</loc>\n<lastmod>2026-12-01T00:00:00.000Z</lastmod>\n</url><url><loc>https://a.example/none</loc></url></urlset>`;
  assert.deepEqual(pagesIn(sitemap, Date.parse("2027-01-01T12:00:00Z")), ["https://a.example/"]);
  assert.equal(pagesIn(sitemap).length, 3);
});

test("each website shows the key", () => {
  const apps = new URL("../../../apps/", import.meta.url);
  const shown = readdirSync(apps).filter((app) => { try { return readFileSync(new URL(`${app}/public/${KEY}.txt`, apps), "utf8") === KEY; } catch { return false; } });
  assert.deepEqual(shown.sort(), ["md2api", "md2arch", "md2db", "md2docs", "md2image", "md2slides", "md2video", "web"]);
});
