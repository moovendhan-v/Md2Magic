import { type CSSProperties, useId, useState } from "react";
import { useNarrow } from "@/components/preview-diagram";

interface Column { name: string; type: string; key: boolean; to?: string }
interface Table { name: string; note: string; columns: Column[] }

const quoted = (s: string) => /'([^']*)'/.exec(s)?.[1] ?? "";

/** The part of DBML that the examples need. md2db reads all of it. */
export function tablesOf(text: string): Table[] {
  const out: Table[] = [];
  let open: Table | undefined;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const table = /^table\s+"?([\w.]+)"?/i.exec(line);
    const column = /^"?(\w+)"?\s+([\w()., ]*?\w\)?)\s*(\[.*)?$/.exec(line);
    if (table) out.push((open = { name: table[1], note: "", columns: [] }));
    else if (line === "}") open = undefined;
    else if (!open) continue;
    else if (/^note\s*:/i.test(line)) open.note = quoted(line);
    else if (column) open.columns.push({ name: column[1], type: column[2], key: /\bpk\b|primary key/i.test(column[3] ?? ""), to: /ref:\s*[<>-]\s*([\w.]+)\.\w+/i.exec(column[3] ?? "")?.[1] });
  }
  return out;
}

const W = 210, HEAD = 38, ROW = 27;
const high = (t: Table) => HEAD + t.columns.length * ROW + 8;

