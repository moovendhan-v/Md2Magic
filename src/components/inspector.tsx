import { ArrowUpRight, Circle, Copy, Image, Layers, Minus, MousePointer2, Plus, RotateCcw, Shapes, Square, Tag, Trash2, Type } from "lucide-react";
import { useMemo, useState } from "react";
import { chip, Few, Group, Slide, Words } from "@/components/controls";
import { IconGrid } from "@/components/panels";
import { Still } from "@/components/still";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { LAYOUTS, layoutFor } from "@/layouts";
import type { Ready } from "@/lib/compose";
import { isPicture, lookOf, nameOf, type Sheet } from "@/lib/doc";
import { addExtra, addHeading, addPoint, addText, setAdjust, setExtra, setIcon, setLayout, setWord, setWords, toFront, wordsOf } from "@/lib/edit";
import { type Adjust, ADJUSTS, type Extra, hasWhat, isLine, type Kind, nameOfExtra } from "@/lib/extras";
import { sizeOf } from "@/lib/sizes";

const KIND_ICONS: Record<Kind, typeof Type> = { text: Type, label: Tag, icon: Shapes, picture: Image, box: Square, circle: Circle, line: Minus, arrow: ArrowUpRight };
const NAMES: Record<Kind, string> = { text: "Text", label: "Label", icon: "Icon", picture: "Picture", box: "Frame", circle: "Circle", line: "Line", arrow: "Arrow" };
const SMALL = sizeOf("square")!;
/** Layouts that show nothing but words. */
const BARE = ["title", "punch", "post"];

function Top({ e, n, accent, onPut, onTop, onDelete, onTwice, onFront, onPicture }: { e: Extra; n: number; accent: string; onPut: (e: Partial<Extra>) => void; onTop: (n: number | null) => void; onDelete: () => void; onTwice: () => void; onFront: () => void; onPicture: () => void }) {
  const [icons, setIcons] = useState(false);
  const color = e.color ?? "";
  const line = isLine(e.kind);
  return (
    <div>
      <div className="flex items-center gap-0.5 border-b py-2 pr-2 pl-4">
        <h2 className="mr-auto truncate text-sm font-semibold">{NAMES[e.kind]}</h2>
        <Button variant="ghost" size="icon-sm" aria-label="To the front" title="To the front" onClick={onFront}><Layers /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Duplicate it" title="Duplicate it" onClick={onTwice}><Copy /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Delete it" title="Delete it (Delete)" onClick={onDelete}><Trash2 /></Button>
        <Button variant="ghost" size="sm" onClick={() => onTop(null)}>Done</Button>
      </div>
      {(e.kind === "text" || e.kind === "label") && <Group title="Words"><Words key={n} label="Words" rows={e.kind === "text" ? 2 : 1} value={e.what.replaceAll("\\n", "\n")} onChange={(v) => v.trim() && onPut({ what: (e.kind === "label" ? v.replace(/\n/g, " ") : v).trim() })} /></Group>}
      {(e.kind === "icon" || e.kind === "picture") && <Group title={e.kind === "icon" ? "Icon" : "File"}><div className="flex items-center justify-between gap-2"><span className="truncate text-xs text-muted-foreground">{nameOfExtra(e)}</span><Button variant="outline" size="sm" onClick={() => (e.kind === "icon" ? setIcons(true) : onPicture())}>Choose another</Button></div></Group>}
      {e.kind !== "picture" && (
        <Group title="Colour">
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" aria-pressed={!color} onClick={() => onPut({ color: undefined })} className={chip(!color)}>Usual</button>
            <button type="button" aria-pressed={color === "accent"} onClick={() => onPut({ color: "accent" })} className={chip(color === "accent")}>Your colour</button>
            {["#ffffff", "#09090b", "#f59e0b", "#10b981", "#0ea5e9", "#e11d48"].map((c) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => onPut({ color: c })} className={`size-7 rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring ${color === c ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`} style={{ background: c }} />)}
            <input type="color" aria-label="Another colour" title="Another colour" value={color.startsWith("#") ? color : accent} onChange={(x) => onPut({ color: x.target.value })} className="size-7 cursor-pointer rounded-md border bg-transparent" />
          </div>
        </Group>
      )}
      <Group title="Place and size">
        <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground"><MousePointer2 className="size-3.5" /> Or drag it on the image</p>
        <Slide name={line ? "Thickness" : e.kind === "box" ? "Width" : "Size"} min={line ? 0.2 : 1} max={line ? 4 : hasWhat(e.kind) && e.kind !== "picture" ? 60 : 170} step={line ? 0.1 : 0.5} value={e.size} onChange={(size) => onPut({ size })} />
        {e.kind === "box" && <Slide name="Height" min={1} max={170} step={0.5} value={e.high ?? e.size} onChange={(high) => onPut({ high })} />}
        {!line && <Slide name="Turn" unit="°" min={-180} max={180} value={e.turn} onChange={(turn) => onPut({ turn })} />}
        <Slide name={line ? "From, across" : "Across"} unit="%" min={0} max={100} value={e.x} onChange={(x) => onPut({ x })} />
        <Slide name={line ? "From, down" : "Down"} unit="%" min={0} max={100} value={e.y} onChange={(y) => onPut({ y })} />
        {e.to && <><Slide name="To, across" unit="%" min={0} max={100} value={e.to[0]} onChange={(x) => onPut({ to: [x, e.to![1]] })} /><Slide name="To, down" unit="%" min={0} max={100} value={e.to[1]} onChange={(y) => onPut({ to: [e.to![0], y] })} /></>}
      </Group>
      {icons && <Window title="Choose an icon" onClose={() => setIcons(false)}><IconGrid onPick={(what) => { onPut({ what }); setIcons(false); }} /></Window>}
    </div>
  );
}

