"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/common/icon";
import { SlideView } from "@/components/slide/slide-view";
import { highlightDeck } from "@/domain/deck/highlight";
import { buildLook, deckOptions } from "@/domain/deck/look";
import { slideAtLine } from "@/domain/deck/queries";
import { EngineProvider, useEngine } from "@/engine/provider";
import { DEMOS } from "./content";
import { FOCUS, WIDE } from "./parts";

const SHOWN = 4200;

/** Text on the left, the slide it becomes on the right. Both are real: it is the engine of the app. */
export function LiveDemo() {
  const [active, setActive] = useState(0);
  const [texts, setTexts] = useState<Record<number, string>>({});
  const [line, setLine] = useState(0);
  /** They follow each other until someone chooses or writes something. */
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
  const go = (i: number) => { setActive(i); setLine(0); };
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => go((active + 1) % DEMOS.length), SHOWN);
    return () => clearTimeout(timer);
  }, [running, active]);

  const demo = DEMOS[active];
  const text = texts[active] ?? demo.md;
  return (
    <div ref={box} id="demo" className="scroll-mt-4">
      <div className={`${WIDE} flex items-center gap-2`}>
        <div role="group" aria-label="What to show" className="flex min-w-0 flex-1 gap-1 sm:gap-2">
          {DEMOS.map((d, i) => (
            <button
              key={d.name}
              type="button"
              aria-pressed={i === active}
              aria-label={d.name}
              onClick={() => { setAuto(false); go(i); }}
              className={`relative flex h-13 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-t-xl px-1 font-medium transition-colors duration-300 md:flex-none md:px-5 ${FOCUS} focus-visible:ring-inset ${i === active ? "bg-slides-field text-white max-md:flex-none max-md:px-4" : "bg-zinc-900 text-zinc-400 hover:text-zinc-50"}`}
            >
              <Icon name={d.icon} className={`text-xl ${i === active ? "max-sm:hidden" : ""}`} /> <span className={i === active ? "" : "max-md:hidden"}>{d.name}</span>
              {running && i === active && <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left bg-white" style={{ animation: `demo-filling ${SHOWN}ms linear both` }} />}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop switching" : "Switch by itself"} title={auto ? "Stop switching" : "Switch by itself"} className={`grid size-10 shrink-0 place-items-center rounded-full text-lg text-zinc-400 hover:text-zinc-50 ${FOCUS}`}>
          <Icon name={auto ? "pause" : "play"} />
        </button>
      </div>
      <div className="bg-slides-field text-white" onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className={`${WIDE} py-5 sm:py-8`}>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
            <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-zinc-950 text-zinc-200 ring-white focus-within:ring-3">
              <div className="flex h-11 shrink-0 items-center justify-between pr-2 pl-5 font-mono text-[13px] text-zinc-400">
                {demo.file}
                {text !== demo.md && (
                  <button type="button" onClick={() => setTexts({ ...texts, [active]: demo.md })} className="flex h-8 items-center gap-1.5 rounded-md px-2 font-sans hover:text-white focus-visible:ring-2 focus-visible:ring-white">
                    <Icon name="arrow-counter-clockwise" /> Start over
                  </button>
                )}
              </div>
              <Editor key={active} label={`${demo.file}, edit it to change the slide`} text={text} onLine={setLine} onChange={(v) => { setAuto(false); setTexts({ ...texts, [active]: v }); }} />
            </div>
            <div role="region" aria-label="The slide" className="grid min-w-0 content-center lg:min-h-[26rem]">
              <EngineProvider fallback={<div className="aspect-video rounded-xl bg-white/10" />}><Preview text={text} line={line} seed={active} /></EngineProvider>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
            <p>Go on, change the text. The slide follows as you type.</p>
            <Link href="/app" className="flex min-h-11 items-center gap-1.5 rounded-md font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-white">Make a whole deck <Icon name="arrow-right" /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Preview({ text, line, seed }: { text: string; line: number; seed: number }) {
  const engine = useEngine();
  const { deck, look } = useMemo(() => {
    const deck = engine.parse(text || "# ");
    return { deck, look: { ...buildLook(deckOptions(deck.meta)), radius: "12px" } };
  }, [engine, text]);
  const index = Math.max(0, slideAtLine(deck, line));
  const slide = deck.slides[index];
  return (
    <div>
      <div key={seed} className="overflow-hidden rounded-xl motion-safe:animate-[demo-slide-in_.5s_cubic-bezier(.22,1,.36,1)_both]">
        {slide ? <SlideView slide={slide} index={index} total={deck.slides.length} look={look} /> : <div className="aspect-video bg-white/10" />}
      </div>
      {deck.slides.length > 1 && <p className="mt-3 text-center text-sm tabular-nums">Slide {index + 1} of {deck.slides.length}</p>}
    </div>
  );
}

/** A textarea with see-through text over the same text in colour. Both share one grid cell, so they scroll together. */
function Editor({ label, text, onChange, onLine }: { label: string; text: string; onChange: (v: string) => void; onLine: (n: number) => void }) {
  const same = "col-start-1 row-start-1 m-0 px-5 pb-6 font-mono text-base leading-6 whitespace-pre sm:text-sm sm:leading-6";
  const lines = text.split("\n");
  const end = lines[0] === "---" ? lines.indexOf("---", 1) + 1 : 0;
  const lineOf = (el: HTMLTextAreaElement) => onLine(el.value.slice(0, el.selectionStart).split("\n").length - 1);
  return (
    <div className="grid h-72 flex-1 overflow-auto lg:h-auto lg:max-h-[30rem]">
      <pre aria-hidden className={same}>
        {highlightDeck(lines, end).map((parts, i) => (
          <span key={i} className="block min-h-6 motion-safe:animate-[demo-line-in_.4s_cubic-bezier(.22,1,.36,1)_both]" style={{ animationDelay: `${Math.min(i, 24) * 30}ms` } as CSSProperties}>
            {parts.map((s, j) => <span key={j} style={{ color: s.c }}>{s.t}</span>)}
          </span>
        ))}
      </pre>
      <textarea
        aria-label={label}
        value={text}
        maxLength={4000}
        onChange={(e) => { onChange(e.target.value); lineOf(e.target); }}
        onSelect={(e) => lineOf(e.currentTarget)}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className={`${same} resize-none overflow-hidden bg-transparent text-transparent caret-white outline-none selection:bg-white/25`}
      />
    </div>
  );
}
