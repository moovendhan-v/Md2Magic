import { describe, expect, it } from "vitest";
import { loneSlide } from "@/domain/source/lone-slide";
import type { Deck } from "@/engine/types";

const src = "---\ntitle: All\ncompany: Acme\nfont: plex\n---\n# Hello ${company}\n<!-- @ana: right? -->\n\n---\n\n## Two\n- a\n";
const deck = { meta: { title: "All", company: "Acme", font: "plex" }, slides: [{ startLine: 5 }, { startLine: 9 }] } as unknown as Deck;

describe("a slide that stands alone", () => {
  it("takes along the look and the variables it uses, and no comments", () => {
    expect(loneSlide(src, deck, 0, { theme: "night", accent: "#111111", font: "mono" })).toBe("---\ntheme: night\nfont: plex\ncompany: Acme\n---\n# Hello ${company}\n");
    expect(loneSlide(src, { ...deck, meta: {} }, 1)).toBe("## Two\n- a\n");
  });
});
