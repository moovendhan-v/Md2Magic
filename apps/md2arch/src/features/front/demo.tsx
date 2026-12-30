"use client";

import { Database, ListOrdered, Network, Pause, Play, Workflow } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { DEMOS } from "./content";
import { FOCUS, WIDE } from "./parts";

const Board = dynamic(() => import("./board"), { ssr: false, loading: () => <div className="h-[34rem] rounded-xl bg-white/10 lg:mb-16" /> });
const SHOWN = 5200;
const ICONS = { architecture: Network, flowchart: Workflow, erd: Database, sequence: ListOrdered };

export function Demo() {
  const [active, setActive] = useState(0);
  /** They follow each other until someone chooses or changes something. */
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = new IntersectionObserver((e) => {
      if (calm) setAuto(false);
      setSeen(e.at(-1)!.isIntersecting);
    }, { rootMargin: "-20% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const running = auto && seen && !held;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((active + 1) % DEMOS.length), SHOWN);
    return () => clearTimeout(timer);
  }, [running, active]);
  return (
    <div ref={box} id="demo" className="scroll-mt-4">
      <div className={`${WIDE} flex items-center gap-2`}>
        <div role="group" aria-label="What to show" className="flex min-w-0 flex-1 gap-1 sm:gap-2">
          {DEMOS.map((d, i) => {
            const Icon = ICONS[d.kind];
            return (
              <button key={d.name} type="button" aria-pressed={i === active} aria-label={d.name} onClick={() => { setAuto(false); setActive(i); }}
                className={`relative flex h-13 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-t-xl px-1 font-medium transition-colors duration-300 md:flex-none md:px-5 ${FOCUS} focus-visible:ring-inset ${i === active ? "bg-arch-field text-white max-md:flex-none max-md:px-4" : "bg-zinc-900 text-zinc-400 hover:text-zinc-50"}`}>
                <Icon className={`size-5 shrink-0 ${i === active ? "max-sm:hidden" : ""}`} strokeWidth={1.75} /> <span className={`whitespace-nowrap ${i === active ? "" : "max-md:hidden"}`}>{d.name}</span>
                {running && i === active && <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left bg-white" style={{ animation: `front-filling ${SHOWN}ms linear both` }} />}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop switching" : "Switch by itself"} title={auto ? "Stop switching" : "Switch by itself"} className={`grid size-10 shrink-0 place-items-center rounded-full text-zinc-400 hover:text-zinc-50 ${FOCUS}`}>
          {auto ? <Pause className="size-[18px]" /> : <Play className="size-[18px]" />}
        </button>
      </div>
      <div className="bg-arch-field text-white" onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className={`${WIDE} py-5 sm:py-8`}><Board key={active} demo={DEMOS[active]} onTouch={() => setAuto(false)} /></div>
      </div>
    </div>
  );
}
