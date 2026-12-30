"use client";

import { ArrowRight, Download, Redo2, RotateCcw, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Canvas } from "@/components/diagram/canvas";
import type { CanvasTool } from "@/components/shell/canvas-bar";
import { setDirection, setStyle, tidy } from "@/domain/editor/node-edit";
import { isMoved } from "@/domain/layout/moved";
import { paletteOf } from "@/domain/looks/palette";
import { PALETTES } from "@/domain/render/palette";
import { Highlighted } from "@/features/editor/highlighted";
import { useCanvasEdit } from "@/features/editor/use-canvas-edit";
import { download, toPng, toSvg } from "@/features/export/export";
import { useDiagram } from "@/hooks/use-diagram";
import { DEMOS } from "./content";
import { useStart } from "./use-start";

const palette = PALETTES.dark;
const SMALL = "flex h-8 items-center gap-1.5 rounded-md px-2 font-sans hover:text-white focus-visible:ring-2 focus-visible:ring-white outline-none disabled:opacity-30 disabled:hover:text-zinc-400";

/** The text and the canvas of the app, for one of the samples. Both can be changed. */
export default function Board({ demo, onTouch }: { demo: (typeof DEMOS)[number]; onTouch(): void }) {
  const [{ source, past, future }, setSteps] = useState({ source: demo.source, past: [] as string[], future: [] as string[] });
  const [tool, setTool] = useState<CanvasTool>("select");
  const content = useRef<SVGGElement>(null);
  const now = useRef(source);
  useEffect(() => void (now.current = source), [source]);
  const { diagram, scene, error } = useDiagram(source);
  const start = useStart();
  const change = (next: string, joined = false) => {
    onTouch();
    setSteps((s) => (next === s.source ? s : { source: next, past: joined ? s.past : [...s.past, s.source].slice(-100), future: [] }));
  };
  const undo = () => setSteps((s) => (s.past.length ? { source: s.past.at(-1)!, past: s.past.slice(0, -1), future: [...s.future, s.source] } : s));
  const redo = () => setSteps((s) => (s.future.length ? { source: s.future.at(-1)!, past: [...s.past, s.source], future: s.future.slice(0, -1) } : s));
  const { selection, choose, actions, naming, setNaming } = useCanvasEdit({ id: "", source, asSeen: source, diagram, scene, off: false, latest: () => now.current, change });
  const save = async () => {
    if (scene && content.current) download(`${demo.file}.png`, await toPng(toSvg(content.current, scene, paletteOf(scene.style, palette).background), scene));
  };
  const text = "col-start-1 row-start-1 m-0 px-5 pb-6 font-mono text-base leading-6 whitespace-pre sm:text-[13px] sm:leading-6";
  return (
    <>
      <div className="grid gap-5 lg:h-[34rem] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
        <div className="dark flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl bg-zinc-950 text-zinc-200 ring-white focus-within:ring-3 max-lg:order-last">
          <div className="flex h-11 shrink-0 items-center justify-between pr-2 pl-5 font-mono text-[13px] text-zinc-400">
            {demo.file}.md
            <span className="flex">
              <button type="button" aria-label="Undo" title="Undo" disabled={!past.length} onClick={undo} className={SMALL}><Undo2 className="size-4" /></button>
              <button type="button" aria-label="Redo" title="Redo" disabled={!future.length} onClick={redo} className={SMALL}><Redo2 className="size-4" /></button>
              {source !== demo.source && <button type="button" onClick={() => change(demo.source)} className={SMALL}><RotateCcw className="size-3.5" /> Start over</button>}
            </span>
          </div>
          <div className="grid h-72 min-h-0 overflow-auto lg:h-auto lg:flex-1">
            <pre aria-hidden className={text}><Highlighted source={source} /></pre>
            <textarea aria-label={`${demo.file}, edit it to change the diagram`} value={source} maxLength={6000} onChange={(e) => change(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" className={`${text} resize-none overflow-hidden bg-transparent text-transparent caret-white outline-none selection:bg-white/25`} />
          </div>
        </div>
        <div role="region" aria-label="The diagram" onPointerDownCapture={onTouch} className="dark relative min-w-0 overflow-hidden rounded-xl bg-[#0b0d12] text-foreground max-lg:h-[24rem]">
          {scene ? (
            <Canvas inPage scene={scene} kind={diagram.kind} palette={palette} contentRef={content} direction={diagram.direction} onDirection={diagram.kind === "sequence" ? undefined : (d) => change(setDirection(source, d))}
              style={diagram.style} onStyle={(s) => change(setStyle(source, s))}
              selection={selection} onSelect={choose} naming={naming} onNaming={setNaming} actions={actions} history={{}} onTidy={isMoved(diagram) ? () => change(tidy(source)) : undefined} tool={tool} onTool={setTool} />
          ) : <p role="status" className="grid h-full place-items-center p-6 text-zinc-400">{error ?? "Drawing"}</p>}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p>Change the text, or drag a box. Each follows the other.</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => start(demo.file, source)} className="flex h-11 items-center gap-1.5 rounded-lg px-3 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-white">Open in the app <ArrowRight className="size-4" /></button>
          <button type="button" onClick={save} className="flex h-11 items-center gap-2 rounded-lg bg-zinc-950 px-5 font-medium outline-none hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-white"><Download className="size-4" /> Save as PNG</button>
        </div>
      </div>
    </>
  );
}
