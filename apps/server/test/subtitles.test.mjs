import assert from "node:assert/strict";
import { test } from "node:test";
import { linesOf, pieceAt, piecesOf } from "../../web/src/lib/subtitles.ts";

test("subtitles say all of a line, in short pieces", () => {
  const text = "Your browser says hello, and sends one half of a key exchange. That half is no secret, so anyone on the way may read it without learning anything.";
  const pieces = piecesOf(text);
  assert.equal(pieces.join(" "), text);
  assert.ok(pieces.every((p) => p.length <= 56), JSON.stringify(pieces));
  assert.equal(pieces[1], "and sends one half of a key exchange.", "it ends where one would breathe");
  // No single word at the end.
  assert.ok(piecesOf("The workers read a message from the queue and then send it onward").every((p) => p.includes(" ")));
  assert.deepEqual(piecesOf(""), []);
  const long = "x".repeat(200);
  assert.deepEqual(piecesOf(`a ${long} b`).join(" "), `a ${long} b`);
});
test("the piece fits what is being said", () => {
  assert.equal(pieceAt(["aaaa", "b"], 0), "aaaa");
  assert.equal(pieceAt(["aaaa", "b"], 0.79), "aaaa");
  assert.equal(pieceAt(["aaaa", "b"], 0.81), "b");
  assert.equal(pieceAt(["aaaa", "b"], 1), "b");
  assert.equal(pieceAt([], 0.5), "");
});
test("lines break where they get too wide", () => {
  assert.deepEqual(linesOf("one two three", 7, (s) => s.length), ["one two", "three"]);
  assert.deepEqual(linesOf("incomprehensible yes", 5, (s) => s.length), ["incomprehensible", "yes"]);
});
