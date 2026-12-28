import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { appOf, canvasOf, changesOf, countOf, isSample, linkIn, remarks, slideTitles } from "../../web/src/lib/canvas.ts";

const FILE = `---
app: md2docs
---
# Notifications

Why we have them.

## ECS architecture

@summary: How it runs.

\`\`\`md2arch
# a comment, not a heading
web -> api
\`\`\`

![ECS](notify.ecs.svg "md2arch")

@note 1: It starts here.

### Details

| a | b |

## SMS notifications

\`\`\`\`md2slides
# First

\`\`\`js
---
\`\`\`

---

## Second
\`\`\`\`

\`\`\`bash
## not a topic
\`\`\`

## SMS notifications

\`\`\`arch
Shop => API: HTTPS
\`\`\`
`;
const open = (text, app = "docs", path = "docs/notify.md") => canvasOf({ text, app, path });

test("a file is taken apart into topics with text, diagrams and slides", () => {
  const c = open(FILE);
  assert.equal(c.title, "Notifications");
  assert.deepEqual(c.topics.map((t) => [t.id, t.parts.map((p) => p.kind)]), [
    ["overview", ["text"]],
    ["ecs-architecture", ["text", "diagram", "text"]],
    ["sms-notifications", ["slides", "text"]],
    ["sms-notifications-2", ["diagram"]],
  ]);
  const [, diagram, after] = c.topics[1].parts;
  assert.equal(diagram.app, "arch");
  assert.match(diagram.md, /^## ECS architecture\n\n@summary: How it runs\.\n\n```md2arch\n# a comment, not a heading\nweb -> api\n```\n/);
  assert.match(diagram.md, /@note 1: It starts here/);
  assert.doesNotMatch(diagram.md, /Details/);
  assert.doesNotMatch(after.md, /notify\.ecs\.svg/);
  assert.deepEqual(c.topics[2].parts[0].titles, ["First", "Second"]);
  assert.match(c.topics[2].parts[1].md, /## not a topic/);
  assert.equal(c.topics[3].parts[0].app, "slides");
  assert.deepEqual(countOf(c.topics), { docs: 4, arch: 2, db: 0, api: 0, slides: 2 });
});

test("decks, single diagrams and files without headings open too", () => {
  const deck = open("---\napp: md2slides\ntitle: Q3\n---\n# Hello\n\n---\n\nJust text\n\n---\n\n:::cards\n:::\n", "slides");
  assert.equal(deck.title, "Q3");
  assert.deepEqual(deck.topics[0].parts[0].titles, ["Hello", "Just text", "Slide 3"]);
  assert.match(open("a -> b", "arch", "old.arch").topics[0].parts[0].md, /```md2arch\na -> b\n```/);
  assert.deepEqual(open("Only text").topics.map((t) => [t.title, t.parts.length]), [["Overview", 1]]);
  assert.deepEqual(open("").topics, []);
  assert.equal(open("```md2arch\na -> b").topics[0].parts[0].kind, "diagram");
  assert.deepEqual(slideTitles("Text\r\n"), ["Text"]);
});

test("what is only for reading aloud is not shown", () => {
  assert.equal(remarks("@audio 2: psst\n<!-- @note hidden -->\nmail@note.com").trim(), "mail@note.com");
  assert.equal(remarks("@note 2: It **waits**.").trim(), "> **Note · step 2:** It **waits**.");
  assert.equal(remarks("Write `<!-- covers: a -->` here<!-- not shown -->."), "Write `<!-- covers: a -->` here.");
  assert.equal(remarks("@down cache: The API is slower.\n@down nothing said").trim(), "> **Down · cache:** The API is slower.\n\n@down nothing said");
  assert.equal(remarks("@down cache: Langsamer.", true).trim(), "> \u2063**cache:** Langsamer.");
});

test("versions are compared by topic", () => {
  const before = open("# A\n\n## One\n\nx\n\n## Two\n\ny\n\n## Old\n\nz\n");
  const { changes, removed } = changesOf(open("# A\n\n## One\n\nx\n\n## Two\n\ny2\n\n## New\n\nw\n"), before);
  assert.deepEqual([...changes], [["two", "changed"], ["new", "new"]]);
  assert.deepEqual(removed.map((t) => t.title), ["Old"]);
});

test("the example that AI tools learn from is taken apart as they are told", () => {
  const read = (name) => readFileSync(new URL(`../../web/public/${name}`, import.meta.url), "utf8");
  const c = open(/^`````md\n([\s\S]*?)^`````$/m.exec(read("llms-full.txt"))[1]);
  assert.equal(c.title, "Notifications");
  assert.deepEqual(c.topics.map((t) => [t.title, t.parts.map((p) => p.kind)]), [
    ["Overview", ["text"]],
    ["ECS architecture", ["text", "diagram", "text"]],
    ["SMS notifications", ["text", "slides"]],
  ]);
  assert.deepEqual(c.topics[2].parts[1].titles, ["SMS notifications", "Why a queue", "A job"]);
  const { tools } = JSON.parse(read("utcp.json"));
  assert.equal(new Set(tools.map((t) => t.name)).size, tools.length);
  for (const t of tools) assert.match(t.tool_call_template.url, /^https:\/\/md2(magic|docs|arch|slides)\.cybertechmind\.com\//);
});

test("an example written as code stays as it is, and can be shown", () => {
  const sample = "## Shop\n\n@summary: How it runs.\n\n```md2arch\na -> b\n```\n";
  const text = `@summary: Outside.\n\n\`\`\`\`md\n${sample}\`\`\`\``;
  assert.match(remarks(text), /> \*\*Summary:\*\* Outside\./);
  assert.ok(remarks(text).includes(sample));
  assert.ok(isSample("md", sample));
  assert.ok(!isSample("md", "# Only text"));
  assert.ok(!isSample("bash", sample));
});

test("links in a file lead to files here, or out", () => {
  const at = { repo: "a/b", file: "docs/shop.md" };
  assert.equal(linkIn("../examples/one%20shop.md#talk", at).file, "examples/one shop.md");
  assert.deepEqual(linkIn("run.sh", at), { href: "https://github.com/a/b/blob/HEAD/docs/run.sh" });
  assert.deepEqual(linkIn("https://x.y/z.md", at), { href: "https://x.y/z.md" });
  assert.deepEqual(linkIn("#talk", at), { href: "#talk" });
});

test("a file is slides when it says so itself, not in an example", () => {
  assert.equal(appOf("---\napp: md2slides\n---\n# Talk"), "slides");
  assert.equal(appOf("---\r\ntitle: x\r\napp: \"md2slides\"\r\n---\r\n# Talk"), "slides");
  assert.equal(appOf("# How to\n\n```md\n---\napp: md2slides\n---\n```\n"), "docs");
  assert.equal(appOf("---\ntitle: x\n---\n\napp: md2slides\n"), "docs");
  assert.equal(appOf("a -> b", "docs/x.arch"), "arch");
});

test("canvas: what stands below code in a list stays in its item", () => {
  const [topic] = canvasOf({ text: "# T\n\n1. One\n\n   ```sh\n   ls\n   ```\n\n   - in one\n\n2. Two\n", app: "docs", path: "a.md" }).topics;
  assert.deepEqual(topic.parts, [{ kind: "text", md: "1. One\n\n   ```sh\n   ls\n   ```\n\n   - in one\n\n2. Two" }]);
});

test("a database is a part of a file, or a file of its own", () => {
  const { topics } = canvasOf({ text: "# Shop\n\n## Orders\n\nWhy.\n\n```dbml\nTable orders { id int }\n```\n", app: "docs", path: "shop.md" });
  assert.deepEqual(topics[0].parts.map((p) => p.kind), ["text", "database"]);
  assert.deepEqual(topics[0].parts[1], { kind: "database", name: "Orders", md: "Table orders { id int }" });
  assert.equal(countOf(topics).db, 1);
  assert.equal(appOf("Table a { id int }", "db/shop.dbml"), "db");
  assert.deepEqual(canvasOf({ text: "Table a { id int }", app: "db", path: "db/shop.dbml" }).topics.map((t) => [t.title, t.parts[0].kind]), [["shop", "database"]]);
  const api = "openapi: 3.1.0\ninfo: { title: Shop API }\n";
  assert.deepEqual(canvasOf({ text: `## Orders\n\n\`\`\`openapi\n${api}\`\`\`\n`, app: "docs", path: "shop.md" }).topics[0].parts.map((p) => [p.kind, p.name]), [["api", "Orders"]]);
  assert.equal(appOf(api, "api/shop.yaml"), "api");
  assert.deepEqual(canvasOf({ text: api, app: "api", path: "api/shop.yaml" }).topics.map((t) => [t.title, t.parts[0].kind]), [["Shop API", "api"]]);
  assert.equal(linkIn("openapi.yaml", { repo: "a/b", file: "docs/x.md" }).file, "docs/openapi.yaml");
  assert.equal(linkIn("ci.yaml", { repo: "a/b", file: "docs/x.md" }).file, undefined);
  assert.equal(linkIn("../db/shop.dbml", { repo: "a/b", file: "docs/x.md" }).file, "db/shop.dbml");
});
