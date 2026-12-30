import * as React from "react";
import { useMemo, useRef, useState } from "react";
import { nameOfExtra } from "@/components/inspector";
import { PAGES } from "@/lib/draw";
import { isLine, type Extra } from "@/lib/extras";
import { placeOf } from "@/lib/layers";
import type { Ready } from "@/lib/paint";

type Hold = "move" | "size" | "end" | "begin";
/** Handles over the picture for what lies on top of a scene: drag it to its place, or by a corner to make it larger. */
export function Stage({ ready, scene, at, top, onTop, onChange }: { ready: Ready; scene: number; /** Seconds of the film. */ at: number; top: number | null; onTop: (n: number | null) => void; onChange: (n: number, e: Extra | undefined, typing?: boolean) => void }) {
  const page = PAGES[ready.timed.film.settings.format];
  const box = useRef<HTMLDivElement>(null);
  const measure = useMemo(() => document.createElement("canvas").getContext("2d")!, []);
  const held = useRef<{ n: number; what: Hold; x: number; y: number; was: Extra; far: number } | null>(null);
  const [lines, setLines] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const s = ready.timed.scenes[scene];
  if (!s?.extras?.length || at < s.from - 0.01 || at >= s.to) return null;
  const t = at - s.from;
  const point = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }; };
  const apart = (p: { x: number; y: number }, e: Extra) => Math.max(0.5, Math.hypot(((p.x - e.x) * page.w) / 100, ((p.y - e.y) * page.h) / 100));
  const take = (n: number, what: Hold) => (e: React.PointerEvent) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    (e.currentTarget.closest("[data-top]") as HTMLElement | null)?.focus({ preventScroll: true });
    const p = point(e);
    const was = s.extras![n];
    held.current = { n, what, ...p, was, far: apart(p, was) };
    onTop(n);
  };
  const go = (e: React.PointerEvent) => {
    const h = held.current;
    if (!h) return;
    const p = point(e);
    if (Math.abs(p.x - h.x) + Math.abs(p.y - h.y) < 0.4) return;
    const { was } = h;
    const keep = (v: number) => Math.min(100, Math.max(0, v));
    // Near the middle it goes there, and a line shows it.
    const near = (v: number) => (Math.abs(v - 50) < 1.2 ? 50 : v);
    if (h.what === "size") return onChange(h.n, { ...was, size: Math.max(0.5, was.size * (apart(p, was) / h.far)), ...(was.high && { high: was.high * (apart(p, was) / h.far) }) }, true);
    if (h.what === "end") return onChange(h.n, { ...was, to: [keep(p.x), keep(p.y)] }, true);
    if (h.what === "begin") return onChange(h.n, { ...was, x: keep(p.x), y: keep(p.y) }, true);
    const [dx, dy] = [p.x - h.x, p.y - h.y];
    const [x, y] = [keep(was.to ? was.x + dx : near(was.x + dx)), keep(was.to ? was.y + dy : near(was.y + dy))];
    setLines({ x: !was.to && x === 50, y: !was.to && y === 50 });
    onChange(h.n, { ...was, x, y, ...(was.to && { to: [keep(was.to[0] + dx), keep(was.to[1] + dy)] as [number, number] }) }, true);
  };
  const drop = () => { held.current = null; setLines({ x: false, y: false }); };
  const dot = "absolute size-3.5 rounded-full border-2 border-white bg-field shadow touch-none";
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden" onPointerMove={go} onPointerUp={drop} onPointerCancel={drop}>
      {lines.x && <i className="absolute inset-y-0 left-1/2 w-px bg-video" />}
      {lines.y && <i className="absolute inset-x-0 top-1/2 h-px bg-video" />}
      {s.extras.map((e, n) => {
        if (t < e.from || (e.until !== undefined && t > e.until)) return null;
        const r = placeOf(measure, e, { page, media: ready.media });
        // A thin line can still be taken hold of.
        const pad = isLine(e.kind) ? 24 : 6;
        const mine = top === n;
        const css = { left: `${((r.x - pad) / page.w) * 100}%`, top: `${((r.y - pad) / page.h) * 100}%`, width: `${((r.w + pad * 2) / page.w) * 100}%`, height: `${((r.h + pad * 2) / page.h) * 100}%`, transform: e.turn ? `rotate(${e.turn}deg)` : undefined };
        const pin = (x: number, y: number) => ({ left: `calc(${x}% - 7px)`, top: `calc(${y}% - 7px)` });
        return (
          <React.Fragment key={n}>
            <div
              data-top={n} role="button" tabIndex={0} aria-pressed={mine} aria-label={`${nameOfExtra(e)}. Arrow keys move it, Delete takes it away`} style={css}
              onPointerDown={take(n, "move")} onFocus={() => onTop(n)}
              onKeyDown={(k) => {
                const by = k.shiftKey ? 5 : 1;
                const d = ({ ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] } as Record<string, number[]>)[k.key];
                if (d) onChange(n, { ...e, x: e.x + d[0], y: e.y + d[1], ...(e.to && { to: [e.to[0] + d[0], e.to[1] + d[1]] as [number, number] }) }, true);
                else if (k.key === "Delete" || k.key === "Backspace") { onTop(null); onChange(n, undefined); }
                else if (k.key === "Escape") onTop(null);
                else return;
                k.preventDefault();
                k.stopPropagation();
              }}
              className={`pointer-events-auto absolute cursor-move touch-none rounded-sm outline-none ${mine ? "ring-2 ring-video" : "hover:ring-2 hover:ring-video/60"}`}
            >
              {mine && !isLine(e.kind) && [[0, 0, "nwse"], [100, 0, "nesw"], [0, 100, "nesw"], [100, 100, "nwse"]].map(([x, y, c]) => <span key={`${x} ${y}`} onPointerDown={take(n, "size")} className={dot} style={{ ...pin(x as number, y as number), cursor: `${c}-resize` }} />)}
            </div>
            {mine && e.to && <><span onPointerDown={take(n, "begin")} className={`pointer-events-auto cursor-move ${dot}`} style={pin(e.x, e.y)} /><span onPointerDown={take(n, "end")} className={`pointer-events-auto cursor-move ${dot}`} style={pin(e.to[0], e.to[1])} /></>}
          </React.Fragment>
        );
      })}
    </div>
  );
}
