import { useCallback, useRef, useState } from "react";

/** A size that this browser remembers. */
export function useSize(name: string, usual: number) {
  const key = `md2video-${name}`;
  const [value, setValue] = useState(() => {
    try { return Number(localStorage.getItem(key)) || usual; } catch { return usual; }
  });
  const change = useCallback((v: number) => {
    setValue(v);
    try { localStorage.setItem(key, String(v)); } catch { /* It is only not kept. */ }
  }, [key]);
  return [value, change] as const;
}

/** The edge between two parts of the page, which can be dragged. `across`: the right edge of what is on the left. Otherwise the top edge of what is below. */
export function Resizer({ label, across, value, onChange }: { label: string; across?: boolean; value: number; onChange: (v: number) => void }) {
  const from = useRef<{ at: number; value: number }>(undefined);
  const [least, most] = across ? [288, 900] : [150, 520];
  const set = (v: number) => onChange(Math.round(Math.min(most, Math.max(least, v))));
  return (
    <div
      role="separator" tabIndex={0} aria-label={label} aria-orientation={across ? "vertical" : "horizontal"} aria-valuenow={value} aria-valuemin={least} aria-valuemax={most}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); from.current = { at: across ? e.clientX : -e.clientY, value: across ? e.currentTarget.parentElement!.offsetWidth : e.currentTarget.parentElement!.offsetHeight }; }}
      onPointerMove={(e) => { if (from.current) set(from.current.value + (across ? e.clientX : -e.clientY) - from.current.at); }}
      onPointerUp={() => (from.current = undefined)} onPointerCancel={() => (from.current = undefined)}
      onKeyDown={(e) => {
        const by = { ArrowLeft: across ? -16 : 0, ArrowRight: across ? 16 : 0, ArrowUp: across ? 0 : 16, ArrowDown: across ? 0 : -16 }[e.key];
        if (by) { set(value + by); e.preventDefault(); }
      }}
      className={`absolute z-40 hidden touch-none outline-none transition-colors hover:bg-video/60 focus-visible:bg-video lg:block ${across ? "inset-y-0 -right-1 w-1.5 cursor-col-resize" : "inset-x-0 -top-1 h-1.5 cursor-row-resize"}`}
    />
  );
}
