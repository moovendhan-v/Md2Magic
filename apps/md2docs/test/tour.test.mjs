import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { test } from "node:test";
import { STOPS } from "../src/components/front/tour-stops.ts";

test("every stop of the tour has its recording, as long as it says, and does all it does while it speaks", () => {
  assert.equal(new Set(STOPS.map((s) => s.id)).size, STOPS.length);
  for (const s of STOPS) {
    // 64 kbit are 8,000 bytes a second.
    const seconds = statSync(new URL(`../public/tour/${s.id}.mp3`, import.meta.url)).size / 8000;
    assert.ok(Math.abs(seconds - s.seconds) < 0.25, `${s.id}: ${seconds}`);
    for (const times of [s.says.map(([from]) => from), (s.acts ?? []).map((a) => a.at)]) {
      assert.deepEqual(times, [...times].sort((a, b) => a - b), s.id);
      for (const at of times) assert.ok(at < s.seconds, s.id);
    }
  }
});
