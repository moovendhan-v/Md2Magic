import catalog from "../../examples/catalog.json";
import { readFilm } from "./film";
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
    const film = readFilm(md);
    const { theme, accent, format } = film.settings;
    const title = film.title;
    const look = { theme, accent, format };
    const like = [title, genre, format, theme, note.like].join("; ");
    return { id, title, genre, about: note.about, like, look, md, film };
  });

export const GENRES = [...new Set(EXAMPLES.map((e) => e.genre))].sort((a, b) => a.localeCompare(b));

export function templatesFor(words: string, opts?: { genre?: string; limit?: number; offset?: number }) {
  const genre = opts?.genre?.trim().toLowerCase();
  const pool = genre ? EXAMPLES.filter((e) => e.genre.toLowerCase() === genre) : EXAMPLES;
  const matched = !words.trim()
    ? pool
    : (() => {
        const hits = find(pool, words);
        return hits.filter((h) => h.score > 0 && h.score >= hits[0].score * 0.55).map((h) => h.item);
      })();
  const start = Math.max(0, opts?.offset ?? 0);
  const limit = opts?.limit !== undefined && opts.limit > 0 ? opts.limit : undefined;
  return limit !== undefined ? matched.slice(start, start + limit) : matched.slice(start);
}
