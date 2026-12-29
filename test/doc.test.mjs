import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { LAYOUTS, layoutFor } from "../src/layouts/index.ts";
import { check } from "../src/lib/check.ts";
import { CHOICES, readDoc, shotsOf, WORDS } from "../src/lib/doc.ts";
import { addSheet, copySheet, moveSheet, removeSheet } from "../src/lib/edit.ts";
import { crc, pdf, sourceIn, withSource, zip } from "../src/lib/pack.ts";
import { SETTINGS, spotsOf } from "../src/lib/options.ts";
import { setSetting } from "../src/lib/setting.ts";
import { SIZES, sizeOf } from "../src/lib/sizes.ts";
import { find } from "../src/lib/find.ts";
import { fromPost } from "../src/lib/post.ts";
import { toFilm } from "../src/lib/video.ts";

const errors = (md) => check(md, LAYOUTS).filter((n) => n.level === "error");
const guide = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8");

test("every example has no mistake, and the examples use the layout that they show", () => {
  for (const f of readdirSync(new URL("../examples", import.meta.url))) assert.deepEqual(errors(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")), [], f);
  for (const l of LAYOUTS) {
    assert.deepEqual(errors(l.example), [], l.id);
    assert.equal(readDoc(l.example).sheets.length, 1, l.id);
    assert.equal(layoutFor(readDoc(l.example).sheets[0]).id, l.id, l.id);
  }
});
test("the guide names all that there is, and its examples have no mistake", () => {
  for (const x of [...LAYOUTS.map((l) => l.id), ...SIZES.map((s) => s.id), ...Object.values(CHOICES).flat()]) assert.ok(guide.includes(`\`${x}\``), x);
  for (const w of WORDS) assert.ok(guide.includes(`@${w}`), w);
  for (const s of SIZES) assert.ok(guide.includes(s.long ? `${s.w}, as high` : `${s.w} × ${s.h}`), s.id);
  const all = [...guide.matchAll(/````markdown\n([\s\S]*?)\n````/g)];
  assert.ok(all.length >= 2);
  for (const [, md] of all) assert.deepEqual(errors(md), []);
});
test("a file is read", () => {
  const d = readDoc("---\nsizes: story, 1200x800, nope\naccent: \"#123456\"\n---\n# A **b** c\n@label L\n@sizes youtube\n\nText\n\n## Two\n\n- :lock: Safe: Yes\n\n```caption\nHello\n```\n---\n\n![](a.png)\n");
  assert.deepEqual(d.settings.sizes.map((s) => s.id), ["story", "1200x800"]);
  assert.equal(d.settings.accent, "#123456");
  assert.equal(d.caption, "Hello");
  assert.equal(d.sheets.length, 3);
  assert.equal(d.sheets[0].title, "A b c");
  assert.deepEqual(d.sheets[1].items, [{ title: "Safe", text: "Yes", icon: "lock" }]);
  assert.deepEqual(shotsOf(d).map((s) => s.size.id), ["youtube", "story", "1200x800", "story", "1200x800"]);
  assert.equal(sizeOf("100x100"), undefined);
});
test("mistakes are named with their line", () => {
  const at = (md) => errors(md).map((n) => n.line);
  assert.deepEqual(at("---\nsizes: storry\n---\n# A"), [2]);
  assert.match(errors("---\nsizes: storry\n---\n# A")[0].text, /`story`/);
  assert.deepEqual(at("# A\n@use nope"), [2]);
  assert.deepEqual(at("# A\n@wait 3"), [2]);
  assert.deepEqual(at("# A\n\n```ts\nx"), [3]);
  assert.deepEqual(at("# A\n\n- one\n\n> two"), [1]);
  assert.deepEqual(at(""), [1]);
});
test("changes with the mouse leave the rest of the text as it is", () => {
  const md = "---\nsizes: x\n---\n\n# One\n\nText\n\n## Two\n\n- a\n\n## Three\n";
  const titles = (m) => readDoc(m).sheets.map((s) => s.title);
  assert.deepEqual(titles(moveSheet(md, 0, 2)), ["Two", "Three", "One"]);
  assert.deepEqual(titles(copySheet(md, 1)), ["One", "Two", "Two", "Three"]);
  assert.deepEqual(titles(removeSheet(md, 1)), ["One", "Three"]);
  assert.deepEqual(titles(addSheet(md, 1, "# New")), ["One", "New", "Two", "Three"]);
  assert.equal(setSetting(md, "sizes", "story"), md.replace("sizes: x", "sizes: story"));
  assert.equal(readDoc(setSetting("# A", "theme", "light")).settings.theme, "light");
});
test("every setting has a menu, and its choices are read", () => {
  for (const [name, s] of Object.entries(SETTINGS)) for (const o of s.options) if (o.value !== "+") assert.deepEqual(errors(setSetting("# A", name, o.value)), [], `${name} ${o.value}`);
  const md = "---\nsizes: x\ntheme: dark\n---\n# A\n@background glow\n";
  const spots = spotsOf(md);
  const sizes = spots.find((s) => s.line === 2 && s.from > 0).menu();
  assert.match(sizes.pick("story"), /sizes: x, story/);
  assert.equal(sizes.pick("x"), md);
  assert.match(spots.find((s) => s.line === 6).menu().pick("dots"), /@background dots/);
});
test("a layout is found by what it is for", () => {
  assert.equal(find(LAYOUTS, "before and after")[0].id, "versus");
  assert.equal(find(LAYOUTS, "a chart of our benchmark")[0].id, "bars");
  assert.equal(find(LAYOUTS, "").length, LAYOUTS.length);
});
test("files are written as the formats say", () => {
  assert.equal(crc(new TextEncoder().encode("123456789")), 0xcbf43926);
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  assert.equal(sourceIn(png), null);
  assert.equal(sourceIn(withSource(png, "# Hé 🎉")), "# Hé 🎉");
  assert.equal(sourceIn(new Uint8Array([1, 2, 3])), null);
  const z = zip([{ name: "a.txt", data: new Uint8Array([65]) }]);
  assert.equal(new DataView(z.buffer).getUint32(0, true), 0x04034b50);
  const p = Buffer.from(pdf([{ jpg: new Uint8Array([255, 216]), w: 10, h: 20 }], "T")).toString("latin1");
  assert.equal(p.slice(Number(/startxref\n(\d+)/.exec(p)[1])).slice(0, 4), "xref");
});
const ARTICLE = `# Why we moved our build

For two years our build was slow. Nobody knew why.

## What was wrong

Every job copied the same files. We looked at it for a month.

We measured it, and 42% of the time was spent on copying files.

@everyone stopped waiting for it.

## What we changed

1. **One machine**: All jobs share a disk. It is a large one.
2. **Tests in parallel**: Each has its own database.

## The result

| Step | Minutes |
| --- | --- |
| Before | 31 |
| After | 4 |

## References

- https://example.com
`;
test("an article becomes images and a film, with nothing that it doesn't say", () => {
  for (const [aim, sizes] of [["infographic", 1], ["carousel", 2]]) {
    const { md } = fromPost(ARTICLE, aim);
    assert.deepEqual(errors(md), []);
    const doc = readDoc(md);
    assert.equal(doc.settings.sizes.length, sizes);
    assert.deepEqual(doc.sheets.map((s) => layoutFor(s).id), ["title", "points", "number", "steps", "bars"]);
    assert.equal(doc.sheets[2].number.value, "42%");
    assert.doesNotMatch(md, /References|example\.com|It is a large one/);
    // A long image is one, whatever is in it.
    assert.equal(shotsOf(doc).length, aim === "infographic" ? 1 : 10);
  }
  // All that is in a part is shown, one thing in each image.
  assert.deepEqual(readDoc(fromPost("# A\n\n## B\n\n- one thing\n- another thing\n\n```ts\nconst a = 1;\n```\n", "infographic").md).sheets.map((s) => layoutFor(s).id), ["title", "points", "code"]);
  const film = toFilm(fromPost(ARTICLE, "infographic").md);
  assert.match(film, /^---\napp: md2video/);
  assert.match(film, /@say One machine: All jobs share a disk\./);
  assert.doesNotMatch(film, /caption|sizes:|@label/);
  assert.equal(fromPost("", "infographic").md, "");
  // Text without any marks: short lines are headings.
  const plain = fromPost("Less is more\n\nWe removed half of our code. It was fine.\n\nWhat we removed\n\nThe old login went first. Nobody asked for it.\n", "infographic").md;
  assert.match(plain, /^# Less is more$/m);
  assert.match(plain, /^## What we removed$/m);
  for (const f of readdirSync(new URL("../examples", import.meta.url))) assert.match(toFilm(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")), /@say /);
});
