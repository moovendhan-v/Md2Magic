import { GENRES, templatesFor } from "@/lib/templates";
import { ArrowUpRight, Circle, Images, Minus, Search, Square, Sparkles, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Few, Panel, Part, TILE, Words } from "@/components/controls";
import { OwnFiles } from "@/components/own-files";
import { Preview } from "@/components/still";
import { Button } from "@md2magic/ui/button";
import { CHOICES, isPicture, type Settings } from "@/lib/doc";
import { carry } from "@/lib/drag";
import { type Extra, newExtra } from "@/lib/extras";
import { allIcons, type Icons } from "@/lib/icons";
import { SETTINGS } from "@/lib/options";

const TEXTS: [name: string, look: string, extra: Extra][] = [
  ["Title", "font-display text-2xl font-extrabold", { ...newExtra("text", "Your title"), size: 12, y: 30 }],
  ["Heading", "font-display text-lg font-extrabold", { ...newExtra("text", "Your heading"), size: 8, y: 20 }],
  ["Small text", "font-display text-sm font-bold", { ...newExtra("text", "Something to know"), size: 4.5, y: 85 }],
  ["Label", "rounded-md bg-field px-2.5 py-1 text-sm font-semibold text-white", { ...newExtra("label", "New"), x: 85, y: 12 }],
  ["Sticker", "-rotate-6 font-display text-lg font-extrabold text-brand", { ...newExtra("text", "Wow!"), size: 11, x: 80, y: 78, turn: -8, color: "accent" }],
];
/** Words that lie on top of an image. */
export function Texts({ onAdd }: { onAdd: (e: Extra) => void }) {
  return (
    <Panel title="Text" about="Click one, or drag it onto the image. The words that are there already can be changed with a click on them.">
      <ul className="grid gap-2">{TEXTS.map(([name, look, extra]) => (
        <li key={name}><button type="button" draggable onDragStart={(e) => carry(e, "extra", JSON.stringify(extra))} onClick={() => onAdd(extra)} className={`flex min-h-16 w-full items-center justify-between gap-3 px-4 py-2 text-left ${TILE}`}><span className={`truncate py-1 ${look}`}>{extra.what}</span><span className="shrink-0 text-xs text-muted-foreground">{name}</span></button></li>
      ))}</ul>
    </Panel>
  );
}

const LIKED = ["star", "heart", "check", "x", "thumbs-up", "rocket", "sparkles", "zap", "flame", "trophy", "lightbulb", "bell", "lock", "shield-check", "cloud", "database", "server", "code", "terminal", "bug", "git-branch", "cpu", "globe", "user", "users", "mail", "calendar", "clock", "map-pin", "credit-card", "shopping-cart", "camera", "mic", "music", "play", "hand", "mouse-pointer-2", "eye", "search", "settings"];
/** The icons of Lucide, to click or to drag. */
export function IconGrid({ onPick, drag }: { onPick: (name: string) => void; drag?: boolean }) {
  const [icons, setIcons] = useState<Icons>({});
  const [words, setWords] = useState("");
  const asked = useDeferredValue(words.trim().toLowerCase().replace(/\s+/g, "-"));
  useEffect(() => void allIcons().then(setIcons, () => {}), []);
  const shown = useMemo(() => (asked ? Object.keys(icons).filter((n) => n.includes(asked)).slice(0, 80) : LIKED.filter((n) => icons[n])), [icons, asked]);
  return (
    <>
      <label className="mb-2 flex h-9 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring"><Search className="size-4 shrink-0 text-muted-foreground" /><input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Find an icon" aria-label="Find an icon" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">{shown.map((n) => (
        <li key={n}><button type="button" draggable={drag} title={n} aria-label={n} onDragStart={(e) => carry(e, "extra", JSON.stringify(newExtra("icon", n)))} onClick={() => onPick(n)} className={`grid aspect-square w-full place-items-center ${TILE}`}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{icons[n].map(([Tag, a], i) => { const T = Tag as "path"; return <T key={i} {...a} />; })}</svg>
        </button></li>
      ))}</ul>
      {asked && !shown.length && <p className="text-sm text-muted-foreground">There is no icon with this name.</p>}
    </>
  );
}
const SHAPES = [["arrow", "Arrow", ArrowUpRight], ["line", "Line", Minus], ["box", "Frame", Square], ["circle", "Circle", Circle]] as const;
export function Elements({ onAdd }: { onAdd: (e: Extra) => void }) {
  return (
    <Panel title="Elements" about="Click to put one on the image, or drag it to its place.">
      <Part title="Shapes">
        <ul className="grid grid-cols-4 gap-2">{SHAPES.map(([kind, name, Icon]) => (
          <li key={kind}><button type="button" draggable onDragStart={(e) => carry(e, "extra", JSON.stringify(newExtra(kind)))} onClick={() => onAdd(newExtra(kind))} className={`grid w-full place-items-center gap-1.5 py-3 text-xs ${TILE}`}><Icon className="size-6 text-brand" />{name}</button></li>
        ))}</ul>
      </Part>
      <Part title="Icons"><IconGrid drag onPick={(n) => onAdd(newExtra("icon", n))} /></Part>
    </Panel>
  );
}

