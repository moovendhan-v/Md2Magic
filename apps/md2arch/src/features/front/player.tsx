"use client";

import { useEffect, useRef, useState } from "react";
import { MODES, PLAY } from "./content";
import { useNear } from "./near";
import { FOCUS } from "./parts";

/** The presenter of the app, in a frame of its own so that its keys stay in there. */
export function Player() {
  const [mode, setMode] = useState<(typeof MODES)[number]>(MODES[0]);
  const [box, near] = useNear<HTMLDivElement>();
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const hear = (e: MessageEvent) => e.source === frame.current?.contentWindow && e.data?.type === "md2magic:ready" && setReady(true);
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "md2magic:show", md: PLAY, mode: mode.id, dark: true, bare: true }, location.origin);
  }, [ready, mode]);
  return (
    <div ref={box}>
      <div role="group" aria-label="What to see" className="mb-3 grid gap-3 md:grid-cols-3">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={m === mode} onClick={() => setMode(m)} className={`flex flex-col rounded-xl p-5 text-left transition-colors ${FOCUS} ${m === mode ? "bg-arch-field text-white" : "border border-zinc-800 hover:bg-zinc-900"}`}>
            <span className="text-lg font-semibold">{m.name}</span>
            <span className={`mt-1 block leading-relaxed ${m === mode ? "" : "text-zinc-400"}`}>{m.text}</span>
          </button>
        ))}
      </div>
      <div className="h-[34rem] overflow-hidden rounded-2xl border border-zinc-800 bg-[#0b0d12] sm:h-[38rem]">
        {near && <iframe ref={frame} src="/embed" title={`A diagram: ${mode.name}`} allow="autoplay; fullscreen" className="size-full" />}
      </div>
    </div>
  );
}
