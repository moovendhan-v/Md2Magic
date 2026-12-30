import assert from "node:assert/strict";
import test from "node:test";
import { changes, inWords } from "../src/lib/changes.ts";
import { readFilm } from "../src/lib/film.ts";
import { asComment, sourceIn } from "../src/lib/source.ts";

const A = "---\ntheme: light\n---\n# Shop\n\n@say Hello.\n\n## Parts\n\n- One\n- Two\n\n@say One.\n@say Two.\n\n## Code\n\n```ts\na\n```\n\n## End\n\nBye\n";
const words = (b, a = A) => inWords(changes(readFilm(a), readFilm(b)));

test("the same film, and only other line numbers", () => {
  assert.equal(words(A), "Nothing in the film changed.");
  assert.equal(words(A.replace("# Shop\n", "\n<!-- a note -->\n\n# Shop\n")), "Nothing in the film changed.");
});
test("each change is said once, with the name of its scene", () => {
  assert.equal(words(A.replace("light", "dark").replace("@say Two.", "@say Two, now.\n@say Three.").replace("```ts\na", "```ts\nb")), "~ theme: light → dark\n~ “Parts”: The voice: 1 sentence changed, 1 new\n~ “Code”: What is shown changed\n2 scenes stayed the same.");
  assert.equal(words(A.replace("## Code", "## Middle\n\nNew\n\n## Code")), "+ “Middle” is new\n4 scenes stayed the same.");
  assert.equal(words(A.replace("## End\n\nBye\n", "")), "- “End” is gone\n3 scenes stayed the same.");
  assert.equal(words(A.replace("## Parts", "## Pieces")), "~ “Pieces”: The heading was “Parts”\n3 scenes stayed the same.");
});
test("the boxes of a diagram", () => {
  const d = (more) => `# A\n\n## D\n\n\`\`\`md2arch\na "Shop"\n${more}\n\`\`\`\n`;
  assert.match(words(d('b "Queue"\n1. a -> b'), d('c "Table"')), /“D”: New in the diagram: Queue\. Gone from the diagram: Table\n/);
  assert.match(words(d("1. a -> a"), d("")), /“D”: The diagram changed/);
});
test("a scene in another place", () => {
  const moved = A.replace("## End\n\nBye\n", "").replace("## Parts", "## End\n\nBye\n\n## Parts");
  assert.match(words(moved), /“End”: It is in another place\n3 scenes/);
});
test("the text inside of a video", async () => {
  const box = (name, ...inside) => { const b = Buffer.concat(inside); const h = Buffer.alloc(8); h.writeUInt32BE(b.length + 8); h.write(name, 4, "latin1"); return Buffer.concat([h, b]); };
  const of = (comment, extra = Buffer.alloc(0)) => Buffer.concat([box("ftyp", Buffer.from("isom")), box("mdat", Buffer.alloc(50)), box("moov", box("mvhd", Buffer.alloc(9)), box("udta", box("meta", Buffer.alloc(4), box("hdlr", Buffer.alloc(5)), box("ilst", box("\u00a9nam", Buffer.alloc(20)), box("\u00a9cmt", box("data", Buffer.alloc(8), Buffer.from(comment))))))), extra]);
  const read = (b) => sourceIn(b.length, async (from, to) => new Uint8Array(b.subarray(from, to)));
  assert.equal(await read(of(asComment("# Ä → 你好\n", 1))), "# Ä → 你好\n");
  assert.equal(await read(of("Another comment")), null);
  assert.equal(await read(Buffer.from("no video at all, only text")), null);
  // Broken lengths end the search, and don't go round for ever.
  assert.equal(await read(Buffer.alloc(64)), null);
  assert.equal(await read(of(asComment("# A", 1)).subarray(0, 90)), null);
});
