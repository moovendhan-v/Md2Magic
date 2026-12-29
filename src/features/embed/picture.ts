import { parseBook } from "@/domain/workspace/markdown";

/**
 * `{ type: "md2magic:picture", id, md, dark }` asks for the first diagram of a text as a picture, such as for a video.
 * The answer is `{ type: "md2magic:picture", id, svg, background, x, y, width, height, nodes, groups, edges }`. In the SVG each
 * part has the `data-node`, `data-group` or `data-edge` that is its `id` here. Without a diagram it is `{ id, error }`.
 */
export function pictureFor(data: { type?: unknown; id?: unknown; md?: unknown; dark?: unknown }) {
  if (data?.type !== "md2magic:picture") return false;
  const answer = (more: object) => window.parent.postMessage({ type: "md2magic:picture", id: data.id, ...more }, "*");
  void (async () => {
    const page = typeof data.md === "string" ? parseBook(data.md).pages[0] : undefined;
    if (!page) throw new Error("There is no diagram here.");
    // What draws it is only loaded by who asks.
    const { pictureOf } = await import("@/features/export/render-svg");
    const { svg, scene, background } = await pictureOf(page.source, data.dark === true);
    const box = ({ id, label, x, y, width, height }: { id: string; label: string; x: number; y: number; width: number; height: number }) => ({ id, label, x, y, width, height });
    answer({
      svg, background, x: scene.x, y: scene.y, width: scene.width, height: scene.height,
      nodes: scene.nodes.map(box), groups: scene.groups.map(box),
      edges: scene.edges.map(({ from, to, label, step, points }, id) => ({ id, from, to, label, step, points })),
    });
  })().catch((e: unknown) => answer({ error: e instanceof Error ? e.message : String(e) }));
  return true;
}
