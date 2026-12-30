"use client";

import { useMemo, useRef, useState } from "react";
import type { Deck, TemplateRecord } from "@/engine/types";
import { Providers } from "@/app-shell/providers";
import { Seg } from "@/components/common/controls";
import { Icon } from "@/components/common/icon";
import { SlideView } from "@/components/slide/slide-view";
import { Button } from "@/components/ui/button";
import { buildLook, deckOptions, thumbLook } from "@/domain/deck/look";
import { slideLabel } from "@/domain/deck/queries";
import { loneSlide } from "@/domain/source/lone-slide";
import { useEngine } from "@/engine/provider";
import { tell } from "@/features/present/voice/host";
import { CategoryPicker } from "@/features/templates/category-picker";
import { ListPlace } from "@/features/templates/list-place";
import { Near, TemplateSkeleton } from "@/features/templates/template-card";
import { useTemplateCategories, useTemplatePages } from "@/hooks/use-queries";
import { useScrollPages } from "@/hooks/use-scroll-pages";

/** The colours of the page around it, in which the slides are shown and will be used. */
export interface Colours { mode: "light" | "dark"; accent: string }
interface Opened { name: string; md: string; look: Record<string, string>; by?: string }
type Source = "single" | "builtin" | "community";

const PER = 12;
/** A template says `palette`, a deck says `theme`. */
const metaOf = (look: TemplateRecord["look"]) => Object.fromEntries(Object.entries(look ?? {}).map(([k, v]) => [k === "palette" ? "theme" : k, String(v)]));
const openedOf = (t: TemplateRecord): Opened => ({ name: t.name, md: t.md, look: metaOf(t.look), by: t.author });

/**
 * All slides that people can start from, to choose one for the page around this frame. It hears
 * `{ type: "md2magic:picked", slides: [{ md, name }] }`, with one slide or a whole deck.
 */
export function Library({ colours }: { colours: Colours }) {
  return <Providers><Shelf colours={colours} /></Providers>;
}

const grid = "grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 min-[760px]:grid-cols-3";

