import { Check, ChevronLeft, ChevronRight, Copy, CopyPlus, LayoutGrid, Minus, Plus, Square, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Board, type Does } from "@/components/board";
import { type Field, Stage } from "@/components/stage";
import { Still } from "@/components/still";
import { Button } from "@/components/ui/button";
import { boxOf, type Ready, sheetAt } from "@/lib/compose";
import { lookOf, nameOf, type Sheet } from "@/lib/doc";
import { type Carries, carried, carry, valueOf } from "@/lib/drag";
import type { Mark } from "@/lib/draw";
import type { Extra } from "@/lib/extras";
import { pixels, type Size, sizeOf } from "@/lib/sizes";

/** Where a drop on the image is, in percent. */
export interface Spot { x: number; y: number }
export function Canvas({ ready, problems, sheet, size, all, onAll, onSize, zoom, onZoom, does, top, field, onTop, onField, onExtra, words, onWords, onDropped, onFile, onAdd, foot, sizes }: {
  ready: Ready; problems: Map<number, string>; sheet?: Sheet; /** The size that is shown. */ size: Size;
  /** Every image in every size, instead of one. */ all: boolean; onAll: (v: boolean) => void; onSize: (id: string) => void; zoom: number; onZoom: (v: number) => void; does: Does;
  top: number | null; field: Field | null; onTop: (n: number | null) => void; onField: (f: Field | null) => void; onExtra: (n: number, e: Extra | undefined, typing?: boolean) => void; words: (f: Field) => string; onWords: (f: Field, text: string) => void;
  onDropped: (kind: Carries, value: string, at: Spot | { behind: number }) => void; onFile: (f: File, at: Spot) => void; onAdd: () => void; foot: ReactNode; /** The menu that adds a size. */ sizes: ReactNode;
}) {
  const { doc } = ready;
  const room = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState({ w: 0, h: 0 });
  const [drawn, setDrawn] = useState<{ marks: Mark[]; size: Size }>();
  const [over, setOver] = useState(false);
  const [target, setTarget] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!room.current) return;
    const seen = new ResizeObserver(([e]) => setSpace({ w: e.contentRect.width, h: e.contentRect.height }));
    seen.observe(room.current);
    return () => seen.disconnect();
  }, [all, !sheet]); // eslint-disable-line react-hooks/exhaustive-deps
  const onDrawn = useCallback((marks: Mark[], real: Size) => setDrawn({ marks, size: real }), []);
  const width = size.long ? Math.min(space.w, 460) : Math.min(space.w, (space.h * size.w) / size.h);
  // Another part of a long image was chosen: it comes into view.
  useEffect(() => {
    const el = room.current?.parentElement;
    if (!size.long || !sheet || !drawn?.size.long || !el) return;
    const b = boxOf(ready, drawn.size, sheet);
    const k = (width * zoom) / 100 / drawn.size.w;
    if (b.y * k < el.scrollTop || (b.y + Math.min(b.h, 200)) * k > el.scrollTop + el.clientHeight) el.scrollTo({ top: Math.max(0, b.y * k - 24), behavior: "smooth" });
  }, [sheet?.id, size.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // The chosen page is always seen in the strip.
  const strip = useRef<HTMLUListElement>(null);
  useEffect(() => { const el = strip.current?.children[sheet?.id ?? 0] as HTMLElement | undefined; if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" }); }, [sheet?.id, all]);
  const last = doc.sheets.length - 1;
  const thumb = (s: Sheet) => { const has = lookOf(doc, s).sizes; const z = has.some((x) => x.id === size.id) ? size : has[0]; return z.long ? sizeOf("square")! : z; };
  const spot = (e: React.DragEvent): Spot => {
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    if (!size.long || !drawn || !sheet) return { x: x * 100, y: y * 100 };
    const b = boxOf(ready, drawn.size, sheet);
    return { x: x * 100, y: Math.min(100, Math.max(0, ((y * drawn.size.h - b.y) / b.h) * 100)) };
  };
  const names = doc.settings.sizes.some((s) => s.id === size.id) ? doc.settings.sizes : [...doc.settings.sizes, size];
  return (
    <>
      <div className="flex min-h-12 shrink-0 items-center gap-2 border-b px-3">
        <div role="group" aria-label="Which size to show" className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
          {all ? <span className="px-1 text-sm text-muted-foreground max-sm:sr-only">Every image in every size</span> : names.map((s) => <button key={s.id} type="button" aria-pressed={size.id === s.id} title={pixels(s)} onClick={() => onSize(s.id)} className={`h-8 shrink-0 rounded-lg px-2.5 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${size.id === s.id ? "bg-muted" : "text-muted-foreground hover:text-foreground"}`}>{s.name}</button>)}
        </div>
        {sizes}
        <span className="ml-auto flex shrink-0 items-center gap-0.5">
          {!all && sheet && (
            <>
              <Button variant="ghost" size="icon-sm" onClick={() => void does.copy(sheet, size).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})} aria-label="Copy this image" title="Copy this image, to paste it into a post">{copied ? <Check /> : <Copy />}</Button>
              <Button variant="ghost" size="icon-sm" onClick={() => does.twice(sheet.id)} aria-label="Duplicate this image" title="Duplicate this image"><CopyPlus /></Button>
              {last > 0 && <Button variant="ghost" size="icon-sm" onClick={() => does.remove(sheet.id)} aria-label="Delete this image" title="Delete this image"><Trash2 /></Button>}
            </>
          )}
          <Button variant={all ? "secondary" : "ghost"} size="sm" aria-pressed={all} onClick={() => onAll(!all)} title={all ? "Back to one image" : "Every image in every size"} className="ml-1">{all ? <Square /> : <LayoutGrid />} <span className="max-sm:sr-only">{all ? "One image" : "See all"}</span></Button>
        </span>
      </div>
      {all || !sheet ? <Board ready={ready} problems={problems} picked={sheet?.id ?? 0} zoom={zoom / 100} does={does} /> : (
        <>
          <div className="relative min-h-0 flex-1 overflow-auto bg-muted/40 max-lg:h-[52dvh] max-lg:flex-none" onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("[data-image]")) { onTop(null); onField(null); } }}>
            <div ref={room} className="pointer-events-none absolute inset-5 lg:inset-7" />
            <div className="grid min-h-full min-w-full w-fit place-items-center p-5 lg:p-7">
              <div
                data-image className={`relative shadow-xl ring-1 ring-border ${over ? "ring-3 ring-brand" : ""}`} style={{ width: Math.max(80, (width * zoom) / 100) }}
                onDragOver={(e) => { const k = carried(e); if ((k && k !== "page") || e.dataTransfer.types.includes("Files")) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setOver(true); } }} onDragLeave={() => setOver(false)}
                onDrop={(e) => { setOver(false); const k = carried(e); const f = e.dataTransfer.files[0]; if (k && k !== "page") onDropped(k, valueOf(e, k), spot(e)); else if (f && /^image\//.test(f.type)) onFile(f, spot(e)); else return; e.preventDefault(); e.stopPropagation(); }}
              >
                <div onClick={(e) => { onTop(null); if (!size.long) return; const r = e.currentTarget.getBoundingClientRect(); const s = sheetAt(ready, size, (e.clientY - r.top) / r.height); if (s.id !== sheet.id) does.pick(s.id, s.line); }}><Still ready={ready} sheet={sheet} size={size} onDrawn={onDrawn} /></div>
                {drawn && drawn.size.id === size.id && <Stage ready={ready} sheet={sheet} size={drawn.size} marks={drawn.marks} top={top} field={field} onTop={onTop} onField={onField} onChange={onExtra} words={words} onWords={onWords} />}
              </div>
            </div>
          </div>
          {problems.get(sheet.id) && <p role="alert" className="flex items-center gap-2 border-t px-4 py-2 text-sm text-destructive"><X className="size-4 shrink-0" />{problems.get(sheet.id)}</p>}
          <div className="flex shrink-0 items-center gap-2 border-t px-3 py-2">
            <ul ref={strip} aria-label="All images" className="relative flex min-w-0 gap-2 overflow-x-auto p-1 [scrollbar-width:thin]">{doc.sheets.map((s) => {
              const z = thumb(s);
              return (
                <li key={s.id} className="shrink-0" onDragOver={(e) => { const k = carried(e); if (k === "page" || k === "layout") { e.preventDefault(); setTarget(s.id); } }} onDragLeave={() => setTarget(null)} onDrop={(e) => { const k = carried(e); setTarget(null); if (k !== "page" && k !== "layout") return; e.preventDefault(); e.stopPropagation(); onDropped(k, valueOf(e, k), { behind: s.id }); }}>
                  <button type="button" draggable onDragStart={(e) => carry(e, "page", String(s.id))} aria-pressed={s.id === sheet.id} aria-label={`Image ${s.id + 1}: ${nameOf(s)}`} title={`${nameOf(s)}. Drag it to another place`} onClick={() => does.pick(s.id, s.line)} className={`relative block overflow-hidden rounded-md ring-1 outline-none focus-visible:ring-3 focus-visible:ring-ring ${target === s.id ? "ring-3 ring-foreground" : s.id === sheet.id ? "ring-2 ring-brand" : "ring-border hover:ring-foreground/40"}`} style={{ width: Math.min(150, (58 * z.w) / z.h) }}>
                    <Still ready={ready} sheet={s} size={z} />
                    <span className="absolute bottom-0.5 left-0.5 rounded bg-black/70 px-1 text-[10px] leading-4 text-white tabular-nums">{s.id + 1}</span>
                  </button>
                </li>
              );
            })}</ul>
            <button type="button" onClick={onAdd} aria-label="Add an image" title="Add an image" className="grid h-[58px] w-11 shrink-0 place-items-center rounded-md border-2 border-dashed text-muted-foreground outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><Plus className="size-5" /></button>
            {last > 0 && <span className="ml-auto flex shrink-0 items-center max-sm:hidden"><Button variant="ghost" size="icon-sm" disabled={!sheet.id} onClick={() => does.pick(sheet.id - 1, 0)} aria-label="The image before" title="The image before"><ChevronLeft /></Button><span className="text-xs text-muted-foreground tabular-nums">{sheet.id + 1}/{last + 1}</span><Button variant="ghost" size="icon-sm" disabled={sheet.id === last} onClick={() => does.pick(sheet.id + 1, 0)} aria-label="The next image" title="The next image"><ChevronRight /></Button></span>}
          </div>
        </>
      )}
      <div aria-live="polite" className="flex min-h-10 shrink-0 items-center gap-3 border-t px-4 text-xs text-muted-foreground">
        {foot}
        <span className="ml-auto flex shrink-0 items-center gap-1 max-sm:hidden">
          <Button variant="ghost" size="icon-sm" disabled={zoom <= 40} onClick={() => onZoom(zoom - 20)} aria-label="Smaller" title="Smaller"><Minus /></Button>
          <button type="button" onClick={() => onZoom(100)} title="As large as it fits" className="w-11 rounded text-center tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">{zoom}%</button>
          <Button variant="ghost" size="icon-sm" disabled={zoom >= 300} onClick={() => onZoom(zoom + 20)} aria-label="Larger" title="Larger"><Plus /></Button>
        </span>
      </div>
    </>
  );
}
