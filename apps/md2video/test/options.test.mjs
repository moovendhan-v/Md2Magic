import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { check } from "../src/lib/check.ts";
import { readFilm } from "../src/lib/film.ts";
import { spotsOf } from "../src/lib/options.ts";

const read = (dir) => readdirSync(new URL(dir, import.meta.url), { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => readFileSync(new URL(dir + f, import.meta.url), "utf8"));
const FILMS = [...read("../examples/"), ...read("../src/animations/")];
const at = (md, word, n = 0) => {
  const spots = spotsOf(md).filter((s) => md.split("\n")[s.line - 1].slice(s.from, s.to) === word);
  assert.ok(spots[n], `a menu for ${word}`);
  return spots[n].menu();
};
const MD = `---
theme: dark
accent: "#2563eb"
---
# A

## B

@use diagram

\`\`\`md2arch
diagram flowchart
direction right
a "One" [icon: user]
b "Two"
group g "G" [color: #ff0000] {
  c "x -> y"
}
1. a -> b : go -> on
2. b --> c [color: #00ff00]
\`\`\`

@say Hello.
@wait 1.5
@show a, Two: Look.
@step 2: Then.

## C

- [x] :zap: Done
`;

test("every place names what is there, and choosing the same changes nothing", () => {
  for (const md of [...FILMS, MD]) for (const s of spotsOf(md)) {
    const m = s.menu();
    assert.ok(s.from <= s.to && s.to <= md.split("\n")[s.line - 1].length);
    if (/^(own|slides)$/.test(m.kind)) continue;
    if (m.once || m.kind === "many" || (m.kind === "look" && !m.value)) continue;
    if (m.options.length && !["arch-icon", "icon"].includes(m.kind)) assert.ok(m.options.some((o) => o.value === m.value), `${m.title}: ${m.value}`);
    const same = m.pick(m.value);
    if (!/^The look of these/.test(m.title)) assert.equal(same, md);
  }
});
test("no choice makes a mistake in a film", () => {
  const bad = (md) => check(md, []).filter((n) => n.level === "error" && !/There is no animation/.test(n.text)).length;
  for (const md of [MD, ...FILMS]) {
    const before = bad(md);
    for (const s of spotsOf(md)) {
      const m = s.menu();
      for (const o of m.options.slice(0, 30)) assert.ok(bad(m.pick(o.value)) <= before, `${m.title}: ${o.value}`);
    }
  }
});
test("settings, camera, pauses and lists", () => {
  assert.equal(readFilm(at(MD, "dark").pick("light")).settings.theme, "light");
  assert.equal(readFilm(at(MD, '"#2563eb"').pick("#111111")).settings.accent, "#111111");
  assert.equal(readFilm(at(MD, "---").pick("voice")).settings.voice, "af_heart");
  assert.equal(readFilm(at(MD, "1.5").pick("3")).scenes[1].beats[1].wait, 3);
  const show = at(MD, "a, Two");
  assert.equal(show.value, "a,b");
  assert.match(show.pick("b"), /@show a: Look/);
  assert.match(show.pick("c"), /@show a, Two, c: Look/);
  assert.match(at(MD, "2").pick("1"), /@step 1: Then/);
  assert.match(at(MD, "@say").pick("step"), /@step 1: Hello\./);
  assert.match(at(MD, "@say").pick("wait"), /@wait 1\n@say Hello/);
  assert.equal(readFilm(at(MD, "[x]").pick("[ ]")).scenes[2].items[0].done, false);
  assert.equal(readFilm(at(MD, "zap").pick("bell")).scenes[2].items[0].icon, "bell");
});
test("diagrams", () => {
  const look = at(MD, "md2arch");
  assert.equal(look.value, "");
  const styled = look.pick("blueprint");
  assert.match(styled, /diagram flowchart\nstyle: blueprint\n/);
  assert.equal(at(styled, "blueprint").value, "blueprint");
  assert.equal(at(styled, "blueprint").pick(""), MD);
  assert.match(at(MD, "a").pick("shape"), /a "One" \[icon: user, shape: pill\]/);
  assert.match(at(MD, "b").pick("icon"), /b "Two" \[icon: server\]/);
  assert.match(at(MD, "->").pick("<->"), /1\. a <-> b : go -> on/);
  // An arrow in a name or in the text of an arrow is not one.
  assert.equal(spotsOf(MD).filter((s) => s.menu().title === "Kind of arrow").length, 2);
  assert.match(at(MD, "#00ff00").pick("#123456"), /c \[color: #123456\]/);
});
test("slides", () => {
  const md = "# A\n\n```md2slides\n---\ntheme: zinc\n---\n:::cards cols=2\n- a | b\n:::\n> [!NOTE] x\n```\n";
  assert.match(at(md, "zinc").pick("night"), /theme: night/);
  const styled = at(md, "cards").pick("glass");
  assert.match(styled, /:::cards style=glass cols=2/);
  assert.match(at(styled, "glass").pick("outline"), /style=outline cols/);
  assert.match(at(md, "NOTE").pick("TIP"), /\[!TIP\] x/);
});
test("pictures and videos of your own", () => {
  const md = "## A\n\n![](clip.mp4#t=2)\n\n@show left: Here.\n\n---\n\n```md2slides\n<!-- layout: image-left; image: -->\n# B\n![Our team](team photo.jpg)\n:::gallery\n- a.png | One\n:::\n```\n";
  assert.match(at(md, "clip.mp4").pick("my clip.mov"), /!\[\]\(my clip\.mov#t=2\)/);
  assert.match(at(md, "2").pick("5"), /#t=5\)/);
  assert.match(at(md, "left").pick("top right"), /@show top right: Here/);
  assert.match(at(md, "team photo.jpg").pick("x.png"), /!\[Our team\]\(x\.png\)/);
  assert.match(at(md, "a.png").pick("x.png"), /- x\.png \| One/);
  assert.match(at(md, "image:").pick("x.png"), /image: x\.png -->/);
  assert.equal(at(md, "md2slides").kind, "slides");
});
