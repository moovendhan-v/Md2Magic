import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf, countOf, decisionsIn, isSample, isShown, onlyAsks } from "../../web/src/lib/canvas.ts";
import { boxesOf, byDate, dateOf, decisionOf, isAbout, replacementOf, spokenDecision } from "../../web/src/lib/decision.ts";

const read = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const open = (text) => canvasOf({ text, app: "docs", path: "page.md" });
const FULL = `Postgres instead of DynamoDB
status: accepted
date: 2026-03-14
about: Orders DB, Order API
Why: Orders need transactions across three tables.
Instead of: DynamoDB, MySQL
But: We have to look after failover ourselves.`;

test("decision: everything that can be said", () => {
  assert.deepEqual(decisionOf(FULL), {
    decision: { title: "Postgres instead of DynamoDB", status: "accepted", date: "2026-03-14", about: ["Orders DB", "Order API"], why: "Orders need transactions across three tables.", instead: ["DynamoDB", "MySQL"], but: "We have to look after failover ourselves." },
    hints: [],
  });
});

test("decision: written in other ways", () => {
  const { decision: d, hints } = decisionOf(`## 12. Use Postgres\r\n\r\n- **Status:** Superseded by [Use Aurora](0013-use-aurora.md)\r\n* Date: 14 March 2026\r\nBoxes:\r\n  - Orders | Aurora\r\n  - API (v2, public)\r\nBecause: One line,\r\n  note: and one more.\r\nAlternatives: a file (csv, json); nothing\r\nConsequences:\r\n- Slower\r\n- Dearer`);
  assert.deepEqual(hints, []);
  assert.deepEqual(d, { title: "Use Postgres", status: "replaced", by: { title: "Use Aurora", href: "0013-use-aurora.md" }, date: "2026-03-14", about: ["Orders | Aurora", "API (v2, public)"], why: "One line, note: and one more.", instead: ["a file (csv, json)", "nothing"], but: "Slower Dearer" });
  assert.equal(decisionOf("Only a title").decision.status, "accepted");
  assert.deepEqual(decisionOf("Only a title").hints, []);
  assert.equal(decisionOf("Postgres: one database for all").decision.title, "Postgres: one database for all");
  assert.equal(decisionOf("A\nstatus: accepted\nreplaced by: B").decision.status, "replaced");
});

test("decision: what can't be understood is said, and nothing breaks", () => {
  const hint = (source) => decisionOf(source).hints.join("\n");
  assert.match(hint(""), /no decision/);
  assert.match(hint("status: accepted"), /no title/);
  assert.match(hint("A\nstatus: maybe"), /“maybe” is not known/);
  assert.equal(decisionOf("A\nstatus: maybe").decision.status, "proposed", "it is not called accepted");
  assert.match(hint("A\ndate: 03/04/2026"), /2026-03-14/);
  assert.match(hint("A\ndate: 2026-02-31"), /can’t be read/);
  assert.match(hint("A\nstatus: replaced"), /what came after/);
  assert.match(hint("A\nWhy: b\nIsntead of: c"), /Isntead of/);
  assert.equal(decisionOf("A\nWhy: b\nIsntead of: c").decision.why, "b");
  assert.match(hint("A\nand more"), /stands alone/);
  for (const odd of [":", "- :", "constructor: x", "A\n__proto__: x", "A\nstatus:\ndate:\nabout:\nWhy:", "\n\n:::\n", "A\nabout: ,,,"]) assert.doesNotThrow(() => decisionOf(odd), odd);
  assert.deepEqual(decisionOf("A\nabout: ,,,").decision.about, []);
});

test("decision: dates that are clear, and no others", () => {
  for (const same of ["2026-03-14", "2026/3/14", "2026-03-14T10:00:00Z", "14 March 2026", "14. Mar 2026", "March 14, 2026", '"2026-03-14"']) assert.equal(dateOf(same), "2026-03-14", same);
  for (const none of ["", "03/04/2026", "2026", "next week", "14 Foo 2026", "2026-13-01"]) assert.equal(dateOf(none), "", none);
});

test("decision: in order, by box, and what came after", () => {
  const all = ["Old\ndate: 2025-01-01\nabout: API\nreplaced by: new", "No date\nabout: Queue", "New\ndate: 2026-01-01\nabout: api , DB", "Lost\nreplaced by: Elsewhere", "Itself\nreplaced by: Itself"].map(decisionOf);
  const titles = (list) => list.map((d) => d.decision.title);
  assert.deepEqual(titles(byDate(all)), ["New", "Old", "No date", "Lost", "Itself"]);
  assert.deepEqual(boxesOf(all), ["API", "Queue", "DB"]);
  assert.deepEqual(titles(all.filter((d) => isAbout(d.decision, ["API"]))), ["Old", "New"]);
  assert.equal(replacementOf(all[0].decision, all), all[2]);
  assert.equal(replacementOf(all[3].decision, all), undefined);
  assert.equal(replacementOf(all[4].decision, all), undefined);
});