/** Everything about the chosen image, or about what is chosen on it. Each change is written into the text. */
export function Inspector({ md, ready, sheet, top, onTop, onChange, onText, onSlides, onPicture }: {
  md: string; ready: Ready; sheet?: Sheet; top: number | null; onTop: (n: number | null) => void; onChange: (md: string, typing?: boolean) => void;
  /** Goes to a line of the text. */ onText: (line: number) => void; onSlides: () => void; /** Asks for a picture of your own. */ onPicture: (now: string, put: (id: string) => void) => void;
}) {
  const [icon, setIconFor] = useState<number | null>(null);
  const { doc } = ready;
  const fits = useMemo(() => {
    if (!sheet) return [];
    const now = layoutFor(sheet, doc.settings.version).id;
    const more = !!(sheet.items.length || sheet.columns || sheet.table || sheet.code || sheet.block || sheet.quote || sheet.number || sheet.media);
    return LAYOUTS.filter((l) => l.id === now || (BARE.includes(l.id) ? !more && (l.needs?.has(sheet) ?? true) : l.needs?.has(sheet))).map((l) => ({ id: l.id, on: l.id === now, about: l.about.replaceAll("`", ""), sheet: { ...sheet, use: l.id, extras: undefined } }));
  }, [sheet, doc.settings.version]);
  const plain = useMemo(() => ({ ...ready, doc: { ...doc, settings: { ...doc.settings, numbers: false } } }), [ready, doc]);
  if (!sheet) return <p className="p-4 text-sm text-muted-foreground">Add an image from the left to begin.</p>;
  const id = sheet.id;
  const look = lookOf(doc, sheet);
  const extra = top === null ? undefined : sheet.extras?.[top];
  if (extra && top !== null) {
    const bare = ({ line: _, ...e }: Extra & { line: number }): Extra => e;
    const put = (e: Partial<Extra>) => onChange(setExtra(md, id, top, { ...bare(sheet.extras![top]), ...e }), true);
    return <Top e={extra} n={top} accent={look.accent} onPut={put} onTop={onTop} onDelete={() => { onTop(null); onChange(setExtra(md, id, top)); }} onPicture={() => onPicture(extra.what, (what) => onChange(setExtra(md, id, top, { ...bare(sheet.extras![top]), what })))}
      onTwice={() => { const e = bare(sheet.extras![top]); onChange(addExtra(md, id, { ...e, x: Math.min(100, e.x + 4), y: Math.min(100, e.y + 4), ...(e.to && { to: [Math.min(100, e.to[0] + 4), Math.min(100, e.to[1] + 4)] as [number, number] }) })); onTop(sheet.extras!.length); }}
      onFront={() => { onChange(toFront(md, id, top)); onTop(sheet.extras!.length - 1); }} />;
  }
  const { at } = sheet;
  const field = (name: string, lines: number[], hot = false) => <Words key={`${id} ${name}`} label={name} hot={hot} value={wordsOf(md, lines)} onChange={(v) => (v.trim() || name !== "Heading") && onChange(setWords(md, lines, v), true)} />;
  const row = (name: string, body: React.ReactNode) => <div className="mb-2 last:mb-0"><p className="mb-1 text-xs text-muted-foreground">{name}</p>{body}</div>;
  const points = (lines: number[], items: Sheet["items"], side?: number) => (
    <ul className="grid gap-1.5">
      {items.map((it, i) => (
        <li key={`${id} ${side} ${i}`} className="flex items-start gap-1">
          <Button variant="outline" size="icon-sm" className="mt-1 text-brand" aria-label={`Icon of point ${i + 1}`} title="Choose an icon" onClick={() => setIconFor(lines[i])}>{it.icon && ready.icons[it.icon] ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ready.icons[it.icon].map(([Tag, a], k) => { const T = Tag as "path"; return <T key={k} {...a} />; })}</svg> : <Shapes className="opacity-50" />}</Button>
          <span className="min-w-0 flex-1"><Words label={`Point ${i + 1}`} value={wordsOf(md, [lines[i]])} onChange={(v) => v.trim() && onChange(setWords(md, [lines[i]], v), true)} /></span>
          <Button variant="ghost" size="icon-sm" className="mt-1" aria-label={`Delete point ${i + 1}`} title="Delete it" onClick={() => onChange(setWords(md, [lines[i]], ""))}><Trash2 /></Button>
        </li>
      ))}
      <li><Button variant="ghost" size="sm" onClick={() => onChange(addPoint(md, id, side))}><Plus /> Add a point</Button></li>
    </ul>
  );
  const written = sheet.code ?? (sheet.block?.app === "arch" ? sheet.block : undefined);
  const headed = !!sheet.title;
  const lit = !!sheet.media || isPicture(look.background);
  return (
    <div>
      <div className="flex items-center justify-between gap-2 border-b py-2 pr-2 pl-4"><h2 className="truncate text-sm font-semibold">{nameOf(sheet)}</h2><Button variant="ghost" size="sm" onClick={() => onText(sheet.line)} title="Go to this image in the text">Markdown</Button></div>
      <Group title="Words">
        {headed && row("Heading", field("Heading", [sheet.line], true))}
        {at.label !== undefined && row("Small line on top", field("Small line on top", [at.label]))}
        {at.number !== undefined && row("Number, with what it means", field("Number", [at.number]))}
        {at.quote.length > 0 && row("Quote", field("Quote", at.quote))}
        {at.by !== undefined && row("Who said it", field("Who said it", [at.by]))}
        {at.text.length > 0 && row("Text", field("Text", at.text))}
        {sheet.items.length > 0 && row("Points", points(at.items, sheet.items))}
        {sheet.columns?.map((c, i) => <div key={i} className="mb-3"><Words key={`${id} side ${i}`} label={`Side ${i + 1}`} value={wordsOf(md, [at.columns[i].line])} onChange={(v) => v.trim() && onChange(setWords(md, [at.columns[i].line], v), true)} /><div className="mt-1.5">{points(at.columns[i].items, c.items, i)}</div></div>)}
        {at.button !== undefined && row("Button", field("Button", [at.button]))}
        <div className="mt-1 flex flex-wrap gap-1">
          {!headed && !sheet.block && <Button variant="outline" size="xs" onClick={() => onChange(addHeading(md, id, "Your heading"))}><Plus /> Heading</Button>}
          {at.label === undefined && <Button variant="outline" size="xs" onClick={() => onChange(setWord(md, id, "label", "Your topic"))}><Plus /> Small line</Button>}
          {!at.text.length && !sheet.block && !sheet.quote && <Button variant="outline" size="xs" onClick={() => onChange(addText(md, id, "Say it in one sentence"))}><Plus /> Text</Button>}
          {at.button === undefined && <Button variant="outline" size="xs" onClick={() => onChange(setWord(md, id, "button", "Read more"))}><Plus /> Button</Button>}
        </div>
      </Group>
      {(written || sheet.table) && <Group title={sheet.block ? "Diagram" : sheet.table ? "Table" : "Code"}><Button variant="outline" size="sm" onClick={() => onText(written?.line ?? sheet.line)}>Change it in the Markdown</Button></Group>}
      {sheet.block?.app === "slides" && <Group title="Slide"><div className="flex flex-wrap gap-1"><Button variant="outline" size="sm" onClick={onSlides}>Choose another slide</Button><Button variant="ghost" size="sm" onClick={() => onText(sheet.block!.line)}>Change its text</Button></div></Group>}
      {fits.length > 1 && (
        <Group title="Layout" act={sheet.use && <Button variant="ghost" size="xs" onClick={() => onChange(setLayout(md, id))}><RotateCcw /> Choose for me</Button>}>
          <ul className="grid grid-cols-3 gap-2">{fits.map((l) => <li key={l.id}><button type="button" aria-pressed={l.on} title={l.about} onClick={() => onChange(setLayout(md, id, l.id))} className={`block w-full overflow-hidden rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-ring ${l.on ? "border-brand ring-2 ring-brand" : "hover:border-foreground/40"}`}><Still ready={plain} sheet={l.sheet} size={SMALL} /></button><span className="mt-1 block truncate text-xs text-muted-foreground capitalize">{l.id}</span></li>)}</ul>
        </Group>
      )}
      {lit && (
        <Group title="Picture" act={sheet.adjust && <Button variant="ghost" size="xs" onClick={() => onChange(setAdjust(md, id, {}))}><RotateCcw /> Reset</Button>}>
          {sheet.media && <Button variant="outline" size="sm" className="mb-2 w-full" onClick={() => onPicture(sheet.media!.src, (src) => onChange(md.split("\n").map((l, i) => (i === sheet.media!.line - 1 ? l.replace(/\]\(.*\)\s*$/, () => `](${src})`) : l)).join("\n")))}><Image /> Choose another picture</Button>}
          {layoutFor(sheet, doc.settings.version).id === "picture" && <div className="mb-2"><Few label="Frame" value={look.frame} of={[["none", "No frame"], ["browser", "Browser"], ["phone", "Phone"]]} onPick={(v) => onChange(setWord(md, id, "frame", v === doc.settings.frame ? "" : v))} /></div>}
          {ADJUSTS.map((k) => <Slide key={k} name={k[0].toUpperCase() + k.slice(1)} min={k === "vignette" ? 0 : -100} max={100} value={sheet.adjust?.[k] ?? 0} onChange={(v) => { const { line: _, ...now } = sheet.adjust ?? { line: 0 }; onChange(setAdjust(md, id, { ...(now as Adjust), [k]: v }), true); }} />)}
        </Group>
      )}
      {!!sheet.extras?.length && (
        <Group title="On top">
          <ul className="grid gap-1">{sheet.extras.map((e, n) => { const Icon = KIND_ICONS[e.kind]; return <li key={n}><button type="button" onClick={() => onTop(n)} className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{hasWhat(e.kind) ? nameOfExtra(e) : NAMES[e.kind]}</span></button></li>; })}</ul>
        </Group>
      )}
      {icon !== null && <Window title="Choose an icon" onClose={() => setIconFor(null)}><IconGrid onPick={(n) => { onChange(setIcon(md, icon, n)); setIconFor(null); }} /></Window>}
    </div>
  );
}
