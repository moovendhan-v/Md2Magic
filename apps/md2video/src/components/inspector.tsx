import { ArrowUpRight, Circle, Image, Minus, MousePointer2, Plus, RotateCcw, Shapes, Square, Tag, Trash2, Type } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { Button } from "@/components/ui/button";
import { addSaid, setAdjust, setAnimation, setCamera, setExtra, setHeading, setLength, setSaid, setWait } from "@/lib/edit";
import { ADJUSTS, hasWhat, isLine, MOVES, nameOfMove, WIDE_MOVES, type Adjust, type Extra, type Kind, type Move } from "@/lib/extras";
import type { Scene } from "@/lib/film";
import { animationOf, nameOf } from "@/lib/kinds";
import type { Timed } from "@/lib/time";

export const KIND_ICONS: Record<Kind, typeof Type> = { text: Type, label: Tag, icon: Shapes, picture: Image, box: Square, circle: Circle, line: Minus, arrow: ArrowUpRight };
export const nameOfExtra = (e: Extra) => (hasWhat(e.kind) ? e.what.replaceAll("\\n", " ").split("/").pop()! : e.kind);

function Group({ title, act, children }: { title: string; act?: React.ReactNode; children: React.ReactNode }) {
  return <section aria-label={title} className="border-b px-4 py-3.5 last:border-b-0"><div className="mb-2.5 flex h-6 items-center justify-between"><h3 className="text-sm font-semibold">{title}</h3>{act}</div>{children}</section>;
}
function Slide({ name, value, min, max, step = 1, unit = "", onChange }: { name: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  const places = step < 1 ? 1 : 0;
  return (
    <div className="grid grid-cols-[5.25rem_minmax(0,1fr)_4.25rem] items-center gap-2 py-1 text-xs">
      <span className="truncate text-muted-foreground">{name}</span>
      <input type="range" aria-label={name} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full min-w-0 cursor-pointer accent-video" />
      <span className="flex h-7 items-center rounded-md border px-1.5 focus-within:ring-2 focus-within:ring-ring"><input type="number" aria-label={`${name}, as a number`} min={min} max={max} step={step} value={Number(value.toFixed(places))} onChange={(e) => { if (e.target.value !== "") onChange(Math.min(max, Math.max(min, Number(e.target.value)))); }} className="w-full min-w-0 [appearance:textfield] bg-transparent text-right tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none" /><span className="pl-0.5 text-muted-foreground">{unit}</span></span>
    </div>
  );
}
/** A text that is written into the film while one types. Its own copy keeps spaces that the film leaves out. */
function Words({ value, label, onChange, rows = 1, mono }: { value: string; label: string; onChange: (v: string) => void; rows?: number; mono?: boolean }) {
  const [mine, setMine] = useState(value);
  useEffect(() => setMine((m) => (m.trim() === value.trim() ? m : value)), [value]);
  return <textarea aria-label={label} rows={rows} value={mine} onChange={(e) => { setMine(e.target.value); onChange(e.target.value); }} className={`field-sizing-content max-h-40 w-full resize-none rounded-lg border bg-background px-2.5 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${mono ? "font-mono text-xs" : ""}`} />;
}
const chip = (on: boolean) => `h-7 rounded-md border px-2 text-xs font-medium capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-field bg-field text-white" : "hover:bg-muted"}`;
const STILL: Move = { from: { x: 50, y: 50, z: 100 }, to: { x: 50, y: 50, z: 100 } };

/** Everything about the chosen scene, and about what lies on top of it. Each change is written into the text. */
export function Inspector({ md, scene, timed, version, usual, accent, top, onTop, onChange, onLook, onTransitions, onText }: {
  md: string; scene?: Scene; timed: Timed; version: number; usual: string; accent: string; /** What is chosen on top of the scene. */ top: number | null; onTop: (n: number | null) => void;
  onChange: (md: string, typing?: boolean) => void; /** Shows a moment of the scene: 0 is its beginning, 1 its end. */ onLook: (part: number) => void; onTransitions: () => void; onText: (line: number) => void;
}) {
  const fits = useMemo(() => (scene ? ANIMATIONS.filter((a) => a.example && (!a.needs || a.needs.has(scene))) : []), [scene]);
  if (!scene) return <p className="p-4 text-sm text-muted-foreground">Choose a scene on the timeline to change it.</p>;
  const id = scene.id;
  const t = timed.scenes[id];
  const long = t ? t.to - t.from : 5;
  const extra = top === null ? undefined : scene.extras?.[top];
  const camera = scene.camera ?? STILL;
  const moves = scene.media ? WIDE_MOVES : MOVES;
  const preset = scene.camera ? (nameOfMove(scene.camera, moves) ?? nameOfMove(scene.camera)) : "still";
  const putCamera = (m?: Move) => onChange(setCamera(md, id, m), true);
  const putExtra = (e: Partial<Extra>) => extra && onChange(setExtra(md, id, top!, { ...extra, ...e }), true);
  const headed = !!scene.title && /^#{1,2}[ \t]/.test(md.split("\n")[scene.line - 1] ?? "");
  if (extra && top !== null) {
    const color = !extra.color ? "" : extra.color;
    return (
      <div>
        <div className="flex items-center justify-between gap-2 border-b px-4 py-2"><h2 className="truncate text-sm font-semibold capitalize">{extra.kind}</h2><span className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => onTop(null)}>Done</Button><Button variant="ghost" size="icon-sm" aria-label="Delete it" title="Delete it (Delete)" onClick={() => { onTop(null); onChange(setExtra(md, id, top)); }}><Trash2 /></Button></span></div>
        {hasWhat(extra.kind) && <Group title={extra.kind === "icon" ? "Name of the icon" : extra.kind === "picture" ? "File" : "Words"}>{extra.kind === "text" || extra.kind === "label"
          ? <Words key={top} label="Words" rows={extra.kind === "text" ? 2 : 1} value={extra.what.replaceAll("\\n", "\n")} onChange={(v) => v.trim() && putExtra({ what: (extra.kind === "label" ? v.replace(/\n/g, " ") : v).trim() })} />
          : <p className="truncate font-mono text-xs">{extra.what}</p>}</Group>}
        <Group title="Place and size">
          <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground"><MousePointer2 className="size-3.5" /> Or drag it on the picture</p>
          <Slide name={isLine(extra.kind) ? "Begins, across" : "Across"} unit="%" min={0} max={100} value={extra.x} onChange={(x) => putExtra({ x })} />
          <Slide name={isLine(extra.kind) ? "Begins, down" : "Down"} unit="%" min={0} max={100} value={extra.y} onChange={(y) => putExtra({ y })} />
          {extra.to && <><Slide name="Ends, across" unit="%" min={0} max={100} value={extra.to[0]} onChange={(x) => putExtra({ to: [x, extra.to![1]] })} /><Slide name="Ends, down" unit="%" min={0} max={100} value={extra.to[1]} onChange={(y) => putExtra({ to: [extra.to![0], y] })} /></>}
          <Slide name={isLine(extra.kind) ? "Thickness" : extra.kind === "box" ? "Width" : "Size"} min={isLine(extra.kind) ? 0.2 : 1} max={isLine(extra.kind) ? 4 : hasWhat(extra.kind) && extra.kind !== "picture" ? 40 : 170} step={isLine(extra.kind) ? 0.1 : 0.5} value={extra.size} onChange={(size) => putExtra({ size })} />
          {extra.kind === "box" && <Slide name="Height" min={1} max={170} step={0.5} value={extra.high ?? extra.size} onChange={(high) => putExtra({ high })} />}
          {!isLine(extra.kind) && <Slide name="Turn" unit="°" min={-180} max={180} value={extra.turn} onChange={(turn) => putExtra({ turn })} />}
        </Group>
        {extra.kind !== "picture" && (
          <Group title="Colour">
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" aria-pressed={!color} onClick={() => putExtra({ color: undefined })} className={chip(!color)}>Usual</button>
              <button type="button" aria-pressed={color === "accent"} onClick={() => putExtra({ color: "accent" })} className={chip(color === "accent")}>Of the film</button>
              {["#ffffff", "#09090b", "#f59e0b", "#10b981", "#0ea5e9", "#e11d48"].map((c) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => putExtra({ color: c })} className={`size-7 rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring ${color === c ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`} style={{ background: c }} />)}
              <input type="color" aria-label="Another colour" title="Another colour" value={color.startsWith("#") ? color : accent} onChange={(e) => putExtra({ color: e.target.value })} className="size-7 cursor-pointer rounded-md border bg-transparent" />
            </div>
          </Group>
        )}
        <Group title="When">
          <Slide name="Comes at" unit="s" min={0} max={Math.max(1, Math.floor(long * 10) / 10)} step={0.1} value={extra.from} onChange={(from) => putExtra({ from, ...(extra.until !== undefined && extra.until < from + 0.5 && { until: from + 0.5 }) })} />
          <label className="flex items-center gap-2 py-1 text-xs"><input type="checkbox" checked={extra.until === undefined} onChange={(e) => putExtra({ until: e.target.checked ? undefined : Math.max(extra.from + 1, long - 1) })} className="accent-video" /> Stays until the scene ends</label>
          {extra.until !== undefined && <Slide name="Goes at" unit="s" min={0.5} max={Math.max(1, Math.floor(long * 10) / 10)} step={0.1} value={extra.until} onChange={(until) => putExtra({ until: Math.max(extra.from + 0.3, until) })} />}
        </Group>
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2"><h2 className="truncate text-sm font-semibold">{nameOf(scene)}</h2><Button variant="ghost" size="sm" onClick={() => onText(scene.line)} title="Go to this scene in the text">Text</Button></div>
      <Group title="Scene">
        {headed && <Words key={`h${id}`} label="Heading" value={scene.title} onChange={(v) => onChange(setHeading(md, id, v), true)} />}
        <label className="mt-2 flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">Looks like</span>
          <select value={scene.use && fits.some((a) => a.id === scene.use) ? scene.use : ""} onChange={(e) => onChange(setAnimation(md, id, e.target.value || undefined))} className="h-7 min-w-0 flex-1 rounded-md border bg-background px-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value="">{scene.use ? "Choose for me" : `${animationOf(scene, version)} (chosen for you)`}</option>{fits.map((a) => <option key={a.id} value={a.id}>{a.id}</option>)}</select>
        </label>
        <div className="mt-1">{scene.beats.length ? <Slide name="Stays longer" unit="s" min={0} max={20} step={0.1} value={scene.hold ?? 0} onChange={(v) => onChange(setWait(md, id, undefined, v), true)} /> : <Slide name="Length" unit="s" min={0.5} max={60} step={0.1} value={long} onChange={(v) => onChange(setLength(md, id, v), true)} />}</div>
        <div className="mt-1 flex items-center justify-between text-xs"><span className="text-muted-foreground">Comes in with</span><Button variant="outline" size="xs" onClick={onTransitions} disabled={!id} title={id ? undefined : "The first scene has none before it"} className="capitalize">{id ? (scene.enter?.name ?? usual) : "—"}</Button></div>
      </Group>
      <Group title="Voice" act={<Button variant="ghost" size="xs" onClick={() => onChange(addSaid(md, id, "Write here what the voice says."))}><Plus /> Add a line</Button>}>
        {scene.beats.length ? <ul className="grid gap-1.5">{scene.beats.map((b, k) => (
          <li key={k} className="flex items-start gap-1"><Words key={`${id} ${k}`} label={`Line ${k + 1} of the voice`} value={b.text} onChange={(v) => v.trim() && onChange(setSaid(md, id, k, v), true)} /><Button variant="ghost" size="icon-xs" className="mt-1" aria-label="Delete this line" onClick={() => onChange(setSaid(md, id, k))}><Trash2 /></Button></li>
        ))}</ul> : <p className="text-xs text-muted-foreground">Nobody speaks in this scene.</p>}
      </Group>
      <Group title="Zoom and pan">
        <div className="flex flex-wrap gap-1">
          <button type="button" aria-pressed={preset === "still"} onClick={() => putCamera()} className={chip(preset === "still")}>Still</button>
          {Object.keys(moves).map((m) => <button key={m} type="button" aria-pressed={preset === m} onClick={() => { onChange(setCamera(md, id, moves[m])); onLook(1); }} className={chip(preset === m)}>{m}</button>)}
        </div>
        {(["from", "to"] as const).map((k) => (
          <div key={k} className="mt-3">
            <div className="flex items-center justify-between text-xs font-medium">{k === "from" ? "At the beginning" : "At the end"}<Button variant="ghost" size="xs" onClick={() => onLook(k === "from" ? 0 : 1)}>Show</Button></div>
            <Slide name="Zoom" unit="%" min={100} max={400} value={camera[k].z} onChange={(z) => { putCamera({ ...camera, [k]: { ...camera[k], z } }); onLook(k === "from" ? 0 : 1); }} />
            {camera[k].z > 100 && <><Slide name="Across" unit="%" min={0} max={100} value={camera[k].x} onChange={(x) => { putCamera({ ...camera, [k]: { ...camera[k], x } }); onLook(k === "from" ? 0 : 1); }} /><Slide name="Down" unit="%" min={0} max={100} value={camera[k].y} onChange={(y) => { putCamera({ ...camera, [k]: { ...camera[k], y } }); onLook(k === "from" ? 0 : 1); }} /></>}
          </div>
        ))}
      </Group>
      <Group title="Light and colours" act={scene.adjust && <Button variant="ghost" size="xs" onClick={() => onChange(setAdjust(md, id, {}))}><RotateCcw /> Reset</Button>}>
        {ADJUSTS.map((k) => <Slide key={k} name={k[0].toUpperCase() + k.slice(1)} min={k === "vignette" ? 0 : -100} max={100} value={scene.adjust?.[k] ?? 0} onChange={(v) => { const { line: _, ...now } = scene.adjust ?? { line: 0 }; onChange(setAdjust(md, id, { ...(now as Adjust), [k]: v }), true); }} />)}
      </Group>
      <Group title="On top">
        {scene.extras?.length ? <ul className="grid gap-1">{scene.extras.map((e, n) => { const Icon = KIND_ICONS[e.kind]; return <li key={n}><button type="button" onClick={() => onTop(n)} className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{nameOfExtra(e)}</span></button></li>; })}</ul> : <p className="text-xs text-muted-foreground">Add text, icons, arrows or pictures from the left.</p>}
      </Group>
    </div>
  );
}
