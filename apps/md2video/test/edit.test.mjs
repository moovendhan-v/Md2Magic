import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { changes } from "../src/lib/changes.ts";
import { check } from "../src/lib/check.ts";
import { colored } from "../src/lib/colored.ts";
import { addScene, copyScene, mediaScene, moveScene, removeScene, setAnimation, setSlide, setWait, slideScene } from "../src/lib/edit.ts";
import { readFilm } from "../src/lib/film.ts";
import { timeFilm } from "../src/lib/time.ts";

const at = new URL("../examples/", import.meta.url);
const FILMS = readdirSync(at, { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => readFileSync(new URL(f, at), "utf8"));
const titles = (md) => readFilm(md).scenes.map((s) => s.title);
const MD = "---\ntheme: dark\n---\n\n# A\n\n@say One.\n@say Two.\n\n## B\n\n- x\n- y\n\n```md\n## not a scene\n```\n\n## C\n\nLast\n";

test("a scene moves with all that is in it, and back again", () => {
  assert.deepEqual(titles(moveScene(MD, 1, 2)), ["A", "C", "B"]);
  assert.deepEqual(titles(moveScene(MD, 2, 0)), ["C", "A", "B"]);
  assert.equal(moveScene(moveScene(MD, 0, 2), 2, 0), MD);
  for (const md of FILMS) {
    const n = readFilm(md).scenes.length;
    const there = moveScene(md, 1, n - 1);
    assert.equal(readFilm(there).scenes.length, n);
    assert.equal(changes(readFilm(md), readFilm(moveScene(there, n - 1, 1))).same, n);
  }
});
test("scenes are added, copied and removed", () => {
  assert.deepEqual(titles(addScene(MD, 1, "## New\n\nText")), ["A", "New", "B", "C"]);
  assert.deepEqual(titles(copyScene(MD, 0)), ["A", "A", "B", "C"]);
  assert.deepEqual(titles(removeScene(MD, 1)), ["A", "C"]);
  assert.equal(readFilm(removeScene("# A", 0)).scenes.length, 0);
  // Text without a heading gets one once something is before it.
  assert.deepEqual(titles(moveScene("---\ntitle: T\n---\nHello\n\n## B\n\nx", 0, 1)), ["B", "T"]);
});
test("a pause is before a line, or keeps the scene", () => {
  const before = setWait(MD, 0, 1, 1.52);
  assert.match(before, /@say One\.\n@wait 1\.5\n@say Two\./);
  assert.equal(readFilm(before).scenes[0].beats[1].wait, 1.5);
  assert.equal(setWait(before, 0, 1, 0), MD);
  const longer = setWait(MD, 1, undefined, 3);
  assert.equal(readFilm(longer).scenes[1].hold, 3);
  assert.equal(setWait(longer, 1, undefined, 0), MD);
  assert.match(setWait(longer, 1, undefined, 2), /@wait 2\n/);
  const long = (md) => timeFilm(readFilm(md)).length;
  assert.ok(Math.abs(long(before) - long(MD) - 1.5) < 1e-9);
  assert.ok(Math.abs(long(longer) - long(MD) - 3) < 1e-9);
  assert.deepEqual(changes(readFilm(MD), readFilm(before)).scenes.map((c) => c.what), [["The pauses changed"]]);
  assert.deepEqual(changes(readFilm(MD), readFilm(longer)).scenes.map((c) => c.what), [["The pauses changed"]]);
  assert.deepEqual(check(before, []).filter((n) => /wait/.test(n.text)), []);
  assert.match(check("# A\n\n@wait long", [])[0].text, /number of seconds/);
});
test("an animation is chosen, changed and left out", () => {
  const cycle = setAnimation(MD, 1, "cycle");
  assert.equal(readFilm(cycle).scenes[1].use, "cycle");
  assert.equal(readFilm(setAnimation(cycle, 1, "hub")).scenes[1].use, "hub");
  assert.equal(setAnimation(cycle, 1), MD);
});
test("the colours leave every letter where it is", () => {
  for (const md of [...FILMS, MD, "---\nno end", "", "@show a, b: Text\n@wait 2\n```diff\n+ a\n- b"]) {
    const lines = colored(md);
    assert.equal(lines.map((l) => l.pieces.map((p) => p[1]).join("")).join("\n"), md);
  }
  assert.deepEqual(colored(MD).filter((l) => l.pieces[0]?.[0] === "head").map((l) => l.scene), [0, 1, 2]);
  assert.deepEqual(colored("@show api: The server")[0].pieces.map((p) => p[0]), ["voice", "", "name", "mark", "said"]);
});
test("slides, pictures and videos as scenes", () => {
  const slide = "# One\n```js\na\n```";
  const md = addScene(addScene("# A\n", 1, slideScene(slide)), 2, mediaScene("clip.mp4", 20));
  const film = readFilm(md);
  assert.equal(film.scenes.length, 3);
  assert.equal(film.scenes[1].block.md, slide);
  assert.ok(Math.abs(timeFilm(film).scenes[2].to - timeFilm(film).scenes[2].from - 20) < 0.11);
  assert.equal(readFilm(setSlide(md, 1, "# Two")).scenes[1].block.md, "# Two");
  assert.equal(readFilm(setSlide(md, 1, "# Two")).scenes.length, 3);
  // Its line stays with a scene that is moved, also to the beginning.
  const first = readFilm(moveScene(md, 2, 0));
  assert.equal(first.scenes[0].media.src, "clip.mp4");
  assert.deepEqual(first.scenes.map((s) => s.title), ["", "A", ""]);
  assert.equal(readFilm(removeScene(md, 1)).scenes.length, 2);
});
