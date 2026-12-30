import { fullLabel } from "@/domain/dsl/parse";
import type { Box, Scene } from "@/domain/layout/types";

const same = (name: string) => name.toLowerCase().replace(/\s*\|\s*/g, " | ").replace(/\s+/g, " ").trim();

/**
 * The boxes that a page around this one has something to say about. It knows them by their name, by their name with the
 * small text (`Orders | Aurora`), or by their id. `names` are those that were used, so that it finds its own again.
 */
export function markedIn(scene: Pick<Scene, "nodes" | "groups">, names: readonly string[]): { id: string; label: string; at: Box; group: boolean; names: string[] }[] {
  const of = (b: { id: string; label: string; note?: string }) => {
    const own = [b.id, b.label, fullLabel(b)].map(same);
    return names.filter((n) => own.includes(same(n)));
  };
  return [...scene.groups.map((g) => ({ b: g, group: true })), ...scene.nodes.map((n) => ({ b: n, group: false }))].flatMap(({ b, group }) => {
    const mine = of(b);
    return mine.length ? [{ id: b.id, label: fullLabel(b).replaceAll(" | ", ", "), at: { x: b.x, y: b.y, width: b.width, height: b.height }, group, names: mine }] : [];
  });
}
