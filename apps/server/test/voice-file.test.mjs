import assert from "node:assert/strict";
import { test } from "node:test";
import { hashOf, pack, unpack, webm } from "../../web/src/lib/voice-file.ts";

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

test("long sound is cut into clusters, whose times fit", () => {
  const head = Uint8Array.from([..."OpusHead"].map((c) => c.charCodeAt(0)).concat(1, 1, 56, 1, 0, 0, 0, 0, 0, 0, 0));
  const packets = Array.from({ length: 3100 }, (_, i) => ({ at: i * 20, data: Uint8Array.of(9) }));
  const file = Buffer.from(webm(packets, head, 62_000));
  assert.equal(file.readUInt32BE(0), 0x1a45dfa3);
  const starts = [];
  for (let at = 0; (at = file.indexOf(Buffer.from([0x1f, 0x43, 0xb6, 0x75]), at)) >= 0; at += 4) starts.push(at);
  assert.equal(starts.length, 3);
});
