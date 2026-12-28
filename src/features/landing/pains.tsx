"use client";

import { type ReactNode } from "react";
import { PAINS, STALE } from "./content";
import { OneSlide } from "./one-slide";
import { Heading, WIDE } from "./parts";

const COMMITS = [["9f2c1ab", "Add the new prices", "today"], ["41d07e8", "Shorter opening", "Tue"], ["c3b8f10", "Version for Acme", "12 May"]];

const PICTURES: Record<string, ReactNode> = {
  code: <OneSlide md={STALE.code} label="A slide with highlighted code" className="rounded-lg shadow-lg shadow-black/30" />,
  git: (
    <ul className="overflow-hidden rounded-lg bg-white font-mono text-[13px] text-zinc-900">
      {COMMITS.map(([id, what, when], i) => (
        <li key={id} className={`flex items-center gap-3 px-4 py-3.5 ${i === 2 ? "bg-blue-100" : ""}`}>
          <span className="text-slides-field">{id}</span> <span className="min-w-0 flex-1 truncate font-sans font-medium">{what}</span> <span className="font-sans text-zinc-600">{when}</span>
        </li>
      ))}
    </ul>
  ),
  design: (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <OneSlide md={STALE.light} label="A slide in a light design" className="rounded-lg" />
      <OneSlide md={STALE.loud} label="The same slide in another design" className="rounded-lg border border-zinc-800" />
      <code className="rounded-lg bg-zinc-900 px-3 py-2.5 text-[13px] text-zinc-300">mode: light</code>
      <code className="rounded-lg bg-zinc-900 px-3 py-2.5 text-[13px] text-zinc-300">style: loud</code>
    </div>
  ),
  link: (
    <div className="grid gap-3">
      <div className="flex items-center gap-3 rounded-lg bg-white/15 px-4 py-3 text-sm line-through"><span aria-hidden className="size-3 rounded-sm bg-white/50" /> final_v7_NEW.pptx, 40 MB</div>
      <div className="truncate rounded-lg bg-white px-4 py-4 font-mono text-sm text-zinc-900">md2slides.cybertechmind.com/v#AQBVj1F</div>
    </div>
  ),
};

/** What goes wrong with slides, and what happens here instead. */
export function Pains() {
  return (
    <section id="why" className={`${WIDE} scroll-mt-4 pt-20 sm:pt-28`}>
      <Heading className="max-w-4xl">Slide tools were not made for people who ship code</Heading>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {PAINS.map((p, i) => (
          <article key={p.id} className={`flex flex-col gap-8 rounded-2xl p-6 sm:p-8 ${i === 0 || i === 3 ? "bg-slides-field text-white" : "border border-zinc-800"}`}>
            <div className="grid flex-1 content-center sm:px-6 lg:px-12">{PICTURES[p.id]}</div>
            <div>
              <p className={`line-through ${i === 0 || i === 3 ? "text-white/80" : "text-zinc-400"}`}>{p.pain}</p>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-balance">{p.fix}</h3>
              <p className={`mt-2 leading-relaxed ${i === 0 || i === 3 ? "" : "text-zinc-400"}`}>{p.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
