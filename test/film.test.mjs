import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readFilm } from "../src/lib/film.ts";
import { setSetting } from "../src/lib/setting.ts";
import { guess, reveals, sceneAt, srtOf, subtitleAt, timeFilm } from "../src/lib/time.ts";

const SAMPLE = readFileSync(new URL("../examples/sign-in.md", import.meta.url), "utf8");

test("the sample becomes a film with every kind of scene", () => {
  const f = readFilm(SAMPLE);
  assert.equal(f.title, "How a sign-in works");
  assert.equal(f.scenes.length, 7);
  assert.equal(f.scenes[0].text, "What happens after you press the button");
  assert.deepEqual(f.scenes[1].items[0], { icon: "monitor", title: "Browser", text: "Shows the page and keeps a cookie" });
  assert.equal(f.scenes[2].block.app, "arch");
  assert.match(f.scenes[2].block.md, /^```md2arch\ndiagram architecture/);
  assert.deepEqual(f.scenes[2].beats.map((b) => b.step ?? b.show), [undefined, "2", "3", "4", []]);
  assert.equal(f.scenes[3].code.name, "answer.http");
  assert.equal(f.scenes[4].table.length, 4);
  assert.equal(f.scenes[5].block.app, "slides");
  assert.deepEqual(f.scenes[6].number, { value: "2 hours", text: "and then you sign in again" });
});
test("settings have safe values", () => {
  const s = readFilm("---\ntheme: pink\nformat: tall\naccent: red\nmusic: loud\ncredit: false\n---\n# Hi").settings;
  assert.deepEqual(s, { version: 1, voice: "af_heart", music: "calm", theme: "light", format: "tall", transition: "sheet", accent: "#e11d48", credit: false, source: true });
});
test("headings and @ inside code stay code", () => {
  const f = readFilm("# A\n\n````md\n## not a scene\n@say nor this\n```\n````\n\n@say yes");
  assert.equal(f.scenes.length, 1);
  assert.deepEqual(f.scenes[0].code.lines, ["## not a scene", "@say nor this", "```"]);
  assert.deepEqual(f.scenes[0].beats, [{ text: "yes", line: 9 }]);
});
test("lines for the voice", () => {
  const b = (l) => {
    const { line, ...rest } = readFilm(`# A\n${l}`).scenes[0].beats[0];
    assert.equal(line, 2);
    return rest;
  };
  assert.deepEqual(b("@say: **Bold** and [a link](https://example.com)"), { text: "Bold and a link" });
  assert.deepEqual(b("@show api, The database: Look: here"), { show: ["api", "The database"], text: "Look: here" });
  assert.deepEqual(b("@all"), { show: [], text: "" });
});
test("Windows line ends, no heading and an empty file", () => {
  assert.equal(readFilm("---\r\ntitle: X\r\n---\r\n\r\nWords\r\n").scenes[0].text, "Words");
  assert.equal(readFilm("").scenes.length, 0);
  assert.equal(timeFilm(readFilm("")).length, 0);
});
test("scenes follow each other without a gap, and the voice fits in", () => {
  const t = timeFilm(readFilm(SAMPLE), (l) => (l.startsWith("You") ? 9 : undefined));
  t.scenes.forEach((s, i) => {
    assert.equal(s.from, i ? t.scenes[i - 1].to : 0);
    s.beats.forEach((b, k) => assert.ok(b.from >= (k ? s.beats[k - 1].to : s.from) && b.to < s.to));
  });
  assert.equal(t.scenes[0].beats[0].to - t.scenes[0].beats[0].from, 9);
  assert.equal(t.length, t.scenes.at(-1).to);
  assert.ok(t.scenes.at(-1).credit);
  assert.equal(sceneAt(t, t.length + 5), t.scenes.length - 1);
});
test("parts appear in order, when the voice names them", () => {
  const s = timeFilm(readFilm("# A\n## B\n- Cats\n- Dogs\n- Birds\n\n@say First come the cats, then dogs, and after a while also birds.")).scenes[1];
  const at = reveals(s, s.items.map((i) => i.title));
  assert.ok(at[0] < at[1] && at[1] < at[2]);
  assert.ok(Math.abs(at[2] - (s.beats[0].from + (guess(s.beats[0].text) * s.beats[0].text.indexOf("birds")) / s.beats[0].text.length - 0.2)) < 0.01);
  for (const scene of timeFilm(readFilm(SAMPLE)).scenes) {
    const all = reveals(scene, scene.items.map((i) => i.title));
    all.forEach((v, i) => assert.ok(Number.isFinite(v) && v >= (all[i - 1] ?? scene.from) && v < scene.to));
  }
});
test("subtitles hold every word once, in short pieces", () => {
  const s = timeFilm(readFilm("# A\n@say One two three four five six seven eight nine ten eleven twelve thirteen.")).scenes[0];
  const seen = [];
  for (let t = s.from; t < s.to; t += 0.02) {
    const w = subtitleAt(s, t, 24);
    if (!w) continue;
    const line = w.words.join(" ");
    assert.ok(line.length <= 24 && w.said >= 1 && w.said <= w.words.length);
    if (seen.at(-1) !== line) seen.push(line);
  }
  assert.equal(seen.join(" "), s.beats[0].text);
});
test("the subtitle file has all that is said, in order and without gaps in a sentence", () => {
  const film = timeFilm(readFilm("# A\n@say One two three four five six seven eight nine ten eleven twelve.\n\n## B\n@say And the end."), () => 4);
  const cues = srtOf(film, 24).trim().split("\n\n").map((c) => c.split("\n"));
  assert.deepEqual(cues.map((c) => c[0]), cues.map((_, i) => String(i + 1)));
  assert.equal(cues.map((c) => c[2]).join(" "), "One two three four five six seven eight nine ten eleven twelve. And the end.");
  assert.equal(cues[0][1].split(" --> ")[0], "00:00:00,750");
  assert.equal(cues.at(-2)[1].split(" --> ")[1], "00:00:04,750");
  assert.equal(cues[0][1].split(" --> ")[1], cues[1][1].split(" --> ")[0]);
  assert.ok(cues.every((c) => c[2].length <= 24 && /^\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}$/.test(c[1])));
  assert.equal(srtOf(timeFilm(readFilm("# A"))), "");
});
test("a setting changes one line, and nothing else", () => {
  assert.equal(setSetting("---\napp: md2video\ntheme: light\n---\n# A", "theme", "dark"), "---\napp: md2video\ntheme: dark\n---\n# A");
  assert.equal(setSetting("---\napp: md2video\n---\n# A", "voice", "none"), "---\napp: md2video\nvoice: none\n---\n# A");
  assert.equal(readFilm(setSetting("# A", "format", "tall")).settings.format, "tall");
});
test("a picture, and scenes without a heading", () => {
  const film = readFilm("# A\n\n---\n\n![The team](our photo.jpg)\n\n---\n\n## B\n\nText\n\n---\n");
  assert.deepEqual(film.scenes.map((s) => s.title), ["A", "", "B"]);
  assert.deepEqual(film.scenes[1].media, { text: "The team", src: "our photo.jpg", at: 0, line: 5 });
  assert.equal(film.scenes[1].line, 3);
  assert.deepEqual(film.scenes.map((s) => s.id), [0, 1, 2]);
  assert.equal(readFilm("![](https://x.example/a.mp4#t=2.5)").scenes[0].media.at, 2.5);
});
