import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import JSZip from "jszip";
import { Packer } from "docx";
import { parseMarkdown, allBlocks } from "../src/lib/parser.ts";
import { blocksToHtml } from "../src/lib/renderHtml.ts";
import { parseFrontMatter } from "../src/lib/frontMatter.ts";
import { exportDocx } from "../src/lib/exportDocx.ts";
import { fileStyles } from "../src/lib/styles.ts";
import { getPageGeometry } from "../src/lib/page.ts";
import { TEMPLATES } from "../src/lib/templates.ts";
import { parseArchitecture } from "../src/lib/architecture/parse.ts";
import { layout } from "../src/lib/architecture/layout.ts";
import { drawnOf, route } from "../src/lib/architecture/route.ts";
import { renderArchitecture, ICON_NAMES } from "../src/lib/architecture/render.ts";
import { drawArchitecture } from "../src/lib/architecture/index.ts";
import { LOOK_NAMES, lookIn, lookOf } from "../src/lib/architecture/looks.ts";
import { SNIPPETS } from "../src/lib/snippets.ts";

const example = readFileSync(new URL("../public/examples/solution-design.md", import.meta.url), "utf8");
const blocksOf = (text) => [...text.matchAll(/```architecture\n([\s\S]*?)```/g)].map((m) => m[1]);
const styles = blocksOf(readFileSync(new URL("../public/examples/diagram-styles.md", import.meta.url), "utf8"));
const diagrams = [...blocksOf(example), ...styles, ...LOOK_NAMES.map((name) => `${blocksOf(example)[0]}\nstyle: ${name}`)];
const st = TEMPLATES.proposal.styles;

test("layout blocks nest, and share headings and footnotes with the document", () => {
  const [columns, heading, notes] = parseMarkdown("::: columns 2:1\n::: panel Cost | per month [blue]\n## Same\n\nText[^1]\n:::\n+++\n```md\n:::\n```\n:::\n\n## Same\n\n[^1]: a note");
  assert.deepEqual(columns.widths, [2, 1]);
  const [panel] = columns.columns[0];
  assert.equal(panel.kind, "panel");
  assert.equal(panel.color, "#1d4ed8");
  assert.equal(panel.small[0].text, "per month");
  assert.equal(columns.columns[1][0].text, ":::", "a fence inside code closes nothing");
  assert.equal(panel.columns[0][0].id, "same");
  assert.equal(heading.id, "same-1");
  assert.equal(notes.notes.length, 1);
  assert.equal(allBlocks([columns, heading]).filter((b) => b.type === "heading").length, 2);
});

test("steps, figures and Docusaurus callouts are read, and other ::: lines stay text", () => {
  const [steps, figures, callout, text] = parseMarkdown("::: steps\n1. **Ask** Say it\n   again.\n2. **Check**: Look.\n:::\n\n::: figures\n- **$40** Storage | a month\n:::\n\n:::tip Good to know\nIt works.\n:::\n\n::: unknown\nx\n:::");
  assert.deepEqual(steps.cards.map((c) => [c.number, c.title[0].text, c.text[0].text]), [[1, "Ask", "Say it again."], [2, "Check", "Look."]]);
  assert.equal(figures.cards[0].small[0].text, "a month");
  assert.equal(callout.type, "callout");
  assert.equal(callout.alertTitle, "Good to know");
  assert.equal(text.type, "paragraph");
  assert.equal(parseMarkdown("::: columns\nnot closed yet")[0].type, "paragraph");
});

test("nothing in a layout block can inject markup", () => {
  const html = blocksToHtml(parseMarkdown('::: panel <img src=x onerror=alert(1)> [red"]\n<b>\n:::\n\n::: steps\n1. **<script>** <i>\n:::'), st);
  assert.ok(!/<script>|<img src=x|<i>/.test(html));
});

test("the file sets the page, its margins, header and footer", () => {
  const { page, meta } = parseFrontMatter('---\ntitle: Plan\npage: landscape\nmargin: wide\nheader: none\nfooter: "{{title}} | Page {{page}}"\n---\n');
  assert.equal(meta.title, "Plan");
  const styles = fileStyles(st, page);
  const geom = getPageGeometry(styles.page);
  assert.deepEqual([geom.width, geom.height, geom.marginLeft], [1123, 794, 113]);
  assert.equal(styles.footer.leftText, "{{title}}");
  assert.equal(styles.footer.rightText, "Page {{page}}");
  assert.equal(styles.header.enabled, false);
  assert.equal(getPageGeometry(st.page).width, 794);
});

test("a table row can be lifted out", () => {
  const [table] = parseMarkdown("| a | b |\n|---|---|\n| ==x== | 1 |\n| y | 2 |");
  assert.deepEqual(table.marked, [0]);
  assert.equal(table.rows[0][0][0].text, "x");
});

