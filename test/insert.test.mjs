import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { check } from "../src/lib/check.ts";
import { readFilm } from "../src/lib/film.ts";
import { insertsAt } from "../src/lib/insert.ts";

const dir = new URL("../src/animations/", import.meta.url);
const EFFECTS = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap(({ name }) => { try { return [{ id: name, about: name, example: readFileSync(new URL(`${name}/example.md`, dir), "utf8") }]; } catch { return []; } });
const ask = (md) => insertsAt(md.replace("§", ""), md.slice(0, md.indexOf("§")).split("\n").length, EFFECTS);
const names = (md) => ask(md)?.options.map((o) => o.value) ?? [];
const FILM = "---\ntheme: dark\n---\n\n# A\n\nText\n\n@say Hello.\n/§\n\n## B\n\n- One\n- Two\n";

test("everything that can be added makes a good film", () => {
  for (const md of [FILM, "/§", "# A\n\n@§", "# A\n\nText\n\n## New\n\n/§\n\n## Next\n\nText\n"]) {
    const before = readFilm(md.replace(/[/@]§/, "")).scenes.length;
    for (const o of ask(md).options) {
      if (!o.put) { assert.ok(o.ask); continue; }
      const { md: next, from, to, scene } = o.put();
      assert.deepEqual(check(next, []).filter((n) => n.level === "error" && !/There is no animation/.test(n.text)), [], `${o.value}\n${next}`);
      assert.ok(from <= to && to <= next.length && !/[«»]|^[/@]$/m.test(next));
      if (o.example) assert.ok(readFilm(next).scenes[scene].title, o.value);
      // A scene that has only a heading is filled.
      if (o.example && !md.includes("## New")) assert.equal(readFilm(next).scenes.length, md === "# A\n\n@§" ? 1 : before + 1, o.value);
      if (md.includes("## New")) assert.deepEqual(readFilm(next).scenes.map((s) => s.title), ["A", "New", "Next"]);
    }
  }
});
test("a new scene never cuts the one it stands in", () => {
  const md = "# A\n\n/§\n\nText\n\n@say Hello.\n\n## B\n\nText\n";
  const film = readFilm(ask(md).options.find((o) => o.value === "slide-cards").put().md);
  assert.deepEqual(film.scenes.map((s) => s.title), ["A", "Cards", "B"]);
  assert.equal(film.scenes[0].beats.length, 1);
});
test("what is typed narrows it", () => {
  assert.equal(names("# A\n\nT\n\n@s§")[0], "say");
  assert.equal(names("# A\n\nT\n\n/md2slides§")[0], "all slides");
  assert.ok(names("# A\n\nT\n\n/cloud arch§").includes("cloud"));
  for (const no of ["/zzzz§", "@say Hello§", "a/§", "/usr/bin§", "```js\n/§\n```", "me@§"]) assert.deepEqual(names(`# A\n\n${no}`), [], no);
});
test("inside of diagrams, slides and settings", () => {
  const arch = "# A\n\n```md2arch\ndiagram architecture\na \"A\"\nb \"B\"\n1. a -> b\n/§\n```\n";
  const box = ask(arch).options.find((o) => o.value === "numbered arrow").put();
  assert.match(box.md, /\n2\. a -> b : What happens\n```/);
  assert.equal(box.md.slice(box.from, box.to), "What happens");
  assert.ok(names("# A\n\n```md2slides\n# S\n/§\n```\n").includes("slide-chart"));
  const set = ask("---\ntheme: dark\n/§\n---\n# A\n").options.find((o) => o.value === "voice").put();
  assert.match(set.md, /^---\ntheme: dark\nvoice: af_heart\n---\n/);
  assert.equal(set.md.split("\n")[set.open - 1], "voice: af_heart");
  assert.ok(!names("# A\n\nT\n\n/§").includes("step"));
  assert.ok(names("# A\n\n```md2arch\na -> b\n1. a -> b\n```\n\n@§").includes("step"));
});
test("a picture of your own", () => {
  assert.match(ask("# A\n\nT\n\n/§\n").own("x.mp4", 20), /T\n\n---\n\n!\[\]\(x\.mp4\)\n\n@wait/);
  assert.match(ask("```md2slides\n# S\n/§\n```\n").own("x.png", 0), /# S\n!\[\]\(x\.png\)\n```/);
});
