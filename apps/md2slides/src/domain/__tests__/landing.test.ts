import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMMUNITY_TEMPLATES } from "@/data";
import { DEMOS, SHELVES } from "@/features/landing/content";

describe("landing page", () => {
  it("shows templates that exist, drawn without code of their own", () => {
    for (const id of SHELVES.flatMap((s) => s.ids)) {
      expect(COMMUNITY_TEMPLATES.some((t) => t.id === `community-${id}`), id).toBe(true);
      const cover = readFileSync(`community/templates/${id}/deck.md`, "utf8").split(/^---$/m)[0];
      expect(cover, `the first slide of ${id} has a layout of its own`).not.toContain("custom:");
      expect(existsSync(`community/templates/${id}/template.html`), `${id} has its own HTML`).toBe(false);
    }
  });
  it("gives every shelf the same number of templates, each only once", () => {
    const ids = SHELVES.flatMap((s) => s.ids);
    expect(SHELVES.every((s) => s.ids.length === 6)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("starts each demo with its look, so the first word to change is there", () => {
    for (const d of DEMOS) expect(d.md.startsWith("---\n"), d.name).toBe(true);
  });
});
