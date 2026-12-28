import { readFileSync } from "node:fs";
import mermaid from "mermaid";
import { describe, expect, it } from "vitest";
import { loadNodeEngine } from "@/engine/node";
import { checkDeck } from "../mermaid-check";

const ctx = { engine: loadNodeEngine(() => readFileSync("public/wasm/slide_engine_bg.wasm")) };
const parse = (code: string) => mermaid.parse(code);
const deck = (code: string) => `# Data\n\n\`\`\`mermaid\n${code}\n\`\`\`\n`;

describe("Mermaid diagrams in a deck", () => {
  it("lets a good one pass", async () => expect(await checkDeck(ctx, deck("erDiagram\n  SCHOOL ||--o{ PUPIL : has"), parse)).toMatchObject({ ok: true, problems: [] }));
  it("says where and why Mermaid would fail", async () => {
    const found = await checkDeck(ctx, deck("erDiagram\n  SCHOOL ||--o{ CLASS : has"), parse);
    expect(found.ok).toBe(false);
    expect(found.problems[0]).toMatchObject({ line: 5, severity: "error" });
    expect(found.problems[0].message).toMatch(/reserved/);
  });
});
