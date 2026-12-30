import { memo, useMemo, useSyncExternalStore } from "react";
import { customIcon, isCustom, onCustomIcons } from "@/domain/icons/custom";
import { draw, forget, type Html } from "@/domain/looks/scene";
import { groupHeader, sideOf } from "@/domain/layout/size";
import type { Scene, SceneNode } from "@/domain/layout/types";
import { roundedPath } from "@/domain/render/path";

/** Finished SVG. Its words were made safe where it was written. */
const Raw = memo(function Raw({ html }: { html: Html }) {
  return <g dangerouslySetInnerHTML={html} />;
});

/** Around a thing, to mark it. */
function Outline({ n }: { n: SceneNode }) {
  const size = n.tile && sideOf(n.tile);
  const [x, y, w, h] = size ? [n.x + n.tile!.x, n.y, size, size] : [n.x, n.y, n.width, n.height];
  const r = size ? (size > 60 ? size / 2 + 4 : 8) : n.shape === "pill" ? h / 2 + 4 : 11;
  if (n.shape === "diamond") return <path data-outline="" fill="none" stroke="none" d={`M ${x + w / 2} ${y - 5} L ${x + w + 8} ${y + h / 2} L ${x + w / 2} ${y + h + 5} L ${x - 8} ${y + h / 2} Z`} />;
  return <rect data-outline="" x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={r} fill="none" stroke="none" />;
}

/** A diagram with a named style. It has the same marks for the pointer as every other one. */
export function StyledScene({ scene }: { scene: Scene }) {
  // Pictures that people added may arrive later than the diagram.
  const names = scene.nodes.concat(scene.groups as never).map((n) => n.icon).filter((i): i is string => !!i && isCustom(i));
  const read = () => names.filter((i) => customIcon(i)).join(" ");
  const here = useSyncExternalStore(onCustomIcons, read, read);
  const parts = useMemo(() => {
    if (here) forget(scene);
    return draw(scene);
  }, [scene, here]);
  const nodes = new Map(scene.nodes.map((n) => [n.id, n]));
  const groups = new Map(scene.groups.map((g) => [g.id, g]));
  return (
    <g fontFamily="Arial, 'Liberation Sans', Helvetica, sans-serif">
      <Raw html={parts.ground} />
      {parts.title && <Raw html={parts.title} />}
      {parts.groups.map(({ id, body }) => {
        const g = groups.get(id)!;
        return (
          <g key={id} data-group={id} className="cursor-pointer">
            <rect x={g.x} y={g.y} width={g.width} height={g.height} fill="transparent" />
            <Raw html={body} />
            <rect data-outline="" x={g.x} y={g.y} width={g.width} height={g.height} rx={6} fill="none" stroke="none" />
          </g>
        );
      })}
      {parts.wires.map((html, i) => (
        <g key={i}>
          <g data-edge={i} data-wire={i}><Raw html={html} /></g>
          {/* Not seen until it is marked. */}
          <path data-edge={i} d={roundedPath(scene.edges[i].points, 8)} fill="none" stroke="none" />
        </g>
      ))}
      {parts.groups.map(({ id, head }) => {
        const g = groups.get(id)!;
        const [width, height] = g.part ? [g.part === "band" ? 118 : 36, g.height] : [Math.min(g.width, groupHeader(g)), 34];
        return (
          <g key={id} data-group={id} data-header="" className="cursor-pointer">
            <rect x={g.x} y={g.y} width={width} height={height} fill="transparent" />
            <Raw html={head} />
          </g>
        );
      })}
      {parts.nodes.map(({ id, body }) => {
        const n = nodes.get(id)!;
        return (
          <g key={id} data-node={id} className="cursor-pointer">
            <rect x={n.x} y={n.y} width={n.width} height={n.height} fill="transparent" />
            <Raw html={body} />
            <Outline n={n} />
          </g>
        );
      })}
      {scene.edges.map((_, i) => styledLabel(scene, i))}
    </g>
  );
}

/** The number and the name of a connection. */
export function styledLabel(scene: Scene, index: number) {
  const label = draw(scene).labels[index];
  if (!label) return null;
  return (
    <g key={index} data-edge={index} className="cursor-pointer">
      {label.name && <Raw html={label.name} />}
      {label.mark && <g data-step="" style={{ transformOrigin: label.origin }}><Raw html={label.mark} /></g>}
    </g>
  );
}
