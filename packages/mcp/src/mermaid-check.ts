import { existsSync } from "node:fs";
import type { SlideEngine } from "../../../src/engine/engine";
import { validateDeck, type Validation } from "../../../src/engine/deck-tools";

type Parse = (code: string) => Promise<unknown>;

/** Mermaid itself, built next to the server (see build.mjs) and only loaded for a deck that has such a diagram. */
let parser: Promise<Parse | undefined> | undefined;
const load = () =>
  (parser ??= (async () => {
    const at = new URL("./mermaid/mermaid-parse.js", import.meta.url);
    return existsSync(at) ? ((await import(at.href)) as { parse: Parse }).parse : undefined;
  })().catch(() => undefined));

const RESERVED = /^\s*(?:class|style|classDef|direction|title)\s+[|}o]|--[|{o]+\s*(?:class|style|classDef|direction|title)\s*:/im;

/** What the engine finds, and what Mermaid would refuse to draw. */
export async function checkDeck(ctx: { engine: SlideEngine }, markdown: string, parse?: Parse): Promise<Validation> {
  const found = validateDeck(ctx, markdown);
  const diagrams = [...markdown.matchAll(/^```mermaid[^\n]*\n([^]*?)^```/gm)];
  const check = diagrams.length ? (parse ?? (await load())) : undefined;
  if (!check) return found;
  for (const d of diagrams) {
    try {
      await check(d[1]);
    } catch (e) {
      const said = String((e as Error)?.message ?? e).split("\n");
      const hint = /^\s*erDiagram/.test(d[1]) && RESERVED.test(d[1]) ? ' Words such as class and style are reserved in an erDiagram: use another name, or put it in quotes: "CLASS".' : "";
      const inside = Number(/on line (\d+)/.exec(said[0])?.[1] ?? 1);
      const last = d[1].trimEnd().split("\n").length;
      found.problems.push({ line: markdown.slice(0, d.index).split("\n").length + Math.min(inside, last), severity: "error", message: `Mermaid cannot draw this diagram: ${said.slice(0, 2).join(" ").trim()}.${hint}` });
      found.ok = false;
    }
  }
  return found;
}