test("decision: a tour says the ones that count", () => {
  assert.equal(spokenDecision(decisionOf(FULL).decision, true), "The decision was: Postgres instead of DynamoDB. Orders need transactions across three tables.");
  assert.equal(spokenDecision(decisionOf("Use `Kafka`\nWhy: It keeps the order. It is fast. We know it").decision, true), "We decided to use Kafka. It keeps the order.");
  assert.equal(spokenDecision(decisionOf("Use Kafka\nWhy: It keeps the order. It is fast. We know it").decision, false), "We decided to use Kafka. It keeps the order. It is fast.");
  assert.equal(spokenDecision(decisionOf("Don't retry in the worker\nWhy: It blocks").decision, true), "We decided not to retry in the worker. It blocks.");
  assert.equal(spokenDecision(decisionOf("Use Kafka").decision, true), "We decided to use Kafka.");
  assert.equal(spokenDecision(decisionOf("Postgres statt DynamoDB\nWhy: Alles wird zusammen gespeichert. Oder nichts.").decision, true, false), "Postgres statt DynamoDB. Alles wird zusammen gespeichert.");
  for (const status of ["proposed", "rejected", "replaced", "deprecated"]) assert.equal(spokenDecision(decisionOf(`A\nstatus: ${status}`).decision, true), "", status);
});

test("decision: a part of its topic", () => {
  const block = `\`\`\`decision\n${FULL}\n\`\`\``;
  const c = open(`# T\n\n## One\n\nText\n\n${block}\n\nMore\n\n## Why\n\n${block}\n`);
  assert.deepEqual(c.topics.map((t) => t.parts.map((p) => p.kind)), [["text", "decision", "text"], ["decision"]]);
  assert.deepEqual(decisionsIn(c.topics).map((d) => d.topic), ["one", "why"]);
  assert.deepEqual(decisionsIn(open("```decision\nstatus: accepted\n```").topics), [], "one without a title is only shown in its topic");
  assert.deepEqual(c.topics.flatMap((t) => t.parts).filter(isShown), []);
  assert.ok(!c.topics.some(onlyAsks), "a tour has something to say about it");
  assert.deepEqual(countOf(c.topics), { docs: 2, arch: 0, db: 0, api: 0, slides: 0 });
  assert.ok(isSample("md", block));
  assert.equal(c.adr, undefined);
});

test("decision: files that are one, as people have them", () => {
  const nygard = (status) => `# 12. Use Postgres\n\nDate: 2026-03-14\n\n## Status\n\n${status}\n\n## Context\n\nText\n\n## Decision\n\nText\n\n## Consequences\n\nText\n`;
  assert.deepEqual(open(nygard("Accepted")).adr, { status: "accepted", date: "2026-03-14", by: undefined });
  assert.deepEqual(open(nygard("Accepted\n\nSuperceded by [13. Use Aurora](0013-use-aurora.md)")).adr, { status: "replaced", date: "2026-03-14", by: { title: "13. Use Aurora", href: "0013-use-aurora.md" } });
  assert.equal(open(nygard("Accepted\n\nSupercedes [3. Use files](0003-use-files.md)")).adr.status, "accepted");
  const madr = "## Context and Problem Statement\n\nText\n\n## Decision Drivers\n\n* One\n\n## Considered Options\n\n* A\n\n## Decision Outcome\n\nA\n\n### Consequences\n\n* Good\n";
  assert.deepEqual(open(`---\nstatus: "proposed"\ndate: 2026-03-14\n---\n# Use Postgres\n\n${madr}`).adr, { status: "proposed", date: "2026-03-14", by: undefined });
  assert.deepEqual(open(`# Use Postgres\n\n* Status: superseded by ADR-0123\n* Date: 2021-04-05\n\n${madr}`).adr, { status: "replaced", date: "2021-04-05", by: { title: "ADR-0123" } });
  assert.deepEqual(open(`---\nstatus: "{proposed | rejected}"\n---\n# T\n\n${madr}`).adr, { status: undefined, date: "", by: undefined }, "a template has no status yet");
  // The headings may be in code, or mean something else.
  assert.equal(open(`# How we write ADRs\n\n\`\`\`md\n${nygard("Accepted")}\`\`\`\n`).adr, undefined);
  assert.equal(open("# Trip\n\n## Context\n\nText\n\n## Decision\n\nText\n").adr, undefined);
  assert.equal(open("# Shop\n\n## Status\n\nAccepted\n").adr, undefined);
});

test("decision: the example and what AI tools are told can be read", () => {
  const shop = open(read("examples/online-shop.md"));
  const told = open(/^````md\n(```decision[\s\S]*?)^````$/m.exec(read("apps/web/public/llms-full.txt"))[1]);
  for (const c of [shop, told]) for (const d of decisionsIn(c.topics)) assert.deepEqual(d.hints, []);
  assert.equal(decisionsIn(told.topics).length, 1);
  const all = decisionsIn(shop.topics);
  assert.equal(all.length, 3);
  assert.ok(all.filter((d) => d.decision.by).every((d) => replacementOf(d.decision, all)), "it leads to the one after it");
  // Each box is one of the diagram, by its name or its id.
  const diagram = shop.topics.flatMap((t) => t.parts).find((p) => p.kind === "diagram").md;
  for (const box of boxesOf(all)) assert.ok(diagram.includes(`"${box}"`) || new RegExp(`^\\s*${box} "`, "m").test(diagram), box);
});
