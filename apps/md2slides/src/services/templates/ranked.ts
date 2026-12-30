import type { TemplateRecord } from "@/engine/types";
import { createLibrary, type Library } from "@/domain/search/library";
import { MODEL_PATH, readModel, type Meaning } from "@/domain/search/meaning";

/** Fetched with the first search. Without it, the search goes by words. */
export async function loadMeaning(): Promise<Meaning> {
  const res = await fetch(MODEL_PATH);
  if (!res.ok) throw new Error(`The search model did not load (${res.status})`);
  return readModel(await res.arrayBuffer());
}

/** Fits at least this much of what the best one does. The rest would only look like a guess. */
const CLOSE = 0.6;
const MOST = 36;

/** Templates that fit a question, best first. Those with the typed letters in the name lead, so that half a word finds them too. */
export class RankedSearch {
  private library?: Library;
  private of = "";
  private meaning?: Meaning;

  async find(records: TemplateRecord[], q: string, meaning?: Meaning): Promise<TemplateRecord[]> {
    const key = records.map((r) => `${r.id}:${r.md.length}:${r.name}`).join("\n");
    if (!this.library || this.of !== key) {
      const phrases: Record<string, string> = (await import("@/data/search/phrases.json")).default;
      this.library = createLibrary(
        records.map((r) => ({
          id: r.id,
          kind: r.code ? "layout" : "deck",
          name: r.name,
          category: r.cat,
          description: r.description ?? "",
          markdown: r.md,
          phrases: phrases[r.id.replace(/^(?:community|code)-/, "")]?.split(";").map((w) => w.trim()),
        })),
      );
      this.of = key;
      this.meaning = undefined;
    }
    if (meaning && this.meaning !== meaning) this.library.understand((this.meaning = meaning));

    const typed = q.trim().toLowerCase();
    const named = records.filter((r) => ` ${r.name.toLowerCase()}`.includes(` ${typed}`)).map((r) => r.id);
    const ranked = this.library.rank(q);
    const close = ranked.filter((r) => r.score >= CLOSE * ranked[0].score).slice(0, MOST);
    const at = new Map(records.map((r) => [r.id, r]));
    return [...new Set([...named, ...close.map((r) => r.item.id)])].map((id) => at.get(id)!);
  }
}
