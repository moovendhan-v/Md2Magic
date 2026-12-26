import assert from "node:assert/strict";
import { test } from "node:test";
import { briefly, pieces, spoken } from "../../web/src/lib/tour.ts";
import { waitFor } from "../../web/src/lib/voices.ts";

test("text is said as someone would say it", () => {
  assert.equal(spoken("API -> queue → worker"), "API to queue to worker");
  assert.equal(spoken("100 million people × 5 ÷ 2, 40/s of user_id 🎉"), "100 million people times 5 divided by 2, 40 a second of user id");
});

test("a summary takes the first sentences, and more where they are short", () => {
  assert.equal(briefly("This is a whole first sentence that says quite enough. And a second. And a third.", 1), "This is a whole first sentence that says quite enough.");
  assert.equal(briefly("Pace: 10 million take 17 minutes, and that is on purpose. More."), "Pace: 10 million take 17 minutes, and that is on purpose.");
  assert.equal(briefly("Version 1.5 is out"), "Version 1.5 is out");
});

test("long text is cut into short pieces that keep every word", () => {
  const text = `A short one. How one service sends push, SMS, email and in-app messages for a whole company: 500 million a day, without sending anything twice and without letting a sale delay a login code. ${"word ".repeat(60)}end.`;
  const all = pieces(text);
  assert.equal(all.join(" ").replace(/\s+/g, " "), text);
  assert.ok(all.every((p) => p.length <= 130));
  assert.deepEqual(pieces("One. Two."), ["One. Two."]);
});

test("a tour begins once every line is made by the time it is said", () => {
  const line = (length, made = false) => ({ text: "x".repeat(length), made });
  assert.equal(waitFor([line(50, true), line(50, true)], null), 0);
  assert.equal(waitFor([line(50, true), line(50)], null), null, "how fast it is made is not known yet");
  assert.ok(waitFor([line(50), line(50, true)], 10) > 0, "the first line is not there");
  assert.equal(waitFor([line(100, true), line(100), line(100)], 30), 0, "made faster than said");
  assert.ok(waitFor([line(100, true), ...Array(20).fill(line(100))], 90) > 60_000, "made slower than said");
});