export type Where = "top" | "page" | "back";
/** Pictures of your own, and what a click does with one. */
export function Pictures({ where, onWhere, onPick }: { where: Where; onWhere: (w: Where) => void; onPick: (id: string) => void }) {
  return (
    <Panel title="Pictures">
      <p className="mb-1.5 text-xs text-muted-foreground">Where it goes</p>
      <Few label="Where the picture goes" value={where} of={[["top", "On the image"], ["back", "Behind it"], ["page", "A new image"]]} onPick={onWhere} />
      <div className="mt-4"><OwnFiles drag onPick={onPick} /></div>
    </Panel>
  );
}

const READY_PAGE = 24;

/** Whole posts to begin with. */
export function Ready({ onPick, onCreate }: { onPick: (md: string) => void; onCreate: () => void }) {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [shownCount, setShownCount] = useState(READY_PAGE);
  const all = templatesFor(search, { genre });
  const shown = all.slice(0, shownCount);
  const chip = (active: boolean) => `shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-ring ${active ? "border-foreground bg-foreground text-background" : "bg-muted/40 text-muted-foreground hover:text-foreground"}`;
  return (
    <div className="h-[60dvh] overflow-y-auto p-3 lg:h-auto lg:min-h-0 lg:flex-1">
      <button type="button" onClick={onCreate} className="mb-3 flex w-full items-center gap-3 rounded-xl bg-field p-3.5 text-left text-white outline-none hover:bg-field/90 focus-visible:ring-3 focus-visible:ring-ring"><Sparkles className="size-5 shrink-0" /><span><span className="block text-sm font-semibold">From a blog post or an idea</span><span className="block text-xs text-white/85">Paste it, and it becomes images. Or ask your AI.</span></span></button>
      <label className="mb-2 flex h-10 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShownCount(READY_PAGE); }} placeholder="Problem, genre or size" aria-label="Find a design" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Filter by genre">
        <button type="button" aria-pressed={!genre} onClick={() => { setGenre(""); setShownCount(READY_PAGE); }} className={chip(!genre)}>All</button>
        {GENRES.map((g) => <button key={g} type="button" aria-pressed={genre === g} onClick={() => { setGenre(g); setShownCount(READY_PAGE); }} className={chip(genre === g)}>{g}</button>)}
      </div>
      {!shown.length && <p className="text-sm text-muted-foreground">No designs found. Try another search.</p>}
      <ul className="grid grid-cols-2 gap-2.5">{shown.map((e) => (
        <li key={e.id} className="min-w-0"><button type="button" title={e.about} onClick={() => onPick(e.md)} className="h-full w-full overflow-hidden rounded-lg border bg-card text-left outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
          <span className="block aspect-square bg-muted"><Preview example={e.md} settings={e.settings} square /></span>
          <span className="block truncate px-2.5 pt-2 text-sm font-medium">{e.title}</span>
          {search.trim() && <span className="block px-2.5 py-1 text-xs leading-relaxed text-muted-foreground">{e.about}</span>}
          <span className="flex items-center gap-1 px-2.5 pb-2 text-xs text-muted-foreground">
            <span className="mr-auto truncate">{e.genre}</span>
            <Images className="size-3 shrink-0" />{e.count}<span className="sr-only"> images</span>
          </span>
        </button></li>
      ))}</ul>
      {shown.length < all.length && (
        <div className="mt-3 flex justify-center">
          <button type="button" onClick={() => setShownCount((n) => n + READY_PAGE)} className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">Show more ({all.length - shown.length} left)</button>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Showing {shown.length} of {all.length}. A design takes the place of what you have now. Undo brings it back.</p>
    </div>
  );
}

const SWATCHES = ["#c026d3", "#7c3aed", "#2563eb", "#0891b2", "#059669", "#ca8a04", "#ea580c", "#e11d48", "#18181b"];
/** Colours, background and letters, seen before they are chosen. For all images or only for one. */
export function Style({ settings, own, only, onOnly, onSet, onOwnPicture }: {
  /** What is seen now, with what is different in this image. */ settings: Settings; own: Partial<Settings>; only: boolean; onOnly: (v: boolean) => void;
  onSet: (name: string, value: string, typing?: boolean) => void; onOwnPicture: (name: "background" | "logo", now: string) => void;
}) {
  const look = { ...settings, background: isPicture(settings.background) ? "plain" : settings.background };
  const tile = (on: boolean) => `block w-full overflow-hidden rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-brand ring-2 ring-brand" : "hover:border-foreground/40"}`;
  const nameOf = (name: string, v: string) => SETTINGS[name].options.find((o) => o.value === v)?.name ?? v;
  const different = Object.keys(own).filter((k) => k !== "sizes");
  return (
    <Panel title="Style">
      <Few label="What changes" value={only ? "one" : "all"} of={[["all", "All images"], ["one", "Only this image"]]} onPick={(v) => onOnly(v === "one")} />
      {only && different.length > 0 && <Button variant="ghost" size="sm" className="mt-1.5" onClick={() => onSet("", "")}><X /> As all the others again</Button>}
      <div className="h-5" />
      <Part title="Light or dark"><Few label="Light or dark" value={settings.theme} of={[["light", "Light"], ["dark", "Dark"]]} onPick={(v) => onSet("theme", v)} /></Part>
      <Part title="Your colour">
        <div className="flex flex-wrap items-center gap-2">
          {SWATCHES.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={settings.accent === c} onClick={() => onSet("accent", c)} className={`size-8 rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring ${settings.accent === c ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`} style={{ background: c }} />)}
          <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border focus-within:ring-2 focus-within:ring-ring" title="Another colour" style={{ background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)" }}><input type="color" aria-label="Another colour" value={settings.accent} onChange={(e) => onSet("accent", e.target.value, true)} className="absolute inset-0 cursor-pointer opacity-0" /></label>
        </div>
      </Part>
      <Part title="Background">
        <ul className="grid grid-cols-3 gap-2">
          {CHOICES.background.map((b) => <li key={b}><button type="button" aria-pressed={settings.background === b} onClick={() => onSet("background", b)} className={tile(settings.background === b)}><Preview example={"---\nsizes: 480x320\n---\n# Aa"} settings={{ ...look, background: b }} /></button><span className="mt-1 block truncate text-xs text-muted-foreground">{nameOf("background", b)}</span></li>)}
          <li><button type="button" aria-pressed={isPicture(settings.background)} onClick={() => onOwnPicture("background", settings.background)} className={`grid aspect-[3/2] place-items-center ${tile(isPicture(settings.background))}`}><Images className="size-5 text-muted-foreground" /></button><span className="mt-1 block truncate text-xs text-muted-foreground">Your picture</span></li>
        </ul>
      </Part>
      {!only && (
        <Part title="Letters">
          <ul className="grid grid-cols-3 gap-2">{CHOICES.font.map((f) => <li key={f}><button type="button" aria-pressed={settings.font === f} onClick={() => onSet("font", f)} className={tile(settings.font === f)}><Preview example={"---\nsizes: 480x320\n---\n# Abc"} settings={{ ...look, background: "plain", font: f }} /></button><span className="mt-1 block text-xs text-muted-foreground">{nameOf("font", f)}</span></li>)}</ul>
        </Part>
      )}
      <Part title="Where the words stand"><Few label="Where the words stand" value={settings.align} of={[["left", "Left"], ["center", "Centre"]]} onPick={(v) => onSet("align", v)} /></Part>
      {!only && (
        <Part title="Who made it">
          <div className="grid gap-2 text-xs text-muted-foreground">
            <label className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">Name<Words label="Name" value={settings.brand} onChange={(v) => onSet("brand", v.replace(/\n/g, " ").trim(), true)} /></label>
            <label className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">Handle<Words label="Handle" value={settings.handle} onChange={(v) => onSet("handle", v.replace(/\n/g, " ").trim(), true)} /></label>
            <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2">Logo<span className="flex min-w-0 gap-1"><Button variant="outline" size="sm" onClick={() => onOwnPicture("logo", settings.logo)} className="min-w-0 flex-1 text-foreground"><span className="truncate">{settings.logo.split("/").pop() || "Choose a picture"}</span></Button>{settings.logo && <Button variant="ghost" size="icon-sm" aria-label="Take the logo away" onClick={() => onSet("logo", "")}><X /></Button>}</span></div>
            <label className="flex items-center gap-2 pt-1"><input type="checkbox" checked={settings.numbers} onChange={(e) => onSet("numbers", String(e.target.checked))} className="accent-brand" /> Page numbers, if there are several images</label>
          </div>
        </Part>
      )}
    </Panel>
  );
}
