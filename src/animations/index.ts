import type { Animation } from "./kit";
import type { Scene } from "@/lib/film";

/** Every folder beside this file is an animation: a new one only needs to be there. */
const found = import.meta.glob<{ default: Animation }>("./*/index.ts", { eager: true });
const examples = import.meta.glob<string>("./*/example.md", { eager: true, query: "?raw", import: "default" });
export const ANIMATIONS: (Animation & { example: string })[] = Object.entries(found).map(([path, m]) => ({ ...m.default, example: examples[path.replace("index.ts", "example.md")] ?? "" }));

/** What draws a scene. Without `@use` it is the one that suits best, of those that were there in the version of the file. */
export function animationFor(scene: Scene & { credit?: boolean }, version = 1): Animation {
  const chosen = scene.use && ANIMATIONS.find((a) => a.id === scene.use);
  return chosen || ANIMATIONS.filter((a) => (a.since ?? 1) <= version).reduce((best, a) => (a.suits(scene) > best.suits(scene) ? a : best));
}
