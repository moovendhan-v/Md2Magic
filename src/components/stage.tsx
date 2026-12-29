import * as React from "react";
import { useMemo, useRef, useState } from "react";
import { Words } from "@/components/controls";
import { boxOf, type Ready } from "@/lib/compose";
import { lookOf, type Sheet } from "@/lib/doc";
import type { Mark } from "@/lib/draw";
import { type Extra, isLine, nameOfExtra } from "@/lib/extras";
import { placeOf } from "@/lib/layers";
import type { Size } from "@/lib/sizes";

type Hold = "move" | "size" | "end" | "begin";
/** Some words in the image. */
export type Field = Pick<Mark, "sheet" | "what" | "n">;
const NAMES: Record<Mark["what"], string> = { title: "Heading", text: "Text", label: "Small line on top", button: "Button", item: "Point", quote: "Quote", by: "Who said it", number: "Number, with what it means" };
/** The lines of the file with these words. */
export function linesOf(s: Sheet, { what, n }: Omit<Field, "sheet">): number[] {
  const { at } = s;
  if (what === "title") return [s.line];
  if (what === "text" || what === "quote") return at[what];
  return [what === "item" ? at.items[n!] : at[what]].filter((l) => l !== undefined);
}

/** What one takes hold of over the image: words, which a click opens, and what lies on top, which is dragged or made larger by a corner. */
export function Stage({ ready, sheet, size, marks, top, field, onTop, onField, onChange, words, onWords }: {
  ready: Ready; sheet: Sheet; /** With its real height. */ size: Size; marks: Mark[];
  top: number | null; field: Field | null; onTop: (n: number | null) => void; onField: (f: Field | null) => void;
  onChange: (n: number, e: Extra | undefined, typing?: boolean) => void; words: (f: Field) => string; onWords: (f: Field, text: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const measure = useMemo(() => document.createElement("canvas").getContext("2d")!, []);
  const held = useRef<{ n: number; what: Hold; x: number; y: number; was: Extra; far: number } | null>(null);
  const [lines, setLines] = useState({ x: false, y: false });
  const { doc, media } = ready;
  const page = useMemo(() => boxOf(ready, size, sheet), [ready, size, sheet]);
  const part = { left: `${(page.x / size.w) * 100}%`, top: `${(page.y / size.h) * 100}%`, width: `${(page.w / size.w) * 100}%`, height: `${(page.h / size.h) * 100}%` };
  const point = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }; };
  const apart = (p: { x: number; y: number }, e: Extra) => Math.max(0.5, Math.hypot(((p.x - e.x) * page.w) / 100, ((p.y - e.y) * page.h) / 100));
  const take = (n: number, what: Hold) => (e: React.PointerEvent) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    (e.currentTarget.closest("[data-top]") as HTMLElement | null)?.focus({ preventScroll: true });
    const was = sheet.extras![n];
    held.current = { n, what, ...point(e), was, far: apart(point(e), was) };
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
    if (h.what === "size") { const k = apart(p, was) / h.far; return onChange(h.n, { ...was, size: Math.min(200, Math.max(0.5, was.size * k)), ...(was.high && { high: was.high * k }) }, true); }
    if (h.what === "end") return onChange(h.n, { ...was, to: [keep(p.x), keep(p.y)] }, true);
    if (h.what === "begin") return onChange(h.n, { ...was, x: keep(p.x), y: keep(p.y) }, true);
    const [dx, dy] = [p.x - h.x, p.y - h.y];
    const [x, y] = [keep(was.to ? was.x + dx : near(was.x + dx)), keep(was.to ? was.y + dy : near(was.y + dy))];
    setLines({ x: !was.to && x === 50, y: !was.to && y === 50 });
    onChange(h.n, { ...was, x, y, ...(was.to && { to: [keep(was.to[0] + dx), keep(was.to[1] + dy)] as [number, number] }) }, true);
  };
  const drop = () => { held.current = null; setLines({ x: false, y: false }); };
  const dot = "absolute size-3.5 rounded-full border-2 border-white bg-field shadow touch-none";
  const css = (r: { x: number; y: number; w: number; h: number }, of: { w: number; h: number }, pad: number) => ({ left: `${((r.x - pad) / of.w) * 100}%`, top: `${((r.y - pad) / of.h) * 100}%`, width: `${((r.w + pad * 2) / of.w) * 100}%`, height: `${((r.h + pad * 2) / of.h) * 100}%` });
  const same = (m: Field) => !!field && m.sheet === field.sheet && m.what === field.what && m.n === field.n;
  const open = field && marks.find(same);
  const mine = field && doc.sheets[field.sheet];
  // The field stands above words that are far down, if there is room for it.
  const below = open && (size.long || (open.y + open.h) / size.h < 0.74 || (open.y / size.w) * (box.current?.clientWidth ?? 0) < 70);
  return (
    <>
      {marks.map((m) => <button key={`${m.sheet} ${m.what} ${m.n ?? ""}`} type="button" aria-label={`Change: ${NAMES[m.what]}`} onClick={() => { onTop(null); onField({ sheet: m.sheet, what: m.what, n: m.n }); }} style={css(m, size, 8)} className={`absolute cursor-text rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand ${same(m) ? "ring-2 ring-brand" : "hover:ring-2 hover:ring-brand/60"}`} />)}
      <div ref={box} className="pointer-events-none absolute" style={part} onPointerMove={go} onPointerUp={drop} onPointerCancel={drop}>
        {lines.x && <i className="absolute inset-y-0 left-1/2 w-px bg-brand" />}
        {lines.y && <i className="absolute inset-x-0 top-1/2 h-px bg-brand" />}
        {sheet.extras?.map((e, n) => {
          const chosen = top === n;
          const pin = (x: number, y: number) => ({ left: `calc(${x}% - 7px)`, top: `calc(${y}% - 7px)` });
          // A thin line can still be taken hold of.
          const place = css(placeOf(measure, e, { page, look: lookOf(doc, sheet), media }), page, isLine(e.kind) ? 24 : 6);
          return (
            <React.Fragment key={n}>
              <div
                data-top={n} role="button" tabIndex={0} aria-pressed={chosen} aria-label={`${nameOfExtra(e)}. Arrow keys move it, Delete takes it away`} style={{ ...place, transform: e.turn ? `rotate(${e.turn}deg)` : undefined }}
                onPointerDown={take(n, "move")} onFocus={() => onTop(n)}
                onKeyDown={(k) => {
                  const by = k.shiftKey ? 5 : 1;
                  const d = ({ ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] } as Record<string, number[]>)[k.key];
                  if (d) onChange(n, { ...e, x: e.x + d[0], y: e.y + d[1], ...(e.to && { to: [e.to[0] + d[0], e.to[1] + d[1]] as [number, number] }) }, true);
                  else if (k.key === "Delete" || k.key === "Backspace") { onTop(null); onChange(n, undefined); }
                  else if (k.key === "Escape") { onTop(null); k.currentTarget.blur(); }
                  else return;
                  k.preventDefault();
                  k.stopPropagation();
                }}
                className={`pointer-events-auto absolute cursor-move touch-none rounded-sm outline-none ${chosen ? "ring-2 ring-brand" : "hover:ring-2 hover:ring-brand/60"}`}
              >
                {chosen && !isLine(e.kind) && [[0, 0, "nwse"], [100, 0, "nesw"], [0, 100, "nesw"], [100, 100, "nwse"]].map(([x, y, c]) => <span key={`${x} ${y}`} onPointerDown={take(n, "size")} className={dot} style={{ ...pin(x as number, y as number), cursor: `${c}-resize` }} />)}
              </div>
              {chosen && e.to && <><span onPointerDown={take(n, "begin")} className={`pointer-events-auto cursor-move ${dot}`} style={pin(e.x, e.y)} /><span onPointerDown={take(n, "end")} className={`pointer-events-auto cursor-move ${dot}`} style={pin(e.to[0], e.to[1])} /></>}
            </React.Fragment>
          );
        })}
      </div>
      {open && mine && (
        <div onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onField(null); }} className="absolute z-20 w-full max-w-md rounded-xl border bg-popover p-2 text-popover-foreground shadow-xl" style={{ left: 0, ...(below ? { top: `calc(${((open.y + open.h + 8) / size.h) * 100}% + 8px)` } : { bottom: `calc(${(1 - (open.y - 8) / size.h) * 100}% + 8px)` }) }}>
          <p className="mb-1.5 flex justify-between px-1 text-xs text-muted-foreground"><span>{NAMES[open.what]}</span><span>Enter when you are done</span></p>
          <Words key={`${field.sheet} ${field.what} ${field.n}`} now hot={open.what === "title"} label={NAMES[open.what]} rows={2} value={words(field)} onChange={(v) => v.trim() && onWords(field, v)} onDone={() => onField(null)} />
        </div>
      )}
    </>
  );
}