function Shelf({ colours }: { colours: Colours }) {
  const [source, setSource] = useState<Source>("single");
  const [category, setCategory] = useState("All");
  const [q, setQ] = useState("");
  const [opened, setOpened] = useState<Opened | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [total, setTotal] = useState(0);
  const { page, goTo } = useScrollPages(scroller, { list: `${source} ${category} ${q}`, total, per: PER });
  const found = useTemplatePages({ source, category, q }, PER, [page - 1, page, page + 1, page + 2].filter((p) => p >= 0 && p * PER < total));
  if (found.total != null && found.total !== total) setTotal(found.total);
  const cats = useTemplateCategories(source).data ?? [];
  const own = async (file?: File) => {
    if (file) setOpened({ name: file.name.replace(/\.\w+$/, ""), md: (await file.text()).replace(/\r\n?/g, "\n"), look: {} });
  };
  return (
    <div className="h-dvh bg-background text-foreground">
      {/* The list keeps its place while a deck is open. */}
      <div ref={scroller} data-scroller="" className={`h-full overflow-y-auto px-3 pb-4 ${opened ? "hidden" : ""}`}>
        <div data-list-top="" />
        <div data-list-bar="" className="sticky top-0 z-20 -mx-3 flex flex-wrap items-center gap-2 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur-md">
          <label className="flex h-9 min-w-40 flex-1 items-center gap-2 rounded-lg border border-border px-3 focus-within:border-ring">
            <Icon name="magnifying-glass" className="text-muted-foreground" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What should the slide show?" aria-label="Find a slide" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
          </label>
          <CategoryPicker categories={cats} value={category} onChange={setCategory} />
          <Seg value={source} onChange={(v) => { setSource(v); setCategory("All"); }} options={[{ id: "single", label: "Slides" }, { id: "builtin", label: "Decks" }, { id: "community", label: "Community" }]} />
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 text-[13px] focus-within:border-ring hover:bg-accent" title="Slides from a Markdown file on your computer. It stays in your browser.">
            <Icon name="folder-open" /> Your deck
            <input type="file" accept=".md,.markdown,.txt" className="sr-only" onChange={(e) => { void own(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        <ul className={`${grid} pt-3`}>
          {Array.from({ length: total }, (_, i) => {
            const t = found.items.get(i);
            return <li key={i} data-page-start={i % PER ? undefined : i / PER} className="min-w-0"><Near fallback={<TemplateSkeleton />}>{t ? <Card of={openedOf(t)} colours={colours} onOpen={setOpened} /> : <TemplateSkeleton />}</Near></li>;
          })}
        </ul>
        {total > PER && <div className="pointer-events-none sticky bottom-3 z-10 mt-4 flex justify-center *:pointer-events-auto"><ListPlace page={page} per={PER} total={total} onPage={goTo} /></div>}
        {found.total === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No slides match. Try to say it in other words.</p>}
      </div>
      {opened && <Slides key={opened.name} of={opened} colours={colours} onBack={() => setOpened(null)} />}
    </div>
  );
}

function useOpened(of: Opened, { mode, accent }: Colours) {
  const engine = useEngine();
  return useMemo(() => {
    const deck = engine.parse(of.md);
    return { deck, look: thumbLook(buildLook(deckOptions({ ...of.look, ...deck.meta, mode, accent }))) };
  }, [engine, of.md, of.look, mode, accent]);
}
const pick = (of: Opened, deck: Deck, which: number[]) => tell("picked", { slides: which.map((i) => ({ md: loneSlide(of.md, deck, i, of.look), name: which.length === 1 && deck.slides.length === 1 ? of.name : slideLabel(deck.slides[i], i) })) });
const tile = "block w-full cursor-pointer overflow-hidden rounded-lg border border-border bg-card text-left outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring";

function Card({ of, colours, onOpen }: { of: Opened; colours: Colours; onOpen(o: Opened): void }) {
  const { deck, look } = useOpened(of, colours);
  const n = deck.slides.length;
  if (!n) return null;
  return (
    <button type="button" className={tile} title={n === 1 ? "Add this slide" : "Choose from its slides"} onClick={() => (n === 1 ? pick(of, deck, [0]) : onOpen(of))}>
      <span inert className="block"><SlideView slide={deck.slides[0]} index={0} total={1} look={look} /></span>
      <span className="block truncate px-2.5 pt-2 text-[13px] font-medium">{of.name}</span>
      <span className="block truncate px-2.5 pb-2 text-xs text-muted-foreground">{n > 1 ? `${n} slides · ` : ""}{of.by}</span>
    </button>
  );
}

function Slides({ of, colours, onBack }: { of: Opened; colours: Colours; onBack(): void }) {
  const { deck, look } = useOpened(of, colours);
  const n = deck.slides.length;
  return (
    <div data-scroller="" className="h-full overflow-y-auto px-3 pb-4">
      <div className="sticky top-0 z-20 -mx-3 flex items-center gap-2 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur-md">
        <Button variant="ghost" size="sm" autoFocus onClick={onBack}><Icon name="arrow-left" /> All slides</Button>
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{of.name}</span>
        {n > 1 && <Button variant="outline" size="sm" onClick={() => pick(of, deck, deck.slides.map((_, i) => i))}><Icon name="plus" /> All {n}</Button>}
      </div>
      <ul className={`${grid} pt-3`}>
        {deck.slides.map((s, i) => (
          <li key={i} className="min-w-0"><Near fallback={<TemplateSkeleton />}>
            <button type="button" className={tile} title="Add this slide" onClick={() => pick(of, deck, [i])}>
              <span inert className="block"><SlideView slide={s} index={i} total={n} look={look} /></span>
              <span className="block truncate px-2.5 py-2 text-[13px] font-medium">{slideLabel(s, i)}</span>
            </button>
          </Near></li>
        ))}
      </ul>
      {!n && <p className="py-12 text-center text-sm text-muted-foreground">There are no slides in this file.</p>}
    </div>
  );
}
