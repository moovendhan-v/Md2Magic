import assert from "node:assert/strict";
import { test } from "node:test";
import { hashOf, pack, unpack, mp3 } from "../../web/src/lib/voice-file.ts";

const bytes = async (blob) => [...new Uint8Array(await blob.arrayBuffer())];

test("a saved voice comes back with every line, and a broken one is none", async () => {
  const lines = new Map([["Hello → there", new Blob([Uint8Array.of(1, 2, 3)])], ["Two", new Blob([Uint8Array.of(4)])]]);
  const packed = await pack({ voice: "af_heart", hash: await hashOf("a\r\nb"), lines });
  const back = unpack(packed);
  assert.equal(back.voice, "af_heart");
  assert.equal(back.hash, await hashOf("a\nb"), "Windows writes lines another way");
  assert.deepEqual([...back.lines.keys()], ["Hello → there", "Two"]);
  assert.deepEqual(await bytes(back.lines.get("Hello → there")), [1, 2, 3]);
  assert.deepEqual(await bytes(back.lines.get("Two")), [4]);
  assert.equal(unpack(packed.slice(0, -1)), null);
  assert.equal(unpack(new Uint8Array()), null);
  assert.equal(unpack(new TextEncoder().encode("<html>nothing here</html>")), null);
});

test("a second of sound takes about five thousand bytes", async () => {
  const sound = await mp3(Float32Array.from({ length: 24_000 * 10 }, (_, i) => Math.sin(i / 20) * 0.5));
  assert.equal(sound.type, "audio/mpeg");
  assert.ok(sound.size > 45_000 && sound.size < 56_000, String(sound.size));
  const [first, second] = await bytes(sound);
  assert.ok(first === 0xff && (second & 0xe0) === 0xe0, "it begins with a frame");
});
