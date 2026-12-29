import { ArrowUpRight, Check, Circle, Minus, Music, Search, Square } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { OwnFiles } from "@/components/own-files";
import { carry } from "@/lib/drag";
import { ENTERS, newExtra, TRANSITIONS, type Enter, type Extra, type Transition } from "@/lib/extras";
import { isOwnMusic, type Settings } from "@/lib/film";
import { allIcons, type Icons } from "@/lib/icons";
import { BEST, FAST, MUSIC, type Named } from "@/lib/names";

export const Panel = ({ title, about, children }: { title: string; about?: string; children: React.ReactNode }) => (
  <div className="h-[60dvh] overflow-y-auto p-4 lg:h-auto lg:min-h-0 lg:flex-1">
    <h2 className="font-display text-base font-extrabold tracking-tight">{title}</h2>
    {about && <p className="mt-1 mb-4 text-sm text-muted-foreground">{about}</p>}
    {children}
  </div>
);
const Part = ({ title, children }: { title: string; children: React.ReactNode }) => <section aria-label={title} className="mb-6"><h3 className="mb-2 text-sm font-semibold">{title}</h3>{children}</section>;
const tile = "cursor-grab rounded-lg border bg-card outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring";

const TEXTS: [name: string, look: string, extra: Extra][] = [
  ["Title", "font-display text-2xl font-extrabold", { ...newExtra("text", "Your title"), size: 12, y: 30 }],
  ["Heading", "font-display text-lg font-extrabold", { ...newExtra("text", "Your heading"), size: 8, y: 20 }],
  ["Small text", "font-display text-sm font-bold", { ...newExtra("text", "Something to know"), size: 4.5, y: 85 }],
  ["Label", "rounded-md bg-field px-2.5 py-1 text-sm font-semibold text-white", { ...newExtra("label", "New"), x: 85, y: 14 }],
  ["Name of a person", "rounded-md bg-field px-2.5 py-1 text-xs font-semibold text-white", { ...newExtra("label", "Name, what they do"), size: 4, x: 22, y: 86 }],
];
/** Words that lie on top of a scene. */
export function Texts({ onAdd }: { onAdd: (e: Extra) => void }) {
  return (
    <Panel title="Text" about="It lies on top of the chosen scene. Click it, or drag it onto the picture. Then move it there and write your words on the right.">
      <ul className="grid gap-2">{TEXTS.map(([name, look, extra]) => (
        <li key={name}><button type="button" draggable onDragStart={(e) => carry(e, "extra", JSON.stringify(extra))} onClick={() => onAdd(extra)} className={`flex min-h-16 w-full items-center justify-between gap-3 px-4 py-2 text-left ${tile}`}><span className={`truncate ${look}`}>{extra.what}</span><span className="shrink-0 text-xs text-muted-foreground">{name}</span></button></li>
      ))}</ul>
    </Panel>
  );
}

const SHAPES = [["arrow", "Arrow", ArrowUpRight], ["line", "Line", Minus], ["box", "Frame", Square], ["circle", "Circle", Circle]] as const;
const LIKED = ["star", "heart", "check", "x", "thumbs-up", "rocket", "sparkles", "zap", "flame", "trophy", "lightbulb", "bell", "lock", "shield-check", "cloud", "database", "server", "code", "terminal", "bug", "git-branch", "cpu", "globe", "user", "users", "mail", "calendar", "clock", "map-pin", "credit-card", "shopping-cart", "camera", "mic", "music", "play", "hand", "mouse-pointer-2", "eye", "search", "settings"];
/** Shapes and icons that lie on top of a scene. */
export function Elements({ onAdd }: { onAdd: (e: Extra) => void }) {
  const [icons, setIcons] = useState<Icons>({});
  const [words, setWords] = useState("");
  const asked = useDeferredValue(words.trim().toLowerCase().replace(/\s+/g, "-"));
  useEffect(() => void allIcons().then(setIcons, () => {}), []);
  const shown = useMemo(() => (asked ? Object.keys(icons).filter((n) => n.includes(asked)).slice(0, 80) : LIKED.filter((n) => icons[n])), [icons, asked]);
  return (
    <Panel title="Elements" about="Click to put one on the chosen scene, or drag it to its place on the picture.">
      <Part title="Shapes">
        <ul className="grid grid-cols-4 gap-2">{SHAPES.map(([kind, name, Icon]) => (
          <li key={kind}><button type="button" draggable onDragStart={(e) => carry(e, "extra", JSON.stringify(newExtra(kind)))} onClick={() => onAdd(newExtra(kind))} className={`grid w-full place-items-center gap-1.5 py-3 text-xs ${tile}`}><Icon className="size-6 text-video" />{name}</button></li>
        ))}</ul>
      </Part>
      <Part title="Icons">
        <label className="mb-2 flex h-9 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring"><Search className="size-4 shrink-0 text-muted-foreground" /><input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Find an icon" aria-label="Find an icon" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">{shown.map((n) => (
          <li key={n}><button type="button" draggable title={n} aria-label={n} onDragStart={(e) => carry(e, "extra", JSON.stringify(newExtra("icon", n)))} onClick={() => onAdd(newExtra("icon", n))} className={`grid aspect-square w-full place-items-center ${tile}`}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{icons[n].map(([Tag, a], i) => { const T = Tag as "path"; return <T key={i} {...a} />; })}</svg>
          </button></li>
        ))}</ul>
        {asked && !shown.length && <p className="text-sm text-muted-foreground">There is no icon with this name.</p>}
      </Part>
    </Panel>
  );
}

