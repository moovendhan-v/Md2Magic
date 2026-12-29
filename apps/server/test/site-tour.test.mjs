import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { STOPS, voiceOf } from "../../web/src/lib/site-tour.ts";

const web = new URL("../../web/", import.meta.url);
const page = readFileSync(new URL("src/pages/landing.tsx", web), "utf8");

test("every stop of the landing page tour has its recording, as long as it says", () => {
  assert.equal(new Set(STOPS.map((s) => s.id)).size, STOPS.length);
  for (const s of STOPS) {
    // 64 kbit are 8,000 bytes a second.
    const seconds = statSync(new URL(`public${voiceOf(s)}`, web)).size / 8000;
    assert.ok(Math.abs(seconds - s.seconds) < 0.25, `${s.id}: ${seconds}`);
  }
});

test("the tour goes to parts that are on the page, and does all it does while it speaks", () => {
  for (const s of STOPS) {
    for (const on of [s.view, ...(s.acts ?? []).map((a) => a.on)]) {
      const id = on.match(/^#([\w-]+)/)?.[1];
      if (id) assert.ok(page.includes(`id="${id}"`), `${s.id}: #${id}`);
    }
    const times = (s.acts ?? []).map((a) => a.at);
    assert.deepEqual(times, times.toSorted((a, b) => a - b));
    for (const at of times) assert.ok(at < s.seconds, s.id);
  }
});