/** Tables and how they are connected. A click on one says why it is there. What `was` did not have yet is marked. */
export function DatabasePreview({ text, was, className = "" }: { text: string; was?: string; className?: string }) {
  const tip = useId();
  const down = useNarrow();
  const tables = tablesOf(text);
  const before = was === undefined ? undefined : tablesOf(was);
  const [picked, setPicked] = useState<string>();
  const focus = tables.find((t) => t.name === picked) ?? (before && (tables.find((t) => !before.some((o) => o.name === t.name)) ?? tables.find((t) => t.columns.length !== before.find((o) => o.name === t.name)!.columns.length))) ?? tables.find((t) => t.note);
  const edges = tables.flatMap((t) => t.columns.flatMap((c, i) => (c.to && c.to !== t.name && tables.some((x) => x.name === c.to) ? [{ from: c.to, to: t.name, row: i }] : [])));

  // A table stands to the right of those that it points at. The number of rounds is limited, so circles end too.
  const rank = new Map(tables.map((t) => [t.name, 0]));
  for (let round = 1; round < tables.length; round++) for (const { from, to } of edges) if (rank.get(to)! <= rank.get(from)! && rank.get(from)! + 1 < tables.length) rank.set(to, rank.get(from)! + 1);
  const steps = [...new Set(rank.values())].sort((a, b) => a - b).map((r) => tables.filter((t) => rank.get(t.name) === r));
  const at = new Map<string, { x: number; y: number }>();
  // On a phone they stand below each other.
  const heights = steps.map((s) => s.reduce((n, t) => n + high(t) + 26, -26));
  const h = down ? tables.reduce((n, t) => n + high(t) + 44, -44) : Math.max(60, ...heights);
  let below = 0;
  steps.forEach((step, i) => {
    let y = (h - heights[i]) / 2;
    for (const t of step) {
      at.set(t.name, down ? { x: i ? 34 : 0, y: below } : { x: i * (W + 74), y });
      y += high(t) + 26;
      below += high(t) + 44;
    }
  });
  const w = down ? W + 34 : Math.max(W, steps.length * (W + 74) - 74);
  const lit = (name: string) => focus && (focus.name === name || edges.some((e) => (e.from === name && e.to === focus.name) || (e.to === name && e.from === focus.name)));

  return (
    <figure className={`mx-auto w-full max-w-3xl rounded-xl bg-white p-5 text-zinc-900 shadow-[0_24px_48px_-12px_rgb(0_0_0/.4)] sm:p-8 ${className}`}>
      <svg viewBox={`-3 -3 ${w + 6} ${h + 6}`} role="group" aria-label={`Database: ${tables.map((t) => t.name).join(", ")}`} className="mx-auto w-full sm:max-h-[30rem]" style={{ maxWidth: w * 1.15 }}>
        <defs><marker id={tip} viewBox="0 0 10 12" refX="10" refY="6" markerWidth="10" markerHeight="12" orient="auto"><path d="M10 0 0 6 10 12M0 6H10" fill="none" className="stroke-db-field" strokeWidth={1.6} /></marker></defs>
        {edges.map(({ from, to, row }, i) => {
          const a = at.get(from)!, b = at.get(to)!;
          const [x1, y1, x2, y2] = [a.x + W, a.y + HEAD / 2, b.x, b.y + HEAD + ROW * (row + 0.5)];
          const mx = (x1 + x2) / 2;
          // From the lower left corner of one, down and into the side of the other.
          const line = down ? (a.x < b.x ? `M${a.x + 14} ${a.y + high(tables.find((t) => t.name === from)!)}V${y2 - 8}Q${a.x + 14} ${y2} ${b.x} ${y2}` : `M${a.x + W / 2} ${a.y + high(tables.find((t) => t.name === from)!)}V${b.y}`) : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
          return (
            <g key={`${from} ${to} ${row}`} data-build="edge" style={{ "--n": i } as CSSProperties}>
              <path pathLength={1} d={line} fill="none" strokeWidth={2} markerEnd={`url(#${tip})`} className={`stroke-db-field transition-opacity duration-300 ${focus && focus.name !== from && focus.name !== to ? "opacity-30" : ""}`} />
            </g>
          );
        })}
        {tables.map((t, i) => {
          const { x, y } = at.get(t.name)!;
          const old = before?.find((o) => o.name === t.name);
          const fresh = before && !old;
          const on = focus?.name === t.name;
          return (
            <g key={t.name} data-build="node" style={{ "--n": i } as CSSProperties}>
              <g role="button" tabIndex={0} aria-pressed={on} aria-label={`${t.name}: why is it there?`} onClick={() => setPicked(t.name)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPicked(t.name); } }}
                className={`cursor-pointer outline-none transition-opacity duration-300 [&:focus-visible>rect:first-child]:stroke-4 ${lit(t.name) || !focus ? "" : "opacity-65"}`}>
                <rect x={x} y={y} width={W} height={high(t)} rx={11} className={on ? "fill-white stroke-db-field" : "fill-white stroke-zinc-300"} strokeWidth={on ? 2.5 : 1.25} />
                <path d={`M${x + 1} ${y + HEAD}v-${HEAD - 11}a10 10 0 0 1 10-10h${W - 22}a10 10 0 0 1 10 10v${HEAD - 11}z`} className={fresh ? "fill-emerald-200" : on ? "fill-emerald-100" : "fill-zinc-100"} />
                <text x={x + 14} y={y + 25} className="fill-zinc-950 text-[15px] font-semibold">{t.name}</text>
                {fresh && <text x={x + W - 13} y={y + 25} textAnchor="end" className="fill-emerald-900 text-[12px] font-semibold">New</text>}
                {t.columns.map((c, j) => {
                  const top = y + HEAD + 4 + j * ROW;
                  const added = old && !old.columns.some((o) => o.name === c.name);
                  return (
                    <g key={`${c.name}${j}`}>
                      {added && <rect x={x + 5} y={top + 1} width={W - 10} height={ROW - 2} rx={5} className="fill-emerald-200" />}
                      <text x={x + 14} y={top + 18} className={`text-[13px] ${c.key ? "fill-zinc-950 font-semibold" : c.to ? "fill-db-field font-medium" : "fill-zinc-700"}`}>{c.name}</text>
                      <text x={x + W - 13} y={top + 18} textAnchor="end" className={`font-mono text-[11.5px] ${added ? "fill-emerald-900" : "fill-zinc-500"}`}>{c.type}</text>
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-5 min-h-18 border-t border-zinc-200 pt-4 text-[15px] leading-relaxed sm:min-h-12" aria-live="polite">
        {focus ? <><strong className="font-semibold">Why {focus.name}?</strong> <span className="text-zinc-700">{focus.note || "Nobody has written it down yet."}</span></> : <span className="text-zinc-600">Write a table to see it here.</span>}
      </figcaption>
    </figure>
  );
}
