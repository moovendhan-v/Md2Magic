import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { LAYOUTS, layoutFor } from "../src/layouts/index.ts";
import { check } from "../src/lib/check.ts";
import { CHOICES, readDoc, shotsOf, WORDS } from "../src/lib/doc.ts";
import { addExtra, addHeading, addPoint, addSheet, addText, copySheet, moveSheet, removeSheet, setAdjust, setExtra, setIcon, setWord, setWords, toFront, wordsOf } from "../src/lib/edit.ts";
import { extraOf, extraText, KINDS, newExtra } from "../src/lib/extras.ts";
import { iconTest } from "../src/lib/icons.ts";
import { insertsAt } from "../src/lib/insert.ts";
import { crc, pdf, sourceIn, withSource, zip } from "../src/lib/pack.ts";
import { SETTINGS, spotsOf } from "../src/lib/options.ts";
import { setSetting } from "../src/lib/setting.ts";
import { SIZES, sizeOf } from "../src/lib/sizes.ts";
import { find } from "../src/lib/find.ts";
import { fromPost } from "../src/lib/post.ts";
import { toFilm } from "../src/lib/video.ts";

const examples = readdirSync(new URL("../examples", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".md"));
const hasIcon = await iconTest();
const errors = (md) => check(md, LAYOUTS, hasIcon).filter((n) => n.level === "error");
const guide = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8");

test("every example has no mistake, and the examples use the layout that they show", () => {
  for (const f of examples) assert.deepEqual(errors(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")), [], f);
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
  for (const f of examples) assert.match(toFilm(readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")), /@say /);
});

test("what lies on top is read again as it was written", () => {
  for (const k of KINDS) {
    const e = newExtra(k, ["text", "label", "picture"].includes(k) ? "One two.png" : k === "icon" ? "rocket" : "");
    assert.deepEqual(extraOf(extraText(e)), e, k);
  }
  const e = extraOf('text "at 5 5" at 72.5 82 size 9 turn -8 color #f59e0b');
  assert.deepEqual(e, { kind: "text", what: "at 5 5", x: 72.5, y: 82, size: 9, turn: -8, color: "#f59e0b" });
  for (const bad of ["text", "star at 5 5", "box to 5 5", 'text "a" at 5', "icon rocket big"]) assert.equal(extraOf(bad), null, bad);
  assert.ok(guide.includes(KINDS.map((k) => `\`${k}\``)[0]) && KINDS.every((k) => guide.includes(`\`${k}\``)));
});
test("things on top and light are lines of the image", () => {
  const md = "# One\n\nText\n\n## Two\n\n![](a.png)\n";
  let now = addExtra(addExtra(md, 0, newExtra("icon", "rocket")), 0, newExtra("arrow"));
  assert.deepEqual(readDoc(now).sheets.map((s) => s.extras?.length ?? 0), [2, 0]);
  assert.equal(readDoc(now).sheets[0].text, "Text");
  now = toFront(now, 0, 0);
  assert.deepEqual(readDoc(now).sheets[0].extras.map((e) => e.kind), ["arrow", "icon"]);
  now = setExtra(setExtra(now, 0, 0), 0, 0, { ...newExtra("icon", "star"), x: 10 });
  assert.match(now, /@add icon star at 10 50/);
  now = setAdjust(now, 1, { contrast: 20, warmth: -10 });
  assert.match(now, /@adjust contrast 20, warmth -10/);
  assert.deepEqual(errors(now), []);
  assert.doesNotMatch(setAdjust(now, 1, {}), /@adjust/);
  assert.equal(setExtra(setAdjust(now, 1, {}), 0, 0).trim(), md.trim());
  // Only something on top is an image too.
  assert.deepEqual(errors("---\n\n@add text \"Hi\" at 50 50"), []);
  assert.equal(errors("# One\n\n@add txt \"Hi\"").length, 1);
  assert.match(errors("# One\n\n@add txt \"Hi\"")[0].text, /text/);
  assert.equal(errors("# One\n\n@adjust contrst 5").length, 1);
  assert.match(toFilm(now), /@add icon star at 10 50/);
});
test("words are changed where they stand", () => {
  const md = "---\ntheme: dark\n---\n# One<br>**two**\n\n@label Topic\n\nA text\nin two lines\n\n1. :star: First: What\n2. Second: Why\n";
  const at = readDoc(md).sheets[0].at;
  const line = readDoc(md).sheets[0].line;
  assert.equal(wordsOf(md, [line]), "One\n**two**");
  assert.match(setWords(md, [line], "Three\nfour"), /^# Three<br>four$/m);
  assert.match(setWords(md, [at.label], "Other"), /^@label Other$/m);
  assert.equal(wordsOf(md, at.text), "A text in two lines");
  assert.equal(readDoc(setWords(md, at.text, "Short")).sheets[0].text, "Short");
  assert.match(setWords(md, [at.items[0]], "New: Yes"), /^1\. :star: New: Yes$/m);
  assert.equal(readDoc(setWords(md, [at.items[0]], "")).sheets[0].items.length, 1);
  assert.match(addPoint(md, 0), /^2\. Second: Why\n3\. Another point: What it means$/m);
  assert.match(setIcon(md, at.items[1], "heart"), /^2\. :heart: Second: Why$/m);
  assert.match(setIcon(md, at.items[0], "heart"), /^1\. :heart: First: What$/m);
  // A price keeps its sign, and nothing else in the file is touched.
  assert.match(setWords(md, [line], "Only $1 and $& more"), /^# Only \$1 and \$& more$/m);
  const bare = "---\n\n> Said\n> twice\n> — Me\n";
  const q = readDoc(bare).sheets[0];
  assert.equal(readDoc(setWords(bare, q.at.quote, "Once")).sheets[0].quote.text, "Once");
  assert.equal(readDoc(setWords(bare, [q.at.by], "You")).sheets[0].quote.by, "You");
  const headed = readDoc(addText(addHeading(bare, 0, "Head"), 0, "Below")).sheets;
  assert.deepEqual(headed.map((s) => [s.title, s.text, s.quote.text]), [["Head", "Below", "Said twice"]]);
});
test("a handle and a colour are written so that they can be read", () => {
  assert.equal(readDoc(setSetting("# A", "handle", '"@me"')).settings.handle, "@me");
  assert.equal(readDoc(setSetting("---\nlogo: a.png\n---\n# A", "logo", "")).settings.logo, "");
  assert.equal(readDoc(setWord("# A", 0, "accent", '"#2563eb"')).sheets[0].own.accent, "#2563eb");
});
test("the menu of a line offers things on top", () => {
  const got = insertsAt("# One\n\n/arrow", 3, []);
  const put = got.options.find((o) => o.value === "arrow on top").put();
  assert.deepEqual(errors(put.md), []);
  for (const o of insertsAt("# One\n\n/on top", 3, []).options) if (o.put) assert.deepEqual(errors(o.put().md), [], o.value);
});
