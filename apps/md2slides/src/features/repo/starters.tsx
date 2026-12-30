"use client";

import type { TemplateRecord } from "@/engine/types";
import { Icon } from "@/components/common/icon";
import { SlideView } from "@/components/slide/slide-view";
import { useTemplateDeck } from "@/features/templates/use-template-look";
import { useFileActions } from "@/hooks/use-file-actions";
import { useTemplatePages } from "@/hooks/use-queries";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";

const CARD = "h-44 overflow-hidden rounded-[14px] text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const SHOWN = 3;

function Starter({ template: t }: { template: TemplateRecord }) {
  const { createFromTemplate } = useFileActions();
  const got = useTemplateDeck(t);
  const slides = got?.deck.slides;
  return (
    <button type="button" onClick={() => void createFromTemplate(t)} title={`Start a deck from “${t.name}”`} className={cn(CARD, "group relative flex flex-col border border-border bg-card px-4 pt-4 transition-colors hover:border-zinc-500")}>
      <span className="block w-full truncate text-[15px] leading-snug font-semibold">{t.name}</span>
      <span className="block text-[13px] text-muted-foreground">{slides ? `${slides.length} slides` : "…"}</span>
      <span aria-hidden className="absolute top-[76px] left-4 block w-[calc(100%-32px)] overflow-hidden rounded-t-md ring-1 ring-border transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none">
        {got && slides?.[0] && <span className="pointer-events-none block" inert><SlideView slide={slides[0]} index={0} total={1} look={got.look} /></span>}
      </span>
    </button>
  );
}

/** Begin a deck: an empty one, or one that is ready to fill in. */
export function Starters() {
  const { newDeck } = useFileActions();
  const setView = useUi((s) => s.setView);
  // As many as fit into the row; on phones there are only the two ways to begin.
  const shown = useUi((s) => (s.width < 768 ? 0 : s.width < 1024 ? 2 : SHOWN));
  const { items } = useTemplatePages({ source: "builtin", category: "All", q: "" }, SHOWN, [0]);
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      <button type="button" onClick={newDeck} aria-label="New deck" className={cn(CARD, "flex flex-col justify-between bg-slides-field p-4 text-white transition hover:brightness-110")}>
        <Icon name="plus" className="text-[26px]" />
        <span className="display text-[25px]">New<br />deck</span>
      </button>
      {Array.from({ length: shown }, (_, i) => {
        const t = items.get(i);
        return t ? <Starter key={t.id} template={t} /> : <div key={i} aria-hidden className={cn(CARD, "bg-muted/60")} />;
      })}
      <button type="button" onClick={() => setView("templates")} className={cn(CARD, "flex flex-col justify-between border border-border bg-card p-4 transition-colors hover:border-zinc-500 md:max-lg:hidden")}>
        <Icon name="squares-four" className="text-[26px] text-blue-400" />
        <span><span className="block text-[15px] font-semibold">Use a template</span><span className="block text-[13px] text-muted-foreground">All decks and slides</span></span>
      </button>
    </div>
  );
}
