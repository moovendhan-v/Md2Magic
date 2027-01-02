import catalog from "../../examples/catalog.json";
import { readDoc, shotsOf } from "./doc";
import { find } from "./find";

/** The editor and MCP share the same files, descriptions and search terms. */
const notes: Record<string, { about: string; like?: string }> = catalog;
const files = import.meta.glob<string>("../../examples/**/*.md", { eager: true, query: "?raw", import: "default" });
export const EXAMPLES = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, md]) => {
    const id = path.slice("../../examples/".length, -3);
    const genre = id.includes("/") ? id.split("/")[0] : "Technology";
    const note = notes[id] ?? { about: "" };
    const doc = readDoc(md);
    const { theme, accent, font, background, sizes } = doc.settings;
    const title = doc.title;
    const look = { theme, accent, font, background, sizes: sizes.map((s) => s.id) };
    const like = [title, genre, ...look.sizes, theme, font, background, note.like].join("; ");
    return { id, title, genre, about: note.about, like, look, md, settings: doc.settings, count: shotsOf(doc).length };
  });

export const GENRES = [...new Set(EXAMPLES.map((e) => e.genre))].sort((a, b) => a.localeCompare(b));

export function templatesFor(words: string, opts?: { genre?: string; limit?: number; offset?: number }) {
  const genre = opts?.genre?.trim().toLowerCase();
  const pool = genre ? EXAMPLES.filter((e) => e.genre.toLowerCase() === genre) : EXAMPLES;
  const hits = find(pool, words);
  const start = Math.max(0, opts?.offset ?? 0);
  const limit = opts?.limit !== undefined && opts.limit > 0 ? opts.limit : undefined;
  return limit !== undefined ? hits.slice(start, start + limit) : hits.slice(start);
}
