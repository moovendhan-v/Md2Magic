import { beforeAll, describe, expect, it } from "vitest";
import { fillLinks, partLinks, relink, type Files } from "@/domain/deck/links";
import { addressOf, partAt, partsIn } from "@/domain/deck/parts";
import type { SlideEngine } from "@/engine/engine";
import { getServerEngine } from "@/engine/server";

const files: Record<string, string> = {
  "docs/notes.md": "# Notes\n\n## Checkout\n\n- Cart\n- Pay\n\n## Prices\n\n| Plan | Price |\n| --- | --- |\n| Free | 0 |\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\n```ts\nconst a = 1;\n```\n",
  "docs/deck.md": "---\napp: slides\n---\n# First\n\n---\n<!-- layout: center -->\n# Second\n\n![Logo](img/logo.png)\n\n:::csv style=bar file=../data/a.csv\n:::\n",
  "docs/shop.md": "# Shop\n\n## Check out\n\n```md2arch\npage\n```\n\n## New\n\n```md2arch\npage\n```\n",
  "docs/next.md": "```slides\n# Deep\n\n![](notes.md#prices)\n```\n",
  "loop.md": "```slides\n# Round\n\n![](loop.md)\n```\n",
};
const at: Files = {
  read: (c) => {
    const path = c.find((p) => files[p]);
    return path ? { path, text: files[path] } : null;
  },
  paths: [...Object.keys(files), "docs/shop.check-out.svg", "docs/img/logo.png", "data/a.csv"],
};
let engine: SlideEngine;
beforeAll(async () => void (engine = await getServerEngine()));
const read = (md: string, path = "decks/a.md") => {
  const filled = fillLinks(md, path, at);
  return relink(engine.parse(filled.md), filled);
};

describe("parts of a file", () => {
  it("are found by heading, kind and number", () => {
    const parts = partsIn(files["docs/notes.md"], "docs/notes.md");
    expect(parts.map((p) => [p.kind, addressOf(parts, p)])).toEqual([["list", "checkout"], ["table", "table-1"], ["diagram", "diagram-1"], ["code", "code-1"]]);
    for (const p of parts) expect(partAt(parts, addressOf(parts, p))).toBe(p);
  });
});

describe("links to a part", () => {
  it("are those alone on a line, outside code", () => {
    expect(partLinks("![](a.md#x)\ntext ![](b.md)\n```\n![](c.md)\n```\n![A](../d%20e.md#3){w=50}\n![](https://x.dev/f.md)\n![](g.png)")).toEqual([
      { line: 0, ref: "a.md", at: "x" },
      { line: 5, ref: "../d%20e.md", at: "3", args: "{w=50}" },
    ]);
  });

  it("show the part, and every line stays the deck's own", () => {
    const deck = read("---\ntitle: T\n---\n\n# Mine\n\n![](../docs/notes.md#checkout)\n\n- Own\n\n---\n\n# After\n");
    const [mine, after] = deck.slides;
    expect(mine.title).toBe("Mine");
    expect(mine.imported).toBeUndefined();
    expect(mine.groups.flat()).toMatchObject([{ type: "list", line: 6, linked: "../docs/notes.md", rows: ["- Cart", "- Pay"] }, { type: "list", line: 8, rows: ["- Own"] }]);
    expect(mine.groups.flat()[1].linked).toBeUndefined();
    expect(after).toMatchObject({ title: "After", titleLine: 12 });
    expect(deck.problems.filter((p) => p.sev === "error")).toEqual([]);
  });

  it("take a whole slide, with pictures and data named from the deck", () => {
    const [slide] = read("![](../docs/deck.md#2)").slides;
    expect(slide).toMatchObject({ title: "Second", imported: "../docs/deck.md", linked: true, startLine: 0, titleLine: 0, layout: "center" });
    expect(slide.groups.flat()).toMatchObject([{ src: "../docs/img/logo.png" }, { args: { file: "../data/a.csv" } }]);
  });

  it("show a diagram of md2arch as its picture", () => {
    expect(read("# A\n\n![](../docs/shop.md#check-out)").slides[0].groups.flat()).toMatchObject([{ type: "image", src: "../docs/shop.check-out.svg", args: { fit: "contain" } }]);
    expect(read("# A\n\n![](../docs/shop.md#new)").problems).toMatchObject([{ line: 2, sev: "error", msg: expect.stringContaining("no picture yet") }]);
  });

  it("go on to further files, and come to an end", () => {
    const next = fillLinks("![](docs/next.md)", "a.md", at);
    expect(next.md).toContain("| Free | 0 |");
    expect(next.wanted).toHaveLength(2);
    expect(fillLinks("![](loop.md)", "a.md", at).md.match(/# Round/g)).toHaveLength(4);
  });

  it("say what is wrong", () => {
    const deck = read("# A\n\n![](nope.md)\n\n---\n\n# B\n\n![](../docs/notes.md#gone)");
    expect(deck.problems.map((p) => [p.line, p.msg])).toEqual([[2, "There is no file nope.md, or it can't be read here."], [8, "../docs/notes.md has nothing with the name “gone”."]]);
    expect(deck.slides[0].groups.flat()).toMatchObject([{ type: "callout" }]);
  });
});
