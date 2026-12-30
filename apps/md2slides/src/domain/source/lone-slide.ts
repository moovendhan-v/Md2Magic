import type { Deck } from "@/engine/types";
import { withoutComments } from "./comments";
import { buildFrontMatter } from "./frontmatter";
import { slideRange } from "./slides";

/** What a slide takes from its deck, apart from its colours: another app, such as md2video, has its own. */
const LOOK = ["theme", "font", "bg", "style", "aspect"];

/** One slide of a deck as Markdown that stands alone, with the look and the variables that it needs. */
export function loneSlide(src: string, deck: Deck, i: number, look: Record<string, string> = {}): string {
  const { L, start, end } = slideRange(src, deck, i);
  const md = withoutComments(L.slice(start, end + 1)).join("\n").trim();
  const all = { ...look, ...deck.meta };
  const used = Object.entries(all).filter(([k, v]) => v !== "" && (LOOK.includes(k) || md.includes(`\${${k}}`)));
  return used.length ? `${buildFrontMatter(Object.fromEntries(used))}\n${md}\n` : `${md}\n`;
}
