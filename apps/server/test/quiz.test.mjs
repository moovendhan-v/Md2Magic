import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf, countOf, isSample, isShown, onlyAsks, questionsIn } from "../../web/src/lib/canvas.ts";
import { inlineOf, isRight, quizOf } from "../../web/src/lib/quiz.ts";

const open = (text) => canvasOf({ text, app: "docs", path: "page.md" });
const read = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");

test("quiz: questions with their answers and what explains them", () => {
  const { questions, wrong } = quizOf("What can the router see?\n- [ ] The password\n- [x] Only noise\n> Both sides share a secret\n> that was never sent.\n\nSecond?\n- [x] a\n- [X] b\n- [ ] c");
  assert.deepEqual(wrong, []);
  assert.deepEqual(questions, [
    { ask: "What can the router see?", answers: [{ text: "The password", right: false }, { text: "Only noise", right: true }], why: "Both sides share a secret that was never sent." },
    { ask: "Second?", answers: [{ text: "a", right: true }, { text: "b", right: true }, { text: "c", right: false }], why: "" },
  ]);
  assert.ok(isRight(questions[1], [1, 0]));
  assert.ok(!isRight(questions[1], [0]), "one is missing");
  assert.ok(!isRight(questions[1], [0, 1, 2]), "one too many");
  assert.ok(!isRight(questions[0], []));
});

test("quiz: written in other ways, it is still understood", () => {
  const { questions, wrong } = quizOf("\r\n### 1. Is it\r\nlong?\r\n\r\n* [] No\r\n\r\n+ [ x ]Yes,\r\n  it is\r\n\r\n>Because.\r\n  Really.\r\n2) Next?\r\n[x] a\r\n1. [ ] b\r\n- c\r\nQ3: Last?\r\n- [✓] a [link](https://x.y)\r\n- [ ] 1. b");
  assert.deepEqual(wrong, []);
  assert.deepEqual(questions.map((q) => [q.ask, q.answers.map((a) => `${a.right ? "+" : "-"}${a.text}`), q.why]), [
    ["Is it long?", ["-No", "+Yes, it is"], "Because. Really."],
    ["Next?", ["+a", "-b", "-c"], ""],
    ["Last?", ["+a [link](https://x.y)", "-1. b"], ""],
  ]);
  assert.equal(quizOf("Quality matters?\n- [x] a\n- [ ] b").questions[0].ask, "Quality matters?");
});

test("quiz: it says what is wrong, and keeps the questions that are right", () => {
  const problem = (source) => quizOf(source).wrong.map((w) => w.problem).join(" ");
  assert.match(problem(""), /no question in this block/);
  assert.match(problem("- [ ] a\n- [x] b"), /no question above/);
  assert.match(problem("Only text"), /has no answers/);
  assert.match(problem("a?\n- [x] b"), /only one answer/);
  assert.match(problem(`a?\n${"- [x] b\n".repeat(7)}`), /7 answers/);
  assert.match(problem("a?\n- b\n- c"), /marked as right/);
  assert.match(problem("a?\n- [ ]\n- [x] c"), /empty/);
  const { questions, wrong } = quizOf("Good?\n- [x] a\n- [ ] b\n\nBad?\n- a\n- b\n\nGood too?\n- [x] a\n- [ ] b");
  assert.deepEqual([questions.map((q) => q.ask), wrong.map((w) => w.ask)], [["Good?", "Good too?"], ["Bad?"]]);
  for (const odd of [">", "[x]", "- ", "\u0000", "[".repeat(5000), "#".repeat(5000), `${" ".repeat(20_000)}x`]) quizOf(odd);
});

test("quiz: code and bold are shown, and all else stays as it was written", () => {
  assert.deepEqual(inlineOf("Use `<b>` for **bold**, 2 * 3 * 4 and *not* <i>"), [{ text: "Use " }, { as: "code", text: "<b>" }, { text: " for " }, { as: "strong", text: "bold" }, { text: ", 2 * 3 * 4 and " }, { as: "em", text: "not" }, { text: " <i>" }]);
  assert.deepEqual(inlineOf("a_b"), [{ text: "a_b" }]);
});

test("quiz: a part of its topic, which no app draws and no count of text holds", () => {
  const block = "```quiz\nWhy?\n- [x] a\n- [ ] b\n```";
  const c = open(`# T\n\n## One\n\nText\n\n${block}\n\nMore\n\n## Ask\n\n${block}\n`);
  assert.deepEqual(c.topics.map((t) => t.parts.map((p) => p.kind)), [["text", "quiz", "text"], ["quiz"]]);
  assert.deepEqual(c.topics.map(onlyAsks), [false, true]);
  assert.deepEqual(c.topics.flatMap((t) => t.parts).filter(isShown), []);
  assert.deepEqual(questionsIn(c.topics).map((q) => [q.topic, q.ask]), [["one", "Why?"], ["ask", "Why?"]]);
  assert.deepEqual(countOf(c.topics), { docs: 2, arch: 0, db: 0, api: 0, slides: 0 });
  assert.ok(isSample("md", block));
});

test("quiz: the example and what AI tools are told can all be asked", () => {
  const https = open(read("examples/https.md"));
  assert.equal(questionsIn(https.topics).length, 4);
  assert.ok(!https.topics.some(onlyAsks), "each question is where its answer is");
  const told = /^````md\n(```quiz[\s\S]*?)^````$/m.exec(read("apps/web/public/llms-full.txt"))[1];
  for (const parts of [https, open(told)].map((c) => c.topics.flatMap((t) => t.parts))) for (const p of parts) if (p.kind === "quiz") assert.deepEqual(p.wrong, []);
  assert.equal(questionsIn(open(told).topics).length, 2);
});
