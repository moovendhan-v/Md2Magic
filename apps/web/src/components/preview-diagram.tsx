import { Box, Cloud, Database, Globe, HardDrive, ListOrdered, type LucideIcon, Server, Users, Zap } from "lucide-react";
import { type CSSProperties, useId, useSyncExternalStore } from "react";

interface Item { id: string; label: string; icon: string; group?: string }

const ICONS: [RegExp, LucideIcon][] = [
  [/user|client|phone/, Users], [/rds|db|sql|dynamo|redis|cache/, Database], [/s3|storage|disk/, HardDrive], [/sqs|sns|queue|kafka/, ListOrdered],
  [/lambda|function/, Zap], [/cloudfront|cdn|web|route|dns/, Globe], [/vpc|cloud/, Cloud], [/ec2|server|api|ecs|eks/, Server],
];

function parse(text: string) {
  const nodes = new Map<string, Item>();
  const groups = new Map<string, Item>();
  const edges: { from: string; to: string; label: string }[] = [];
  let title = "";
  let group: string | undefined;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const edge = line.match(/^([\w-]+)\s*->\s*([\w-]+)\s*(?::\s*(.*))?$/);
    const item = line.match(/^(group\s+)?([\w-]+)\s+"([^"]*)"(?:\s*\[icon:\s*([\w-]+)\s*\])?/);
    if (line.startsWith("title ")) title = line.slice(6);
    else if (line === "}") group = undefined;
    else if (edge) edges.push({ from: edge[1], to: edge[2], label: edge[3] ?? "" });
    else if (item) {
      const [, isGroup, id, label, icon = ""] = item;
      if (isGroup) groups.set((group = id), { id, label, icon });
      else nodes.set(id, { id, label, icon, group });
    }
  }
  // An arrow to something that is not described (yet) draws it anyway.
  for (const { from, to } of edges) for (const id of [from, to]) if (!nodes.has(id)) nodes.set(id, { id, label: id, icon: "" });
  return { title, nodes: [...nodes.values()], groups: [...groups.values()], edges };
}

const narrow = matchMedia("(max-width: 639px)");
export const useNarrow = () => useSyncExternalStore((done) => (narrow.addEventListener("change", done), () => narrow.removeEventListener("change", done)), () => narrow.matches);

const W = 128, H = 88;

/** `bare` is the drawing alone, always from left to right, to put on a page or slide. */
export function DiagramPreview({ text, bare }: { text: string; bare?: boolean }) {
  const tip = useId();
  const down = useNarrow() && !bare;
  const { title, nodes, groups, edges } = parse(text);

  // Each box goes one step further than whatever points at it. The number of rounds is limited, so circles end too.
  const rank = new Map(nodes.map((n) => [n.id, 0]));
  for (let round = 1; round < nodes.length; round++) for (const { from, to } of edges) if (from !== to && rank.get(to)! <= rank.get(from)! && rank.get(from)! + 1 < nodes.length) rank.set(to, rank.get(from)! + 1);
  const steps = [...new Set(rank.values())].sort((a, b) => a - b).map((r) => nodes.filter((n) => rank.get(n.id) === r));
  const most = Math.max(1, ...steps.map((s) => s.length));
  const [along, across] = down ? [H + 76, W + 22] : [W + 82, H + 30];
  const at = new Map<string, { x: number; y: number }>();
  steps.forEach((step, i) => step.forEach((n, j) => {
    const side = (j + (most - step.length) / 2) * across;
    at.set(n.id, down ? { x: side, y: i * along } : { x: i * along, y: side });
  }));

  const boxes = groups.flatMap((g) => {
    const inside = nodes.filter((n) => n.group === g.id).map((n) => at.get(n.id)!);
    if (!inside.length) return [];
    const x = Math.min(...inside.map((p) => p.x)) - 18, y = Math.min(...inside.map((p) => p.y)) - 42;
    return [{ ...g, x, y, w: Math.max(...inside.map((p) => p.x)) + W + 18 - x, h: Math.max(...inside.map((p) => p.y)) + H + 18 - y }];
  });
  const places = [...at.values()];
  const left = Math.min(0, ...boxes.map((b) => b.x)), top = Math.min(0, ...boxes.map((b) => b.y));
  const right = Math.max(W, ...places.map((p) => p.x + W), ...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(H, ...places.map((p) => p.y + H), ...boxes.map((b) => b.y + b.h));

  const drawing = (
    <svg viewBox={`${left - 2} ${top - 2} ${right - left + 4} ${bottom - top + 4}`} role="img" aria-label={`Diagram: ${nodes.map((n) => n.label).join(", ")}`} className="mx-auto max-h-[30rem] w-full" style={{ maxWidth: (right - left) * 1.25 }}>
      <defs><marker id={tip} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z" className="fill-arch-field" /></marker></defs>
      {boxes.map((b) => (
        <g key={b.id}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={14} className="fill-violet-100 stroke-arch-field" />
          <text x={b.x + 16} y={b.y + 25} className="fill-violet-900 text-[13px] font-semibold">{b.label}</text>
        </g>
      ))}
      {edges.map(({ from, to, label }, i) => {
        const a = at.get(from)!, b = at.get(to)!;
        if (from === to) return null;
        const [x1, y1, x2, y2] = down ? [a.x + W / 2, a.y + H, b.x + W / 2, b.y - 2] : [a.x + W, a.y + H / 2, b.x - 2, b.y + H / 2];
        const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
        return (
          <g key={`${from} ${to} ${i}`} data-build="edge" style={{ "--n": i } as CSSProperties}>
            <path pathLength={1} d={down ? `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}` : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} fill="none" strokeWidth={2} markerEnd={`url(#${tip})`} className="stroke-arch-field" />
            {label && <text x={down ? mx + 10 : x1 + 8} y={down ? y1 + 16 : y1 - 9} className="fill-zinc-600 text-[12px]">{label}</text>}
          </g>
        );
      })}
      {nodes.map((n, i) => {
        const { x, y } = at.get(n.id)!;
        const Icon = ICONS.find(([names]) => names.test(n.icon))?.[1] ?? Box;
        return (
          <g key={n.id} data-build="node" style={{ "--n": i } as CSSProperties}>
            <rect x={x} y={y} width={W} height={H} rx={12} className="fill-white stroke-zinc-300" />
            <Icon x={x + W / 2 - 13} y={y + 17} width={26} height={26} className="text-arch-field" aria-hidden />
            <text x={x + W / 2} y={y + 67} textAnchor="middle" className="fill-zinc-900 text-[13px] font-medium">{n.label.length > 17 ? `${n.label.slice(0, 16)}…` : n.label}</text>
          </g>
        );
      })}
    </svg>
  );
  if (bare) return drawing;
  return (
    <figure className="mx-auto w-full max-w-3xl rounded-xl bg-white p-5 text-zinc-900 shadow-[0_24px_48px_-12px_rgb(0_0_0/.4)] sm:p-8">
      <figcaption className="mb-5 font-display text-xl font-bold">{title || "Untitled"}</figcaption>
      {drawing}
    </figure>
  );
}
