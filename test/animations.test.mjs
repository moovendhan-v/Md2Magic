import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const dir = new URL("../src/animations/", import.meta.url);
const ids = readdirSync(dir).filter((f) => !f.includes("."));
/** An animation runs in other people's browsers. It draws from the moment `t`, and does nothing else. */
const NO = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|navigator|localStorage|sessionStorage|indexedDB|cookie|document|window|globalThis|self|eval|Function|constructor|import\s*\(|importScripts|Worker|postMessage|setTimeout|setInterval|requestAnimationFrame|queueMicrotask|performance|Date|random|crypto|location|parent|top\.|process)\b/;
const FROM = /from\s+"(?:\.\.\/kit|@\/lib\/(?:draw|film|icons|ask|time))(?:\.ts)?"/;

for (const id of ids) test(id, () => {
  const files = readdirSync(new URL(`${id}/`, dir));
  assert.ok(files.every((f) => /^[\w-]+\.(ts|md)$/.test(f)), `only .ts and .md files, not ${files}`);
  const code = files.filter((f) => f.endsWith(".ts")).map((f) => readFileSync(new URL(`${id}/${f}`, dir), "utf8")).join("\n");
  // Neither comments nor words that people read.
  const bare = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "").replace(/^const WORDS = \/.*\/i?;$/gm, "").replace(/\b(about|like|what): "(?:[^"\\]|\\.)*"/g, "");
  assert.equal(NO.exec(bare)?.[0], undefined, "an animation may only draw");
  for (const l of bare.match(/^import .*$/gm) ?? []) assert.match(l, /from\s+"\.\/[\w-]+"/.test(l) ? /./ : FROM, "an animation may only use what this project has for it");
  assert.match(code, new RegExp(`id: "${id}"`), "the id is the name of the folder");
  if (id !== "credit") assert.ok(existsSync(new URL(`${id}/example.md`, dir)), "an example.md is missing");
  assert.ok(id === "credit" || readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8").includes(`| \`${id}\` |`), "a line in the table of docs/guide.md is missing");
});
