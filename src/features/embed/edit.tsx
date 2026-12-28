"use client";

import { X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Canvas } from "@/components/diagram/canvas";
import { ServicePalette } from "@/components/diagram/service-picker";
import { CanvasBar, type CanvasTool } from "@/components/shell/canvas-bar";
import { Button } from "@/components/ui/button";
import { handy, type Library } from "@/data/services";
import { setDirection, setStyle, tidy } from "@/domain/editor/node-edit";
import { isMoved } from "@/domain/layout/moved";
import { paletteOf } from "@/domain/looks/palette";
import type { Palette } from "@/domain/render/palette";
import { useCanvasEdit } from "@/features/editor/use-canvas-edit";
import { toSvg } from "@/features/export/export";
import { useDiagram } from "@/hooks/use-diagram";
import { useMedia } from "@/hooks/use-media";
import { tell } from "./host";

interface Steps {
  source: string;
  past: string[];
  future: string[];
}

/** The canvas of the app, for one diagram that belongs to the page around it. */
export function Edit({ source: first, palette }: { source: string; palette: Palette }) {
  const [{ source, past, future }, setSteps] = useState<Steps>({ source: first, past: [], future: [] });
  const [tool, setTool] = useState<CanvasTool>("select");
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<Library>("all");
  const adder = useRef<() => void>(null);
  const content = useRef<SVGGElement>(null);
  const now = useRef(source);
  const small = useMedia("(max-width: 767px)");
  const { diagram, scene } = useDiagram(source);
  useEffect(() => void (now.current = source), [source]);
  // After a pause, so that what moves has arrived. The picture is what a slide shows.
  useEffect(() => {
    if (!scene) return;
    const timer = setTimeout(() => tell("edited", { source, svg: content.current ? toSvg(content.current, scene, paletteOf(scene.style, palette).background) : "" }), 450);
    return () => clearTimeout(timer);
  }, [source, scene, palette]);

  const change = (next: string, joined = false) => setSteps((s) => (next === s.source ? s : { source: next, past: joined ? s.past : [...s.past, s.source].slice(-100), future: [] }));
  const undo = () => setSteps((s) => (s.past.length ? { source: s.past.at(-1)!, past: s.past.slice(0, -1), future: [...s.future, s.source] } : s));
  const redo = () => setSteps((s) => (s.future.length ? { source: s.future.at(-1)!, past: [...s.past, s.source], future: s.future.slice(0, -1) } : s));
  const { selection, choose, actions, pick, naming, setNaming } = useCanvasEdit({ id: "", source, asSeen: source, diagram, scene, off: false, latest: () => now.current, change });

  const keys = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) {
      choose(null);
      setTool("select");
      setOpen(false);
    } else if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && !(e.target as HTMLElement).closest("input")) {
      e.preventDefault();
      if (e.shiftKey || e.key.toLowerCase() === "y") redo();
      else undo();
    }
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keys(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  if (!scene) return null;
  return (
    // Someone works here: the page around it hears nothing of what happens inside.
    <div data-full="" onPointerDownCapture={() => tell("touched")} className="relative flex h-dvh bg-background">
      <div className="flex min-w-0 flex-1 flex-col">
        {!small && <CanvasBar tool={tool} onTool={setTool} grouped={diagram.kind === "architecture" || diagram.kind === "flowchart"} off={false} onAdd={() => adder.current?.()} handy={handy(diagram.kind, diagram.nodes.map((n) => n.icon))} onPick={pick} open={open} onOpen={() => setOpen(!open)} />}
        <div className="min-h-0 flex-1">
          <Canvas
            inPage
            scene={scene}
            kind={diagram.kind}
            palette={palette}
            contentRef={content}
            direction={diagram.direction}
            onDirection={diagram.kind === "sequence" ? undefined : (d) => change(setDirection(source, d))}
            style={diagram.style}
            onStyle={(s) => change(setStyle(source, s))}
            selection={selection}
            onSelect={choose}
            naming={naming}
            onNaming={setNaming}
            actions={actions}
            history={{ undo: past.length ? undo : undefined, redo: future.length ? redo : undefined }}
            onTidy={isMoved(diagram) ? () => change(tidy(source)) : undefined}
            tool={tool}
            onTool={setTool}
            adder={adder}
          >
            {!scene.nodes.length && !scene.groups.length && <p className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">{small ? "Tap Add to place your first service." : "Drag a service here, or press / to search."}</p>}
          </Canvas>
        </div>
      </div>
      {open && (
        <aside aria-label="Icons" className="absolute inset-y-0 right-0 z-20 flex w-[300px] max-w-[calc(100%-48px)] flex-col border-l bg-background shadow-xl">
          <div className="flex h-12 shrink-0 items-center justify-between pr-2 pl-4">
            <h2 className="font-semibold">Icons</h2>
            <Button variant="ghost" size="icon-sm" aria-label="Close the icons" onClick={() => setOpen(false)}><X /></Button>
          </div>
          <ServicePalette kind={diagram.kind} hint="Click to add, or drag onto the diagram." provider={provider} onProvider={setProvider} onPick={pick} draggable used={diagram.nodes.flatMap((n) => n.icon ?? [])} />
        </aside>
      )}
    </div>
  );
}
