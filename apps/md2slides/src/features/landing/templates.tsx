"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SlideView } from "@/components/slide/slide-view";
import { Icon } from "@/components/common/icon";
import { COMMUNITY_TEMPLATES } from "@/data";
import { loadCommunity } from "@/data/community";
import { EngineProvider } from "@/engine/provider";
import type { TemplateRecord } from "@/engine/types";
import { useTemplateDeck } from "@/features/templates/use-template-look";
import { BRAND } from "@/lib/brand";
import { SHELVES } from "./content";
import { FIELD_BUTTON, Heading, WIDE } from "./parts";
import { useNear } from "./use-near";

function Cover({ template }: { template: TemplateRecord }) {
  const parsed = useTemplateDeck(template);
  return parsed?.deck.slides[0] && <SlideView slide={parsed.deck.slides[0]} index={0} total={1} look={parsed.look} />;
}

/** Real first slides of the library, on shelves by topic. The decks are only fetched when this part comes near. */
export function Templates() {
  const [ref, near] = useNear<HTMLElement>();
  const [shelf, setShelf] = useState(0);
  const [decks, setDecks] = useState<Map<string, TemplateRecord>>();
  useEffect(() => {
    if (!near) return;
    let here = true;
    loadCommunity().then((all) => here && setDecks(new Map(all.map((t) => [t.id, t]))), () => {});
    return () => { here = false; };
  }, [near]);
  return (
    <section ref={ref} id="templates" className="mt-20 scroll-mt-0 bg-slides-field py-16 text-white sm:mt-28 sm:py-24">
      <div className={WIDE}>
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
          <Heading>Start from one of {COMMUNITY_TEMPLATES.length} templates</Heading>
          <p className="text-lg leading-relaxed">Made for what developers really present: incidents, API reviews, lessons and launches. Take one and change the text.</p>
        </div>
        <div role="group" aria-label="Topic" className="-mx-4 mt-10 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {SHELVES.map((s, i) => (
            <button key={s.name} type="button" aria-pressed={i === shelf} onClick={() => setShelf(i)} className={`h-11 shrink-0 rounded-lg px-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-white focus-visible:ring-inset ${i === shelf ? "bg-white text-zinc-950" : "hover:bg-white/15"}`}>{s.name}</button>
          ))}
        </div>
        <ul className="mt-5 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {SHELVES[shelf].ids.map((id) => {
            const info = COMMUNITY_TEMPLATES.find((t) => t.id === `community-${id}`);
            const deck = decks?.get(`community-${id}`);
            return info && (
              <li key={id}>
                <div aria-hidden className="aspect-video overflow-hidden rounded-lg bg-white/10">
                  {deck && <EngineProvider fallback={null}><div className="motion-safe:animate-[m2s-fade_.4s_both]"><Cover template={deck} /></div></EngineProvider>}
                </div>
                <p className="mt-2 flex justify-between gap-4"><span className="font-medium">{info.name}</span> <span>{info.slides} {info.slides === 1 ? "slide" : "slides"}</span></p>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/app" className={`${FIELD_BUTTON} focus-visible:ring-white`}>See all in the app <Icon name="arrow-right" /></Link>
          <a href={`${BRAND.repo}/blob/main/CONTRIBUTING.md`} className="flex min-h-11 items-center rounded font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-white">Add your own</a>
        </div>
      </div>
    </section>
  );
}
