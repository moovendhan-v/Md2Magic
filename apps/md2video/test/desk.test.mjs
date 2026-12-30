import assert from "node:assert/strict";
import test from "node:test";
import { addExtra, addSaid, setAdjust, setCamera, setEnter, setExtra, setHeading, setSaid, splitScene } from "../src/lib/edit.ts";
import { adjustOf, adjustText, enterOf, enterText, extraOf, extraText, KINDS, MOVES, moveOf, moveText, newExtra } from "../src/lib/extras.ts";
import { check } from "../src/lib/check.ts";
import { readFilm } from "../src/lib/film.ts";
import { fromDbml, fromMermaid } from "../src/lib/foreign.ts";
import { insertsAt } from "../src/lib/insert.ts";
import { APIS, ARCH, DATABASES } from "../src/lib/library.ts";
import { partsIn } from "../src/lib/parts.ts";
import { timeFilm } from "../src/lib/time.ts";
import { readFileSync } from "node:fs";

test("what is written for a thing on top is read as the same", () => {
  for (const kind of KINDS) {
    const e = newExtra(kind, ["text", "label", "picture"].includes(kind) ? "Hello at 5 5" : kind === "icon" ? "star" : "");
    assert.deepEqual(extraOf(extraText(e)), e, kind);
    const all = { ...e, x: 12.5, y: 80, size: 9, turn: -15, color: "#f59e0b", from: 1.2, until: 4 };
    assert.deepEqual(extraOf(extraText(all)), all, kind);
  }
  assert.equal(extraOf('box at 50 50 size 40 20').high, 20);
  assert.equal(extraOf('text "say \\n more" at 1 2').what, "say \\n more");
  for (const bad of ["text", "star at 5 5", "box at here", 'text "a" at 5', "circle to 5 5", 'icon star larger']) assert.equal(extraOf(bad), null, bad);
  assert.equal(extraOf(extraText({ ...newExtra("text", 'a "b"\nc') })).what, "a ”b”\\nc");
});
test("camera, transitions and colours are read and written", () => {
  for (const [name, m] of Object.entries(MOVES)) { assert.deepEqual(moveOf(name), m); assert.equal(moveText(m), name); }
  assert.equal(moveText(moveOf("100 at 50 50 to 180 at 20 30")), "100 at 50 50 to 180 at 20 30");
  assert.equal(moveText(moveOf("150 at 20 30")), "150 at 20 30");
  assert.equal(moveText(moveOf("100 to 100")), undefined);
  assert.equal(moveOf("around"), null);
  assert.equal(enterText(enterOf("Fade 1.2s")), "fade 1.2");
  assert.equal(enterText(enterOf("cut")), "cut");
  assert.equal(enterOf("spin"), null);
  assert.equal(adjustText(adjustOf("warmth -10, contrast 20%")), "contrast 20, warmth -10");
  assert.equal(adjustOf("contrast"), null);
  assert.equal(adjustOf("vignette -5").vignette, 0);
});
const FILM = "# One\n\n@say Hello.\n\n## Two\n\n- A\n- B\n\n@say Text.\n@say Look.\n";
test("the desk writes into the file, and takes out again what it wrote", () => {
  let md = setEnter(FILM, 1, { name: "fade" });
  md = setCamera(md, 1, MOVES["zoom in"]);
  md = setAdjust(md, 1, { contrast: 20 });
  md = addExtra(md, 1, newExtra("text", "New"));
  const s = readFilm(md).scenes[1];
  assert.equal(s.enter.name, "fade");
  assert.deepEqual(s.camera.to, MOVES["zoom in"].to);
  assert.equal(s.adjust.contrast, 20);
  assert.equal(s.extras[0].what, "New");
  assert.equal(s.items.length, 2);
  assert.equal(s.text, "");
  assert.deepEqual(check(md, []), []);
  md = setEnter(md, 1, { name: "wipe", seconds: 1 });
  assert.match(md, /@enter wipe 1\n/);
  md = setExtra(setAdjust(setCamera(setEnter(md, 1), 1), 1, {}), 1, 0);
  assert.equal(md.trim(), FILM.trim());
});
test("heading and voice are changed in their places", () => {
  assert.match(setHeading(FILM, 1, "Three"), /^## Three$/m);
  assert.equal(setHeading(FILM, 1, " "), FILM);
  assert.match(setSaid(FILM, 1, 1, "See: this"), /^@say See: this$/m);
  assert.match(setSaid(FILM, 1, 0, "Other"), /^@say Other$/m);
  assert.equal(readFilm(setSaid(FILM, 1, 0)).scenes[1].beats.length, 1);
  assert.equal(readFilm(addSaid(FILM, 0, "More")).scenes[0].beats[1].text, "More");
});
test("a silent video is split where it is", () => {
  const md = "# One\n\n## Clip\n\n![](a.mp4#t=2)\n\n@wait 6\n\n## Last\n\n@say End.\n";
  const long = (m) => { const t = timeFilm(readFilm(m)).scenes; return t; };
  const whole = long(md)[1];
  const next = splitScene(md, 1, 3);
  const t = long(next);
  assert.equal(t.length, long(md).length + 1);
  assert.ok(Math.abs(t[1].to - t[1].from - 3) < 0.11);
  assert.ok(Math.abs(t[2].to - t[1].from - (whole.to - whole.from)) < 0.11);
  assert.equal(readFilm(next).scenes[2].enter.name, "cut");
  assert.ok(Math.abs(readFilm(next).scenes[2].media.at - 4.6) < 0.11);
  assert.equal(splitScene(FILM, 1, 1), FILM);
});
test("mistakes are said with the line and what is right", () => {
  const notes = check("# One\n\n@say A.\n@enter fdae\n@camera spin\n@adjust red 4\n@add thing\n", []);
  assert.deepEqual(notes.filter((n) => n.level === "error").map((n) => n.line), [4, 5, 6, 7]);
  assert.match(notes.find((n) => n.line === 4).text, /Do you mean `fade`/);
});
test("Mermaid and DBML become diagrams of md2arch", () => {
  const flow = fromMermaid("flowchart TD\n  A[Start] -->|yes| B{Ready?}\n  B -- no --> C[(Store)]\n  B -.-> D & E\n  style A fill:#fff\n");
  assert.match(flow, /direction down/);
  assert.match(flow, /A "Start"/);
  assert.match(flow, /B "Ready\?" \[shape: diamond\]/);
  assert.match(flow, /A -> B : yes/);
  assert.match(flow, /B -> C : no/);
  assert.match(flow, /B --> D\nB --> E/);
  const seq = fromMermaid("sequenceDiagram\n  participant A as Alice\n  A->>Bob: Hello\n  Bob-->>A: Hi\n");
  assert.match(seq, /A "Alice"\nBob "Bob"\n\nA -> Bob : Hello\nBob --> A : Hi/);
  assert.match(fromMermaid("erDiagram\n  USER ||--o{ POST : writes\n  USER {\n    uuid id PK\n  }\n"), /USER -> POST : writes/);
  assert.equal(fromMermaid("pie\n \"a\" : 3"), null);
  const db = fromDbml("Table shop.users as U {\n  id uuid [pk, note: 'a { b']\n  indexes {\n    id\n  }\n}\nTable posts {\n  id int [pk]\n  user_id uuid [ref: > U.id]\n}\nTable tags { \n id int\n}\nRef: tags.id - posts.id");
  assert.match(db, /entity users "users" \{\n {2}id uuid pk\n\}/);
  assert.match(db, /users -> posts : has many/);
  assert.match(db, /tags -> posts : has one/);
  assert.equal(readFilm("## A\n\n```mermaid\npie\n```\n").scenes[0].code.language, "mermaid");
  assert.equal(readFilm("## A\n\n```dbml\nTable a {\n id int\n}\n```\n").scenes[0].block.app, "arch");
});
test("scenes are found in files of every kind", async () => {
  const kinds = (p) => p.map((x) => x.kind);
  const notes = readFileSync(new URL("../src/lib/example-notes.md", import.meta.url), "utf8");
  const parts = await partsIn(notes, "notes.md");
  assert.deepEqual(kinds(parts), ["diagram", "database", "api", "list", "table"]);
  for (const p of parts) assert.deepEqual(check(p.text, []).filter((n) => n.level === "error"), [], p.name);
  assert.match(parts[0].text, /@say The shop asks our server/);
  assert.deepEqual(kinds(await partsIn("---\ntheme: zinc\n---\n# A\n\n:::cards\n- a | B\n:::\n\n---\n\n# Second\n", "deck.md")), ["slide", "slide"]);
  const api = await partsIn("openapi: 3.1.0\npaths:\n  /a/{id}:\n    post:\n      summary: Make it\n      requestBody: { content: { application/json: { schema: { $ref: '#/components/schemas/A' } } } }\n      responses:\n        '201': { description: Made. Really, content: { application/json: { example: { id: 1 } } } }\ncomponents:\n  schemas:\n    A: { type: object, properties: { name: { type: string, example: Ada }, self: { $ref: '#/components/schemas/A' } } }\n", "a.yaml");
  assert.equal(api.length, 1);
  assert.match(api[0].text, /POST \/a\/\{id\}\n\{\n {2}"name": "Ada"/);
  assert.match(api[0].text, /\n\n201 Made\n\{/);
  await assert.rejects(partsIn("a: 1", "x.yaml"), /OpenAPI/);
});
test("the menu has the whole family, and finds it by its names", () => {
  const md = "# One\n\n@say A.\n\n/arch\n";
  const found = insertsAt(md, 5, []).options;
  assert.ok(found.length > 25, `${found.length}`);
  assert.ok(insertsAt(md.replace("/arch", "/api"), 5, []).options.some((o) => o.value === "api-create"));
  assert.ok(insertsAt(md.replace("/arch", "/md2db"), 5, []).options.some((o) => o.value === "db-shop"));
  const all = insertsAt(md.replace("/arch", "/"), 5, []).options;
  assert.deepEqual([...new Set(all.flatMap((o) => o.only ?? []))], ["Your files", "Diagrams", "API", "Databases", "Slides"]);
  assert.equal(new Set(all.map((o) => o.value)).size, all.length);
  for (const r of [...ARCH, ...APIS, ...DATABASES]) assert.deepEqual(check(r.text, []).filter((n) => n.level === "error"), [], r.name);
  const text = all.find((o) => o.value === "text").put();
  assert.equal(text.md.slice(text.from, text.to), "Your text");
  assert.equal(readFilm(text.md).scenes[0].extras[0].what, "Your text");
});
