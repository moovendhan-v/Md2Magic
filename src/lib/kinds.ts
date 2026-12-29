import { animationFor } from "@/animations";
import type { Scene } from "./film.ts";

/** One colour for each family of scenes: in the text, on the timeline and among the effects. White can be read on all of them. */
const OF = {
  words: ["#be123c", ["title", "words", "punch", "quote"]],
  lists: ["#b45309", ["cards", "steps", "checklist", "timeline", "chat", "cycle", "layers", "hub"]],
  data: ["#047857", ["number", "bars", "line", "compare", "versus"]],
  code: ["#0e7490", ["code", "diff", "terminal"]],
  diagram: ["#6d28d9", ["diagram"]],
  slide: ["#1d4ed8", ["slide"]],
} as const;
const COLOR = new Map<string, string>(Object.values(OF).flatMap(([color, ids]) => ids.map((id) => [id, color] as const)));
export const colorOf = (animation: string) => COLOR.get(animation) ?? "#52525b";
export const animationOf = (scene: Scene & { credit?: boolean }, version: number) => animationFor(scene, version).id;