test("no box of a diagram covers another, and no line runs through one", () => {
  for (const source of diagrams) {
    const arch = parseArchitecture(source);
    layout(arch, 1000);
    const cards = [...arch.boxes.values()].filter((b) => b.type === "card");
    for (const a of cards) for (const b of cards) {
      if (a !== b) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} covers ${b.id}`);
    }
    const ways = route(arch);
    assert.equal(ways.length, arch.edges.length, "every line is drawn");
    for (const { edge, points } of ways) {
      for (const card of cards) for (const c of drawnOf(card)) {
        if (card.id === edge.from || card.id === edge.to) continue;
        points.slice(1).forEach((p, i) => {
          const q = points[i];
          const through = Math.min(p[0], q[0]) < c.x + c.w - 1 && Math.max(p[0], q[0]) > c.x + 1 && Math.min(p[1], q[1]) < c.y + c.h - 1 && Math.max(p[1], q[1]) > c.y + 1;
          assert.ok(!through, `${edge.from} → ${edge.to} runs through ${card.id}`);
        });
      }
    }
    for (const [, name] of source.matchAll(/icon: ([\w-]+)/g)) assert.ok(ICON_NAMES.includes(name), name);
  }
});

test("a diagram says what is wrong, escapes its text, and copes with circles", () => {
  assert.throws(() => renderArchitecture('group a "A" {\n x "X"'), /not closed/);
  assert.throws(() => renderArchitecture("a -> b\n???"), /Line 2/);
  assert.throws(() => renderArchitecture("# only a comment"), /nothing to draw/);
  assert.ok(renderArchitecture("a -> b\n???", 0, true).svg.includes(">b<"), "blocks of md2arch skip what they don't know");
  const { svg } = renderArchitecture('a "<script>x</script> | & more" [icon: __proto__, color: "red/><x"]\na -> b\nb -> a\na -> a');
  assert.ok(!svg.includes("<script") && !svg.includes("<x"));
  for (const text of Object.values(SNIPPETS)) for (const [, code] of text.matchAll(/```architecture\n([\s\S]*?)```/g)) assert.ok(renderArchitecture(code, 628).width > 100);
});

test("Word gets the diagram, the columns and turned pages", async () => {
  const { meta, page } = parseFrontMatter(example);
  const doc = await exportDocx(parseMarkdown(example), fileStyles(st, page), "x", { documentMeta: meta });
  const zip = await JSZip.loadAsync(await Packer.toBuffer(doc));
  const xml = await zip.file("word/document.xml").async("string");
  assert.match(xml, /w:orient="landscape"/);
  assert.match(xml, /<w:pgSz w:w="16838" w:h="11906"/);
  assert.equal(Object.keys(zip.files).filter((f) => /media\/.*\.svg$/.test(f)).length, 2);
  assert.ok(xml.includes("Approvals needed") && xml.includes("Release 2: send today"));
  assert.ok(!/:::|\+\+\+|==/.test(xml.replace(/<[^>]+>/g, " ")), "no marks are left over");
});

test("each of the ten styles has an example, and draws it in its own way", async () => {
  assert.deepEqual(styles.map(lookOf), LOOK_NAMES);
  const plain = blocksOf(example)[0];
  const drawn = await Promise.all(["", ...LOOK_NAMES].map((name) => drawArchitecture(`${plain}\nstyle: ${name}`.replace(/\nstyle: $/, ""), { width: 900, height: 900 })));
  assert.equal(new Set(drawn.map((d) => d.svg)).size, LOOK_NAMES.length + 1);
  for (const { svg } of drawn) assert.ok(!/NaN|undefined|Infinity/.test(svg));
  // the drawing before is not changed by the styles after it
  assert.equal((await drawArchitecture(plain, { width: 900, height: 900 })).svg, drawn[0].svg);
});

test("a style comes from the block, or else from the file", () => {
  assert.equal(lookIn('style: "Dark Glow"'), "dark-glow");
  assert.equal(lookIn("style color-bands"), "colour-bands");
  assert.equal(lookIn("style: nothing"), "");
  assert.equal(lookIn('style "A box"'), "");
  const [one, two, three] = allBlocks(parseMarkdown("---\ndiagrams: Mono Line\n---\n```architecture\na -> b\n```\n\n```architecture\nstyle: blueprint\na -> b\n```\n\n::: panel X\n```architecture\nc -> d\n```\n:::")).filter((b) => b.type === "architecture");
  assert.deepEqual([one, two, three].map((b) => lookOf(b.text)), ["mono-line", "blueprint", "mono-line"]);
  assert.equal(lookOf(parseMarkdown("```architecture\na -> b\n```")[0].text), "", "without one it looks as before");
});
