import type { Sheet } from "../lib/doc.ts";
import type { Layout } from "./kit.ts";
import { chat, code, terminal } from "./code.ts";
import { bars, compare, line, number, versus } from "./data.ts";
import { cards, checklist, points, steps, timeline } from "./lists.ts";
import { cover, diagram, picture, side, slide } from "./pictures.ts";
import { post, punch, quote, title } from "./words.ts";

export type { Layout } from "./kit.ts";
/** Every way to show an image. A new one is written in one of the files beside this one, and added here. */
export const LAYOUTS: Layout[] = [title, punch, quote, post, cards, points, steps, checklist, timeline, number, bars, line, compare, versus, code, terminal, chat, picture, side, cover, diagram, slide];

/** What draws an image. Without `@use` it is the one that suits best, of those that were there in the version of the file. */
export function layoutFor(sheet: Sheet, version = 1): Layout {
  const chosen = sheet.use && LAYOUTS.find((l) => l.id === sheet.use);
  return chosen || LAYOUTS.filter((l) => (l.since ?? 1) <= version).reduce((best, l) => (l.suits(sheet) > best.suits(sheet) ? l : best));
}
