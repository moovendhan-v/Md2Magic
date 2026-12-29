import type { Animation } from "./kit";
import type { TimedScene } from "@/lib/time";

/** Every folder beside this file is an animation: a new one only needs to be there. */
const found = import.meta.glob<{ default: Animation }>("./*/index.ts", { eager: true });
export const ANIMATIONS: Animation[] = Object.values(found).map((m) => m.default);

export function animationFor(scene: TimedScene): Animation {
  const chosen = scene.use && ANIMATIONS.find((a) => a.id === scene.use);
  return chosen || ANIMATIONS.reduce((best, a) => (a.suits(scene) > best.suits(scene) ? a : best));
}
