import { useRef, useState } from "react";
import { KIND_ICONS, nameOfExtra } from "@/components/inspector";
import type { Extra } from "@/lib/extras";
import type { Timed } from "@/lib/time";

export const LANE = 24;
/** Which row each thing has, so that two at the same time are below each other. */
export function lanesOf(timed: Timed) {
  const out: { scene: number; n: number; e: Extra; from: number; to: number; lane: number }[] = [];
  let most = 1;
  for (const s of timed.scenes) {
    const ends: number[] = [];
    (s.extras ?? []).forEach((e, n) => {
      const from = Math.min(s.from + e.from, s.to - 0.2);
      const to = Math.min(s.to, Math.max(from + 0.2, s.from + (e.until ?? s.to - s.from)));
      let lane = ends.findIndex((x) => x <= from);
      if (lane < 0) lane = ends.length;
      ends[lane] = to;
      out.push({ scene: s.id, n, e, from, to, lane });
    });
    most = Math.max(most, ends.length);
  }
  return { all: out, rows: Math.min(6, most) };
}
/** What lies on top, as bars on the timeline. Drag one to another moment, or its end to keep it for longer. */
export function Tops({ timed, px, picked, top, onPick, onChange }: { timed: Timed; px: number; picked: number; top: number | null; onPick: (scene: number, n: number) => void; onChange: (scene: number, n: number, e: Extra) => void }) {
  const { all, rows } = lanesOf(timed);
  const held = useRef<{ x: number; key: string; end: boolean } | null>(null);
  const [by, setBy] = useState(0);
  const tenth = (v: number) => Math.round(v * 10) / 10;
  return (
    <div className="relative border-t" style={{ height: rows * LANE + 8 }}>
      {!all.length && <span className="absolute top-2 left-2 text-xs text-muted-foreground">Text and elements that lie on top</span>}
      {all.filter((b) => b.lane < 6).map(({ scene, n, e, from, to, lane }) => {
        const key = `${scene} ${n}`;
        const Icon = KIND_ICONS[e.kind];
        const h = held.current?.key === key ? held.current : null;
        const s = timed.scenes[scene];
        const long = to - from;
        const shift = h && !h.end ? Math.min(s.to - 0.4 - from, Math.max(s.from - from, by)) : 0;
        const more = h?.end ? Math.min(s.to - to, Math.max(0.3 - long, by)) : 0;
        const begin = (end: boolean) => (ev: React.PointerEvent) => { if (ev.button) return; ev.stopPropagation(); ev.currentTarget.setPointerCapture(ev.pointerId); held.current = { x: ev.clientX, key, end }; setBy(0); onPick(scene, n); };
        const move = (ev: React.PointerEvent) => { if (held.current) setBy((ev.clientX - held.current.x) / px); };
        const drop = () => {
          if (held.current && Math.abs(by) * px > 3) {
            if (held.current.end) onChange(scene, n, { ...e, until: to + more >= s.to - 0.06 ? undefined : tenth(to + more - s.from) });
            else onChange(scene, n, { ...e, from: tenth(from + shift - s.from), ...(e.until !== undefined && { until: tenth(e.until + shift) }) });
          }
          held.current = null;
          setBy(0);
        };
        return (
          <div key={key} className="absolute" style={{ left: from * px + 1, top: lane * LANE + 5, width: Math.max(8, (long + more - (e.until === undefined ? shift : 0)) * px - 2), height: LANE - 4, transform: shift ? `translateX(${shift * px}px)` : undefined }}>
            <button type="button" title={`${nameOfExtra(e)}. Drag it to another moment`} aria-pressed={picked === scene && top === n} onPointerDown={begin(false)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onClick={() => onPick(scene, n)} className={`flex size-full cursor-grab touch-pan-x items-center gap-1 overflow-hidden rounded-md bg-amber-700 px-1.5 text-[11px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-ring ${picked === scene && top === n ? "ring-2 ring-foreground" : ""}`}><Icon className="size-3 shrink-0" /><span className="truncate">{nameOfExtra(e)}</span></button>
            <span onPointerDown={begin(true)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} title="Drag to change when it goes" className="absolute inset-y-0 -right-1 w-2.5 cursor-ew-resize touch-none" />
          </div>
        );
      })}
    </div>
  );
}
