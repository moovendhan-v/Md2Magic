"use client";

import { Check, Copy, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { AI, AI_PROMPT, AI_RESULT } from "./content";
import { useNear } from "./near";
import { FOCUS } from "./parts";

const Still = dynamic(() => import("./still"), { ssr: false });
const Icons = dynamic(() => import("./icons"), { ssr: false });

/** A drawing that waits until it is near. */
export function Drawn({ source, dark, className = "" }: { source: string; dark?: boolean; className?: string }) {
  const [box, near] = useNear<HTMLDivElement>();
  return <div ref={box} className={className}>{near && <Still source={source} dark={dark} />}</div>;
}
export function IconWall({ className = "" }: { className?: string }) {
  const [box, near] = useNear<HTMLDivElement>();
  return <div ref={box} className={className}>{near && <Icons />}</div>;
}

export function YourAi() {
  const [way, setWay] = useState(AI[0]);
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(way.code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-5 rounded-2xl bg-arch-field p-5 text-white sm:p-8">
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-3 font-medium text-zinc-950">{AI_PROMPT}</p>
        <div className="flex flex-1 flex-col rounded-2xl rounded-bl-md bg-zinc-950 p-4 sm:p-5">
          <Drawn source={AI_RESULT} dark className="h-40 flex-1 sm:h-48" />
          <div aria-hidden className="mt-4 flex flex-wrap items-center gap-2 text-sm"><span className="mr-auto">1 service and 2 arrows are new</span><span className="rounded-md border border-zinc-700 px-3 py-1.5">Reject</span><span className="rounded-md bg-white px-3 py-1.5 font-medium text-zinc-950">Accept</span></div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col rounded-2xl border border-zinc-800 p-5 sm:p-8">
        <div role="group" aria-label="How to connect" className="flex gap-1 rounded-xl border border-zinc-800 p-1">
          {AI.map((w) => <button key={w.id} type="button" aria-pressed={w === way} onClick={() => { setWay(w); setCopied(false); }} className={`min-h-10 flex-1 rounded-lg px-3 text-sm font-medium ${FOCUS} ${w === way ? "bg-zinc-50 text-zinc-950" : "text-zinc-400 hover:text-zinc-50"}`}>{w.name}</button>)}
        </div>
        <p className="mt-5 leading-relaxed text-zinc-400">{way.about}</p>
        <pre className="mt-4 min-h-28 flex-1 rounded-lg bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap text-zinc-200">{way.code}</pre>
        <button type="button" onClick={copy} className={`mt-4 flex h-11 items-center gap-2 self-start rounded-lg bg-zinc-50 px-5 font-medium text-zinc-950 hover:bg-zinc-200 ${FOCUS}`}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

/** Opens smoothly in every browser, which <details> does not. */
export function Question({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`flex w-full items-center justify-between gap-4 rounded py-5 text-left text-lg font-medium ${FOCUS}`}>
          {title} <Plus className={`size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-45" : "text-zinc-400"}`} />
        </button>
      </h3>
      <div id={id} inert={!open} className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden"><p className="max-w-2xl pb-6 leading-relaxed text-zinc-400">{text}</p></div>
      </div>
    </div>
  );
}
