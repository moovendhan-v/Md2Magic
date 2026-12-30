import { describe, expect, it } from "vitest";
import { parse } from "@/domain/dsl/parse";
import { ICON_NAMES } from "@/domain/icons/registry";
import { AI_RESULT, DEMOS, PLAY } from "@/features/front/content";

describe("the diagrams of the front page", () => {
  const all = [...DEMOS.map((d) => d.source), AI_RESULT, PLAY.split("```")[1].replace("md2arch\n", "")];
  it("have no mistakes, and only icons that exist", () => {
    for (const source of all) {
      const { diagram, problems } = parse(source);
      expect(problems).toEqual([]);
      for (const n of diagram.nodes) if (n.icon) expect(ICON_NAMES).toContain(n.icon);
    }
  });
  it("are of the kind that the tab says", () => {
    for (const d of DEMOS) expect(parse(d.source).diagram.kind).toBe(d.kind);
  });
});