const ABOUT: Record<Transition, string> = { sheet: "Comes up from below", cut: "At once", fade: "One through the other", dip: "Through black", slide: "In from the right", push: "Pushes the other out", wipe: "From left to right", circle: "Out of the middle", zoom: "Comes closer" };
/** Two scenes, and how one takes the place of the other. It moves while someone points at it. */
function Shown({ name }: { name: Transition }) {
  return <span aria-hidden className={`tr tr-${name} relative block aspect-video overflow-hidden rounded-md bg-zinc-700`}><i className="absolute inset-0 grid place-items-center bg-zinc-600 font-display text-lg font-extrabold text-white/80 not-italic">1</i><b className="absolute inset-0 grid place-items-center bg-field font-display text-lg font-extrabold text-white">2</b></span>;
}
export function Transitions({ now, scene, usual, onPick, onUsual }: { now?: Enter; /** What the chosen scene is called. */ scene: string; usual: Transition; onPick: (e?: Enter) => void; onUsual: (t: Transition) => void }) {
  const long = now?.seconds ?? ENTERS;
  const name = now?.name ?? usual;
  return (
    <Panel title="Transitions" about="How a scene takes the place of the one before it. Click one for the chosen scene, or drag it onto a scene of the timeline.">
      <Part title={`Into “${scene}”`}>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">{TRANSITIONS.map((t) => (
          <li key={t}><button type="button" draggable aria-pressed={name === t} onDragStart={(e) => carry(e, "enter", t)} onClick={() => onPick({ name: t, ...(now?.seconds && { seconds: now.seconds }) })} className={`w-full p-1.5 text-left ${tile} ${name === t ? "border-video ring-1 ring-video" : ""}`}><Shown name={t} /><span className="mt-1.5 block px-0.5 text-sm font-medium capitalize">{t}</span><span className="block truncate px-0.5 text-xs text-muted-foreground">{ABOUT[t]}</span></button></li>
        ))}</ul>
      </Part>
      {name !== "cut" && <label className="mb-6 block text-sm"><span className="flex justify-between"><span className="font-semibold">How long</span><span className="text-muted-foreground tabular-nums">{long.toFixed(1)} s</span></span><input type="range" min={0.1} max={3} step={0.1} value={long} onChange={(e) => onPick({ name, seconds: Number(e.target.value) })} className="mt-2 w-full cursor-pointer accent-video" /></label>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={name === usual} onClick={() => onUsual(name)}>Use “{name}” for all scenes</Button>
        {now && <Button variant="ghost" size="sm" onClick={() => onPick()}>As all the others</Button>}
      </div>
    </Panel>
  );
}

/** Who speaks, and what plays. */
export function Sound({ settings, onVoice, onMusic }: { settings: Settings; onVoice: (v: string) => void; onMusic: (v: string) => void }) {
  const row = (now: string, pick: (v: string) => void) => ([id, name]: Named[number]) => (
    <li key={id}><button type="button" aria-pressed={now === id} onClick={() => pick(id)} className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg border px-3 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${now === id ? "border-video bg-muted font-medium" : ""}`}><span className="truncate">{name}</span>{now === id && <Check className="size-4 shrink-0 text-video" />}</button></li>
  );
  const two = "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-1.5";
  return (
    <Panel title="Voice and music">
      <div className="h-4" />
      <Part title="The most natural voices"><ul className={two}>{BEST.map(row(settings.voice, onVoice))}</ul></Part>
      <Part title="Fast voices, which play almost at once"><ul className={two}>{[...FAST, ["none", "No voice"] as const].map(row(settings.voice, onVoice))}</ul></Part>
      <Part title="Music"><ul className={two}>{MUSIC.map(row(settings.music, onMusic))}</ul></Part>
      <Part title="Music of your own">
        {isOwnMusic(settings.music) && <p className="mb-2 flex items-center gap-2 text-sm"><Music className="size-4 text-video" /> <span className="truncate">{settings.music}</span></p>}
        <OwnFiles kind="music" now={settings.music} onPick={onMusic} />
      </Part>
    </Panel>
  );
}
