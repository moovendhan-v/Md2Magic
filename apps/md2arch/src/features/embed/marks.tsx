import { groupHeader, sideOf } from "@/domain/layout/size";
import type { Scene } from "@/domain/layout/types";
import { markedIn } from "@/domain/present/marks";
import { paletteOf } from "@/domain/looks/palette";
import type { Palette } from "@/domain/render/palette";
import { tell } from "./host";

/** Boxes that the page around this one has something to say about. A small mark says so, and a click tells that page. */
export function Marks({ scene, names, palette }: { scene: Scene; names: string[]; palette: Palette }) {
  const p = paletteOf(scene.style, palette);
  return markedIn(scene, names).map(({ id, label, at, group, names: mine }) => {
    const g = group && scene.groups.find((o) => o.id === id);
    const tile = !group && scene.nodes.find((n) => n.id === id)?.tile;
    // Of a group only its name, since there are other boxes in it.
    const box = g ? { x: at.x + 9, y: at.y + 8, width: groupHeader(g), height: 28 } : at;
    const [x, y] = tile ? [at.x + tile.x + sideOf(tile), at.y + tile.y] : [box.x + box.width - 2, box.y + 2];
    const pick = () => tell("picked", { names: mine });
    return (
      <g key={`${group}${id}`} role="button" tabIndex={0} aria-label={`What is written about ${label}`} className="group/mark cursor-pointer outline-none print:hidden" onClick={pick}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          pick();
        }}>
        <title>{`What is written about ${label}`}</title>
        <rect x={box.x - 4} y={box.y - 4} width={box.width + 8} height={box.height + 8} rx={10} fill={p.accent} fillOpacity={0} stroke={p.accent} strokeWidth={2} strokeOpacity={0} className="group-hover/mark:[fill-opacity:0.06] group-hover/mark:[stroke-opacity:0.5] group-focus-visible/mark:[stroke-opacity:1]" />
        <circle cx={x} cy={y} r={9} fill={p.background} stroke={p.accent} strokeWidth={1.5} />
        <text x={x} y={y + 4.2} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.accent}>?</text>
      </g>
    );
  });
}
