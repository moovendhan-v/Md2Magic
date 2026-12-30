import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

/* The widths are in CSS variables, so that a large list is not drawn again while somebody drags. */

const KEY = "md2api:widths";
const FIRST = { list: 304, code: 496 };
type Part = keyof typeof FIRST;
const LEAST: Record<Part, number> = { list: 200, code: 280 };
let kept: Partial<Record<Part, number>> = {};
const show = () => { for (const p of Object.keys(FIRST) as Part[]) { const w = kept[p]; if (w) document.documentElement.style.setProperty(`--${p}`, `${w}px`); else document.documentElement.style.removeProperty(`--${p}`); } };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* Only for this visit. */ } };
try { const got = JSON.parse(localStorage.getItem(KEY) ?? "{}") as typeof kept; for (const p of Object.keys(FIRST) as Part[]) if (Number.isFinite(got?.[p])) kept[p] = got[p]; } catch { /* The first ones, then. */ }
show();

/** The line beside a part that makes it wider or narrower. The part is its parent. With two clicks it is as it was. */
export function Resize({ part, label, className = "" }: { part: Part; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(kept[part] ?? FIRST[part]);
  const side = part === "list" ? 1 : -1;
  const width = () => ref.current!.parentElement!.getBoundingClientRect().width;
  const set = (w?: number) => {
    kept = { ...kept, [part]: w && Math.round(Math.max(LEAST[part], w)) };
    show();
    // The page allows no more than a part of the window, and what is kept is what can be seen.
    if (w) kept[part] = Math.round(width());
    show();
    setNow(kept[part] ?? FIRST[part]);
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.preventDefault();
    const at = e.currentTarget;
    const [x, w] = [e.clientX, width()];
    at.setPointerCapture(e.pointerId);
    at.onpointermove = (m) => set(w + (m.clientX - x) * side);
    at.onlostpointercapture = () => { at.onpointermove = at.onlostpointercapture = null; keep(); };
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 24, ArrowLeft: -24 }[e.key];
    if (step) set(width() + step * side);
    else if (e.key === "Home" || e.key === "Enter") set();
    else return;
    e.preventDefault();
    keep();
  };
  return (
    <div ref={ref} role="separator" tabIndex={0} aria-orientation="vertical" aria-label={label} aria-valuenow={now} aria-valuemin={LEAST[part]} title="Drag to resize. Double-click to reset" onPointerDown={drag} onDoubleClick={() => { set(); keep(); }} onKeyDown={key} className={`group absolute inset-y-0 z-10 w-4 cursor-col-resize touch-none outline-none ${className}`}>
      <span aria-hidden className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-api opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100" />
      <span aria-hidden className="absolute top-[min(50%,45dvh)] left-1/2 h-9 w-1 -translate-1/2 rounded-full bg-muted-foreground/50 group-hover:bg-api group-focus-visible:bg-api group-active:bg-api" />
    </div>
  );
}
