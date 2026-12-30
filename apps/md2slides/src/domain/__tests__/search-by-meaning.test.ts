import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import codeTemplates from "@/data/code-templates.json";
import community from "@/data/community.generated.json";
import phrases from "@/data/search/phrases.json";
import snippets from "@/data/snippets.json";
import templates from "@/data/templates.json";
import { createLibrary, example, libraryItems } from "../search/library";
import { readModel } from "../search/meaning";

const items = libraryItems({ templates: [...templates, ...community.templates], layouts: codeTemplates, blocks: snippets, phrases });
const library = createLibrary(items);
const file = readFileSync("public/search/model.bin");
library.understand(readModel(file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer));
const ids = (q: string, limit = 5) => library.search(q, { limit }).map((h) => h.id);

const questions = readFileSync("src/data/search/questions.txt", "utf8")
  .split("\n")
  .filter((l) => l.includes(" | ") && !l.startsWith("#"))
  .map((l) => l.split(" | "))
  .map(([q, fits]) => ({ q, fits: fits.split(" ") }));
const share = (list: typeof questions, first: number) => list.filter(({ q, fits }) => ids(q, first).some((id) => fits.includes(id))).length / list.length;

describe("search by meaning", () => {
  it("has questions and phrases for entries that exist", () => {
    const known = new Set(items.map((i) => i.id));
    expect([...questions.flatMap((q) => q.fits), ...Object.keys(phrases)].filter((id) => !known.has(id))).toEqual([]);
  });
  it("finds a fitting entry for everyday questions", () => {
    const heldOut = questions.filter((_, i) => i % 3 === 2);
    console.log(`first three: ${share(questions, 3).toFixed(2)}, held out: ${share(heldOut, 3).toFixed(2)}; first five: ${share(questions, 5).toFixed(2)}`);
    expect(share(questions, 3)).toBeGreaterThanOrEqual(0.88);
    expect(share(heldOut, 5)).toBeGreaterThanOrEqual(0.88);
  });
  it.each([["k8s", "kubernetes-basics"], ["CORS", "cors-explained"], ["redis", "redis-more-than-a-cache"], ["make a talk about kubernetes for my team", "kubernetes-basics"]])("still knows names: %s", (q, id) => expect(ids(q)[0]).toBe(id));
  it.each(["", "the of and", "zzxxqq", "asdf qwer", "!!!"])("finds nothing for %j", (q) => expect(ids(q)).toEqual([]));
  it.each([
    ["undo a failing canary deployment for checkout", "canary-rollback"],
    ["change a JSON response field for older clients", "api-field-rename"],
    ["should we index notes locally for offline search?", "offline-search-decision"],
    ["the queue delivered a job twice", "duplicate-job-delivery"],
    ["autocomplete shows results from a previous request", "stale-search-results"],
    ["backfill a required column in Postgres", "required-column-backfill"],
  ])("suggests a developer deck for %s", (query, id) => {
    const hits = library.search(query, { kind: "deck", limit: 3 });
    expect(hits.map((hit) => hit.id)).toContain(id);
    expect(hits.find((hit) => hit.id === id)?.description).toBeTruthy();
    expect(example(library, id)?.markdown).toMatch(/^---\n[\s\S]*style: /);
  });
  it("names the slide that fits, and gives it alone", () => {
    const hit = library.search("undo a git commit").find((h) => h.id === "git-undo-guide")!;
    const one = example(library, hit.id, hit.best_slide!.number)!;
    expect(one.markdown).toContain(hit.best_slide!.title);
    expect(one.markdown).not.toMatch(/^---$/m);
    expect(example(library, hit.id, 99)).toBeNull();
  });
});
