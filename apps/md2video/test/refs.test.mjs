import assert from "node:assert/strict";
import test from "node:test";
import { check } from "../src/lib/check.ts";
import { readFilm } from "../src/lib/film.ts";
import { setSlide } from "../src/lib/edit.ts";
import { partsIn } from "../src/lib/parts.ts";
import { addressOf, fillRefs, linked, linkTo, partAt, pathFrom } from "../src/lib/refs.ts";

const DECK = "---\napp: md2slides\ntheme: x\n---\n\n# Launch\n\nHello\n\n---\n\n# Prices\n\n![](images/price.png)\n\n---\n\n# Prices\n\n- One\n";
const NOTES = "# Notes\n\n## Check out\n\nIt goes to the bank.\n\n```md2arch\na \"A\"\nb \"B\"\n1. a -> b : pay\n```\n\n## Talk\n\n```md2slides\n# One\n\n---\n\n# Two\n```\n\n## Plan\n\n- [x] Build\n- [ ] Ship\n";
const read = (files) => async (path) => { if (!files[path]) throw new Error(`no ${path}`); return partsIn(files[path], path, true); };
const fill = (md, files) => fillRefs(readFilm(md).scenes, read(files), (t) => readFilm(t).scenes[0], (p, s) => pathFrom(p, s));

test("the parts of a file have addresses, and each leads back to it", async () => {
  for (const text of [DECK, NOTES]) {
    const parts = await partsIn(text, "a.md");
    assert.ok(parts.length >= 3);
    for (const p of parts) assert.equal(partAt(parts, addressOf(parts, p)), p, addressOf(parts, p));
  }
  const deck = await partsIn(DECK, "a.md");
  assert.deepEqual(deck.map((p) => addressOf(deck, p)), ["launch", "2", "3"]);
  assert.equal(partAt(deck, "3").text.includes("- One"), true);
  assert.equal(partAt(deck, "9"), undefined);
  const notes = await partsIn(NOTES, "a.md");
  assert.deepEqual(notes.map((p) => [p.kind, p.name]), [["diagram", "Check out"], ["slide", "One"], ["slide", "Two"], ["list", "Plan"]]);
  assert.equal(partAt(notes, "2").name, "Two");
  assert.equal(partAt(notes, "diagram-1").name, "Check out");
});

test("what slides say about themselves belongs to each of them", async () => {
  const parts = await partsIn("# A\n\n```md2slides\n---\nmode: dark\n---\n\n# One\n\n---\n\n# Two\n```\n", "a.md");
  assert.deepEqual(parts.map((p) => p.name), ["One", "Two"]);
  assert.ok(parts.every((p) => p.text.includes("---\nmode: dark\n---")));
});

test("a scene shows what is in another file", async () => {
  const md = "# Film\n\n## Prices\n\n![](talks/deck.md#2)\n\n@say Look at this.\n\n## Pay\n\n![How we pay](notes.md#check-out)\n\n@step 1: Paid.\n\n## Plan\n\n![](notes.md#plan)\n\n## Gone\n\n![](notes.md#nothing)\n\n## Away\n\n![](no.md)\n\n## Own\n\n![](photo.jpg)\n";
  const { scenes, problems } = await fill(md, { "talks/deck.md": DECK, "notes.md": NOTES });
  assert.equal(scenes[1].block.app, "slides");
  assert.match(scenes[1].block.md, /talks\/images\/price\.png/);
  assert.equal(scenes[1].beats[0].text, "Look at this.");
  assert.equal(scenes[2].block.app, "arch");
  assert.deepEqual(scenes[3].items.map((i) => i.done), [true, false]);
  assert.deepEqual([...problems.keys()].sort(), [4, 5]);
  assert.match(problems.get(4), /nothing with the name “nothing”/);
  assert.equal(scenes[6].media.src, "photo.jpg");
  // Again changes nothing.
  assert.equal((await fillRefs(scenes.slice(0, 4), read({}), () => null, () => "")).scenes[1], scenes[1]);
  assert.deepEqual(check(md, []).filter((n) => n.level === "error"), []);
  assert.match(check("# A\n\n![](C:\\deck.md)\n", [])[0].text, /beside this one/);
});

test("a linked scene is written so that it is read again, and another slide takes its place", async () => {
  const [part] = await partsIn(NOTES, "n.md");
  const md = `# Film\n\n${linked(part, "n.md#check-out")}\n`;
  assert.deepEqual({ ...readFilm(md).scenes[1].ref, line: 0 }, { path: "n.md", part: "check-out", line: 0 });
  assert.equal(readFilm(md).scenes[1].beats[0].text, "It goes to the bank.");
  const other = readFilm(setSlide(md, 1, "# New")).scenes[1];
  assert.equal(other.ref, undefined);
  assert.equal(other.block.md.trim(), "# New");
  assert.equal(other.beats.length, 1);
});

test("a linked slide has only its own heading", async () => {
  const [part] = await partsIn(DECK, "d.md");
  assert.equal(linked(part, "d.md#1"), "---\n\n![](d.md#1)");
});

test("the way between two files", () => {
  assert.equal(linkTo("films/a.md", "decks/b.md"), "../decks/b.md");
  assert.equal(linkTo("docs/a.md", "docs/b.md"), "b.md");
  assert.equal(linkTo("", "docs/b.md"), "docs/b.md");
  for (const [a, b] of [["films/a.md", "decks/x/b.md"], ["a.md", "b.md"], ["x/y/a.md", "x/b.md"]]) assert.equal(pathFrom(a, linkTo(a, b)), b);
  assert.equal(pathFrom("a.md", "../b.md"), null);
});

test("a picture is named from the place of its own file, wherever it stands", async () => {
  const deck = "---\napp: md2slides\n---\n\n# One\n\n![](../img/a.png)\n\n![](/top/b.png)\n\n![](https://example.com/c.png)\n";
  const md = "# Film\n\n---\n\n![](talks/deck.md#1)\n\n## Photo\n\n![](talks/photos.md#picture-2)\n";
  const { scenes, problems } = await fill(md, { "talks/deck.md": deck, "talks/photos.md": "# Photos\n\n![](sea/boat.jpg)\n\n![](https://example.com/d.png)\n" });
  assert.deepEqual([...problems], []);
  assert.match(scenes[1].block.md, /\]\(img\/a\.png\)[^]*\]\(top\/b\.png\)[^]*\]\(https:\/\/example\.com\/c\.png\)/);
  assert.equal(scenes[2].media.src, "talks/sea/boat.jpg");
});
