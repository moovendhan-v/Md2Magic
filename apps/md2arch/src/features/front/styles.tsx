"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LOOKS } from "@/domain/looks/looks";
import { paletteOf } from "@/domain/looks/palette";
import { PALETTES } from "@/domain/render/palette";
import { DEMOS } from "./content";
import { useNear } from "./near";
import { FOCUS, MAIN_BUTTON } from "./parts";
import { useStart } from "./use-start";

const Still = dynamic(() => import("./still"), { ssr: false });
const SOURCE = DEMOS[0].source.replace("direction right\n", "");
const wearing = (style: string) => SOURCE.replace("\n", `\nstyle: ${style}\n`);

/** The same diagram in each of the named styles. */
export function Styles() {
  const [style, setStyle] = useState("dark-glow");
  const [box, near] = useNear<HTMLDivElement>();
  const start = useStart();
  return (
    <div ref={box} className="grid overflow-hidden rounded-2xl border border-zinc-800 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <div role="group" aria-label="Style" className="flex gap-1 overflow-x-auto p-2 max-lg:border-b lg:flex-col lg:border-r lg:p-3 border-zinc-800">
        {Object.entries(LOOKS).map(([id, look]) => (
          <button key={id} type="button" aria-pressed={id === style} onClick={() => setStyle(id)} className={`min-h-11 shrink-0 rounded-lg px-4 py-2 text-left ${FOCUS} ${id === style ? "bg-zinc-50 text-zinc-950" : "text-zinc-50 hover:bg-zinc-900"}`}>
            <span className="block font-medium">{look.name}</span>
            <span className={`block text-sm max-lg:hidden ${id === style ? "text-zinc-600" : "text-zinc-400"}`}>{look.about}</span>
          </button>
        ))}
      </div>
      <div className="flex min-w-0 flex-col">
        <div role="img" aria-label={`An order system in the style ${LOOKS[style].name}`} className="h-80 min-h-0 flex-1 p-4 sm:h-[30rem] sm:p-8" style={{ background: paletteOf(style, PALETTES.light).background }}>
          {near && <Still key={style} source={wearing(style)} />}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 p-4 sm:px-6">
          <code className="font-mono text-sm text-zinc-300">style: {style}</code>
          <button type="button" onClick={() => start(`Orders, ${LOOKS[style].name}`, wearing(style))} className={MAIN_BUTTON}>Open it in the app</button>
        </div>
      </div>
    </div>
  );
}
