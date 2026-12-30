"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { TEMPLATES } from "@/data/templates";
import { useNear } from "./near";
import { Intro, WIDE } from "./parts";
import { useStart } from "./use-start";

const Still = dynamic(() => import("./still"), { ssr: false });
const GROUPS = ["AWS", "Azure", "Google Cloud", "Kubernetes", "Workflows"] as const;

/** Samples to start from, drawn when they come near. */
export function Shelves() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("AWS");
  const [box, near] = useNear<HTMLDivElement>();
  const start = useStart();
  const shown = TEMPLATES.filter((t) => t.group === group && !t.document).slice(0, 6);
  return (
    <section id="samples" className="mt-20 scroll-mt-4 bg-arch-field text-white sm:mt-28">
      <div ref={box} className={`${WIDE} py-14 sm:py-20`}>
        <Intro title={`Start from one of ${TEMPLATES.length} samples`} text="Pick the one closest to yours and change it. It opens in the app, and you need no account." soft="" />
        <div role="group" aria-label="Samples for" className="mb-5 flex flex-wrap gap-1">
          {GROUPS.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className={`h-11 rounded-lg px-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-white ${g === group ? "bg-white text-zinc-950" : "hover:bg-white/10"}`}>{g}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:min-h-[35rem] lg:grid-cols-3">
          {shown.map((t) => (
            <button key={t.id} type="button" onClick={() => start(t.name, t.source)} className="group flex h-[17rem] min-w-0 flex-col overflow-hidden rounded-xl bg-white text-left text-zinc-950 outline-none focus-visible:ring-3 focus-visible:ring-zinc-950">
              <span className="min-h-0 flex-1 p-4 transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transform-none">{near && <Still source={t.source} />}</span>
              <span className="border-t border-zinc-200 px-4 py-3"><span className="block font-semibold">{t.name}</span><span className="block truncate text-sm text-zinc-600">{t.about}</span></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
