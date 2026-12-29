import { Check, ChevronLeft, ChevronRight, Copy, CopyPlus, Download, FileText, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Still } from "@/components/still";
import { Button } from "@/components/ui/button";
import { sheetAt, type Ready } from "@/lib/compose";
import { nameOf, shotsOf, type Sheet } from "@/lib/doc";
import { pixels, type Size } from "@/lib/sizes";

export interface Does {
  pick(sheet: number, line: number, /** Shows it large. */ size?: Size): void;
  save(sheet: Sheet, size: Size): void;
  copy(sheet: Sheet, size: Size): Promise<void>;
  pdf(size: Size): void;
  move(from: number, to: number): void;
  twice(sheet: number): void;
  remove(sheet: number): void;
}
/** How high the images of one size are shown: flat ones lower, so that each has about the same area. */
const widthOf = (s: Size, zoom: number) => Math.round(s.long ? 440 * zoom : Math.sqrt((s.w / s.h) * 88_000) * zoom);

function Shot({ ready, sheet, size, picked, zoom, does, problem }: { ready: Ready; sheet: Sheet; size: Size; picked: boolean; zoom: number; does: Does; problem?: string }) {
  const [copied, setCopied] = useState(false);
  const last = size.long ? 0 : ready.doc.sheets.length - 1;
  const name = size.long ? ready.doc.title : nameOf(sheet);
  return (
    <li className="group/shot max-w-[84vw] shrink-0 lg:max-w-full" style={{ width: widthOf(size, zoom) }}>
      <button type="button" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); const s = size.long && e.detail ? sheetAt(ready, size, (e.clientY - r.top) / r.height) : sheet; does.pick(s.id, s.line, size); }} aria-pressed={picked} aria-label={`${name}, ${size.name}. Open it`} className={`block w-full overflow-hidden rounded-lg ring-1 outline-none focus-visible:ring-3 focus-visible:ring-ring ${picked ? "ring-3 ring-brand" : "ring-border"}`}>
        <Still ready={ready} sheet={sheet} size={size} />
      </button>
      {problem && <p role="alert" className="mt-1.5 text-sm text-destructive">{problem}</p>}
      <div className={`mt-1 flex items-center transition-opacity group-focus-within/shot:opacity-100 group-hover/shot:opacity-100 ${picked ? "" : "lg:opacity-0"}`}>
        <Button variant="ghost" size="icon-sm" onClick={() => does.save(sheet, size)} aria-label={`Download ${name}`} title="Download this image"><Download /></Button>
        <Button variant="ghost" size="icon-sm" onClick={() => void does.copy(sheet, size).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})} aria-label={`Copy ${name}`} title="Copy this image, to paste it into a post">{copied ? <Check /> : <Copy />}</Button>
        <span className="flex-1" />
        {last > 0 && <Button variant="ghost" size="icon-sm" disabled={!sheet.id} onClick={() => does.move(sheet.id, sheet.id - 1)} aria-label="Move it forward" title="Move it forward"><ChevronLeft /></Button>}
        {last > 0 && <Button variant="ghost" size="icon-sm" disabled={sheet.id === last} onClick={() => does.move(sheet.id, sheet.id + 1)} aria-label="Move it back" title="Move it back"><ChevronRight /></Button>}
        {!size.long && <Button variant="ghost" size="icon-sm" onClick={() => does.twice(sheet.id)} aria-label="Duplicate" title="Duplicate"><CopyPlus /></Button>}
        {last > 0 && <Button variant="ghost" size="icon-sm" onClick={() => does.remove(sheet.id)} aria-label="Remove" title="Remove"><Trash2 /></Button>}
      </div>
    </li>
  );
}

/** Every image in every size, and the text beside them. */
export function Board({ ready, problems, picked, zoom, does }: { ready: Ready; problems: Map<number, string>; picked: number; zoom: number; does: Does }) {
  const { doc } = ready;
  const shots = shotsOf(doc);
  const all = [...new Map([...doc.settings.sizes, ...shots.map((s) => s.size)].map((s) => [s.id, s])).values()].filter((z) => shots.some((s) => s.size.id === z.id));
  const [only, setOnly] = useState("");
  const shown = all.some((s) => s.id === only) ? all.filter((s) => s.id === only) : all;
  const single = shown.every((z) => shots.filter((s) => s.size.id === z.id).length === 1);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 lg:px-6">
      {all.length > 1 && (
        <div role="group" aria-label="Which size to show" className="sticky top-0 z-10 -mx-4 flex gap-1 overflow-x-auto bg-background px-4 py-3 lg:-mx-6 lg:px-6">
          {[{ id: "", name: "All sizes" }, ...all].map((s) => <button key={s.id} type="button" aria-pressed={(shown === all ? "" : only) === s.id} onClick={() => { setOnly(s.id); box.current?.scrollTo({ top: 0 }); }} className={`h-8 shrink-0 rounded-lg px-3 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${(shown === all ? "" : only) === s.id ? "bg-muted" : "text-muted-foreground hover:text-foreground"}`}>{s.name}</button>)}
        </div>
      )}
      {/* One image in many sizes: they stand beside each other. */}
      <div className={single ? "flex flex-wrap items-start gap-x-6" : ""}>{shown.map((size) => {
        const mine = shots.filter((s) => s.size.id === size.id);
        return (
          <section key={size.id} aria-label={size.name} className="pt-4">
            <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-semibold">{size.name}</h2>
              <span className="text-sm text-muted-foreground tabular-nums">{pixels(size)}</span>
              {mine.length > 1 && size.swipe && <Button variant="outline" size="sm" onClick={() => does.pdf(size)} title="One page for each image. LinkedIn shows it as a carousel when you upload it as a document"><FileText /> Download PDF</Button>}
            </div>
            <ul className="-mx-4 flex items-start gap-x-5 gap-y-4 px-4 py-1 max-lg:overflow-x-auto lg:mx-0 lg:flex-wrap lg:px-0">{mine.map(({ sheet }) => <Shot key={sheet.id} ready={ready} sheet={sheet} size={size} picked={sheet.id === picked} zoom={zoom} does={does} problem={problems.get(sheet.id)} />)}</ul>
          </section>
        );
      })}</div>
      {doc.caption && (
        <section aria-label="Text of the post" className="mt-8 max-w-2xl border-t pt-4">
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <h2 className="font-semibold">Text of the post</h2>
            <span className="text-sm text-muted-foreground tabular-nums">{doc.caption.length} letters</span>
            <Button variant="outline" size="sm" onClick={() => void navigator.clipboard.writeText(doc.caption).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy the text"}</Button>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{doc.caption}</p>
          {all.filter((s) => s.letters && doc.caption.length > s.letters).map((s) => <p key={s.id} className="mt-2 text-sm text-destructive">Too long for {s.name}, which takes {s.letters} letters.</p>)}
        </section>
      )}
      {!shots.length && <p className="grid h-60 place-items-center text-muted-foreground">Write a heading, such as “# Hello”, and it becomes an image.</p>}
    </div>
  );
}
export const Busy = () => <span className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Drawing</span>;
