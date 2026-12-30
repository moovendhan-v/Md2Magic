"use client";

import { useMemo } from "react";
import { SlideView } from "@/components/slide/slide-view";
import { buildLook, deckOptions } from "@/domain/deck/look";
import { EngineProvider, useEngine } from "@/engine/provider";

function Rendered({ md }: { md: string }) {
  const engine = useEngine();
  const { deck, look } = useMemo(() => {
    const deck = engine.parse(md);
    return { deck, look: buildLook(deckOptions(deck.meta)) };
  }, [engine, md]);
  return deck.slides[0] && <SlideView slide={deck.slides[0]} index={0} total={1} look={look} />;
}

/** One slide, drawn by the md2slides engine: there is no picture that could become old. */
export function OneSlide({ md, label, className = "" }: { md: string; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`overflow-hidden ${className}`}>
      <EngineProvider fallback={<div className="aspect-video bg-zinc-900" />}><Rendered md={md} /></EngineProvider>
    </div>
  );
}
