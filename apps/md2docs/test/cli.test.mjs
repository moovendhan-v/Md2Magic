import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import JSZip from "jszip";

const cli = path.join(import.meta.dirname, "../packages/cli/dist/cli.js");
const version = JSON.parse(readFileSync(path.join(import.meta.dirname, "../packages/cli/package.json"), "utf8")).version;
const run = (cwd, ...args) => execFileSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });

test("the packed command says its version", () => assert.equal(run(".", "--version").trim(), version));

test("the packed command writes a Word file with the words and the picture", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "md2docs-"));
  const dot = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  writeFileSync(path.join(dir, "dot.png"), Buffer.from(dot, "base64"));
  writeFileSync(path.join(dir, "a.md"), "# Our plan\n\nThe **first** step.\n\n![dot](dot.png)\n\n| A | B |\n| --- | --- |\n| one | two |\n");
  run(dir, "a.md", "-t", "modern");
  const zip = await JSZip.loadAsync(readFileSync(path.join(dir, "a.docx")));
  const text = await zip.file("word/document.xml").async("string");
  for (const word of ["Our plan", "first", "two"]) assert.ok(text.includes(word), word);
  assert.ok(Object.keys(zip.files).some((f) => /^word\/media\/.+\.png$/.test(f)));
});

test("the packed command names what is wrong, and never writes over its input", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "md2docs-"));
  writeFileSync(path.join(dir, "a.md"), "# A\n");
  const fails = (...args) => { const r = spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8" }); assert.equal(r.status, 1); return r.stderr; };
  assert.match(fails("no.md"), /not found/);
  assert.match(fails("a.md", "-t", "nothing"), /Available/);
  assert.match(fails("a.md", "-o", "a.md"), /overwrite/);
});
