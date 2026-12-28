"use client";

import { Maximize, Power, RotateCcw } from "lucide-react";
import { type KeyboardEvent as Key, type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { DiagramScene, EdgeText } from "@/components/diagram/diagram-scene";
import { useView } from "@/components/diagram/use-view";
import { Button } from "@/components/ui/button";
import { groupHeader, sideOf } from "@/domain/layout/size";
import type { Point, Scene, SceneNode } from "@/domain/layout/types";
import { type Effect, effectsOf, type Needs, type State, weakest } from "@/domain/present/failure";
import type { Palette } from "@/domain/render/palette";
import { roundedPath } from "@/domain/render/path";
import { fullScreen, useDrag, ZoomBar } from "./canvas";

/** Each state has its own word, sign and line, and not only a colour. The signs are drawn in 12 by 12. */
const LOOKS: Record<State, { word: string; sign: string; dash?: string; color: [light: string, dark: string] }> = {
  off: { word: "Off", sign: "M6 1.5 V6 M3.2 3.4 A4 4 0 1 0 8.8 3.4", dash: "5 4", color: ["#52607a", "#a3aec2"] },
  stopped: { word: "Stopped", sign: "M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5", color: ["#dc2626", "#f87171"] },
  waiting: { word: "Waiting", sign: "M2 2.5 H10 M2 6 H10 M2 9.5 H10", color: ["#7c3aed", "#a78bfa"] },
  degraded: { word: "In part or slower", sign: "M6 1.5 V7 M6 9.8 V10", color: ["#b45309", "#fbbf24"] },
  idle: { word: "Nothing to do", sign: "M2.5 6 H9.5", dash: "2 4", color: ["#52607a", "#a3aec2"] },
  works: { word: "Works", sign: "M2 6.5 L5 9.2 L10 3", color: ["#047857", "#34d399"] },
};
const ORDER: State[] = ["off", "stopped", "waiting", "degraded", "idle", "works"];
const SHADE: Record<State, number> = { off: 0.45, stopped: 1, waiting: 1, degraded: 1, idle: 0.55, works: 1 };
/** Over the drawing there is little room. */
const short = (s: State) => (s === "degraded" ? "In part" : s === "idle" ? "No work" : LOOKS[s].word);

/** A point this far before the end of a line, or its middle if it is short. */
function before(points: Point[], far: number): Point {
  const total = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
  let left = Math.min(far, total / 2);
  for (let i = points.length - 1; i > 0; i--) {
    const [a, b] = [points[i], points[i - 1]];
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    if (long >= left && long) return { x: a.x + ((b.x - a.x) * left) / long, y: a.y + ((b.y - a.y) * left) / long };
    left -= long;
  }
  return points[0];
}

function styleOf(scene: Scene, boxes: Record<string, Effect>, arrows: Record<number, Effect>, color: (s: State) => string) {
  const q = JSON.stringify;
  const css = ["[data-failure] :is([data-node], [data-edge]) { transition: opacity 300ms; cursor: inherit }"];
  for (const n of scene.nodes) {
    const state = boxes[n.id]?.state ?? "works";
    if (state === "works") continue;
    css.push(`[data-failure] [data-node=${q(n.id)}] { opacity: ${SHADE[state]}${state === "off" ? "; filter: grayscale(1)" : ""} }`);
    css.push(`[data-failure] [data-node=${q(n.id)}] > [data-outline] { stroke: ${color(state)}; stroke-width: 2.2${LOOKS[state].dash ? `; stroke-dasharray: ${LOOKS[state].dash}` : ""} }`);
  }
  scene.edges.forEach((_, i) => {
    const state = arrows[i]?.state ?? "works";
    // These lines are drawn again above, in another colour.
    if (state === "stopped" || state === "degraded") css.push(`[data-failure] :is(path[data-edge="${i}"], [data-wire="${i}"]) { opacity: 0 }`);
    else if (state === "idle") css.push(`[data-failure] [data-edge="${i}"] { opacity: 0.3 }`);
  });
  return css.join("\n");
}

/** The diagram, where boxes can be switched off to see what the others do then. */
export function Failure({ name, palette, darkPage, scene, needs, modes }: { name: string; palette: Palette; /** What is around the drawing can be light when that is dark. */ darkPage: boolean; scene: Scene; needs: Needs; modes: React.ReactNode }) {
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const { boxes, arrows } = useMemo(() => effectsOf(needs, off), [needs, off]);
  const most = useMemo(() => weakest(needs), [needs]);
  const panel = useRef<HTMLDivElement>(null);
  const { svg, view, fit, pan, zoom } = useView(scene, 60);
  const click = useClicks(useDrag(pan));
  const dark = palette.dark;
  const color = (s: State) => LOOKS[s].color[dark ? 1 : 0];
  const beside = (s: State) => LOOKS[s].color[darkPage ? 1 : 0];
  const label = new Map(needs.boxes.map((b) => [b.id, b.label]));

  /** Several at once are the boxes of a group: all off, or all on again. */
  const flip = (ids: string[]) =>
    setOff((was) => {
      const now = new Set(was);
      const on = ids.every((id) => was.has(id));
      for (const id of ids) if (on) now.delete(id); else now.add(id);
      return now;
    });
  /** From the list, where the button that was pressed goes away. */
  const fromList = (change: () => void) => {
    change();
    panel.current?.focus();
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.ctrlKey || e.metaKey || e.altKey) return;
      fullScreen();
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const by = ORDER.map((state) => ({ state, all: needs.boxes.filter((b) => boxes[b.id].state === state) })).filter((s) => s.all.length);
  const summary = off.size ? by.map((s) => `${LOOKS[s.state].word}: ${s.all.length}`).join(", ") : "Everything is on.";
  /** Words stay readable where the whole diagram is small. */
  const size = Math.min(1.7, Math.max(1, 0.85 / view.z));
  const target = (text: string, ids: string[], box: { x: number; y: number; width: number; height: number }) => {
    const isOff = ids.every((id) => off.has(id));
    return {
      role: "switch",
      tabIndex: 0,
      "aria-checked": !isOff,
      "aria-label": text,
      className: "cursor-pointer outline-none [&:focus-visible>rect]:stroke-(--ring) [&:hover>rect]:stroke-(--ring)",
      onClick: () => click.really() && flip(ids),
      onKeyDown: (e: Key) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        flip(ids);
      },
      children: <rect x={box.x - 5} y={box.y - 5} width={box.width + 10} height={box.height + 10} rx={10} fill="transparent" stroke="transparent" strokeWidth={2} />,
    };
  };

  return (
    <div className="flex min-h-0 flex-1 bg-background max-lg:flex-col">
      <div className="relative min-h-0 min-w-0 flex-1" data-failure="">
        <svg ref={svg} role="group" aria-label={`Diagram: ${name}. Each box can be switched off.`} className="absolute inset-0 size-full cursor-grab touch-none select-none active:cursor-grabbing" style={{ background: palette.background }} {...click.drag}>
          <style>{styleOf(scene, boxes, arrows, color)}</style>
          {(["stopped", "degraded"] as const).map((s) => (
            <marker key={s} id={`failure-${s}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill={color(s)} /></marker>
          ))}
          <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`} fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">
            <g aria-hidden><DiagramScene scene={scene} palette={palette} /></g>
            <g aria-hidden fill="none" strokeWidth={2.4} strokeLinecap="round">
              {scene.edges.map((e, i) => {
                const state = arrows[i]?.state;
                if (state !== "stopped" && state !== "degraded") return null;
                const cross = before(e.points, 30);
                return (
                  <g key={`${i}${state}`} stroke={color(state)} className="animate-in fade-in duration-300 motion-reduce:animate-none">
                    <title>{arrows[i].why}</title>
                    <path d={roundedPath(e.points, 8)} strokeWidth={2} strokeDasharray={state === "stopped" ? "3 6" : e.dashed ? "6 4" : undefined} markerEnd={`url(#failure-${state})`} markerStart={e.both ? `url(#failure-${state})` : undefined} />
                    {state === "stopped" && (
                      <g transform={`translate(${cross.x} ${cross.y})`}>
                        <circle r={8.5} fill={palette.background} stroke="none" />
                        <path d="M -4.5 -4.5 L 4.5 4.5 M 4.5 -4.5 L -4.5 4.5" />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
            {/* Numbers and labels stay readable where such a line passes. */}
            <g aria-hidden>{scene.edges.map((e, i) => e.labelAt && ["stopped", "degraded"].includes(arrows[i]?.state) && <EdgeText key={i} index={i} scene={scene} at={e.labelAt} p={palette} />)}</g>
            {scene.groups.map((g) => {
              const ids = needs.inside.get(g.id) ?? [];
              const box = { x: g.x + 14, y: g.y + 13, width: groupHeader(g) - 10, height: 18 };
              return ids.length > 0 && <g key={g.id} {...target(`All in ${g.label}`, ids, box)} />;
            })}
            {scene.nodes.map((n) => {
              const e = boxes[n.id];
              return e && <g key={n.id} {...target(`${label.get(n.id)}. ${off.size ? `${LOOKS[e.state].word}. ${e.why}` : ""}`, [n.id], n)} />;
            })}
            {off.size > 0 && scene.nodes.map((n) => boxes[n.id] && <Badge key={`${n.id}${boxes[n.id].state}`} n={n} state={boxes[n.id].state} color={color(boxes[n.id].state)} palette={palette} size={size} words={view.z >= 0.5} />)}
          </g>
        </svg>
        {modes}
        {off.size > 0 && (
          <ul aria-label="What the signs mean" className="absolute bottom-3 left-3 flex max-w-[calc(100%-11rem)] flex-wrap gap-x-3 gap-y-1 rounded-lg px-2 py-1 text-xs max-sm:hidden" style={{ background: palette.background, color: palette.muted }}>
            {by.map(({ state }) => <li key={state} className="flex items-center gap-1.5"><Sign state={state} color={color(state)} />{LOOKS[state].word}</li>)}
          </ul>
        )}
        <ZoomBar z={view.z} zoom={zoom} fit={fit} always />
      </div>
      <aside aria-label="What happens" className="flex shrink-0 flex-col border-l bg-card max-lg:h-2/5 max-lg:border-t max-lg:border-l-0 lg:w-80">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b pr-2 pl-4">
          <h2 className="mr-auto text-sm font-semibold">What breaks?</h2>
          <Button variant="outline" size="sm" disabled={!off.size} onClick={() => fromList(() => setOff(new Set()))}><RotateCcw /> Switch all on</Button>
          <Button variant="ghost" size="icon-sm" aria-label="Full screen" title="Full screen (F)" className="text-muted-foreground max-sm:hidden" onClick={fullScreen}><Maximize /></Button>
        </header>
        <div ref={panel} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto px-4 py-3 outline-none">
          {off.size ? (
            <div className="space-y-4">
              {by.map(({ state, all }) => {
                // Those with nothing to say about them share a line.
                const told = all.filter((b) => state !== "works" || boxes[b.id].why !== "Not affected.");
                const rest = all.filter((b) => !told.includes(b));
                return (
                  <section key={state} aria-label={LOOKS[state].word}>
                    <h3 className="flex items-center gap-1.5 text-xs font-medium" style={{ color: beside(state) }}><Sign state={state} color={beside(state)} /> {LOOKS[state].word} <span className="font-normal text-muted-foreground tabular-nums">{all.length}</span></h3>
                    <ul className="mt-1.5 space-y-2">
                      {told.map((b) => (
                        <li key={b.id} className="flex items-start gap-2 text-sm">
                          <div className="min-w-0 flex-1">
                            <p className="leading-snug font-medium">{b.label}</p>
                            <p className="leading-snug text-muted-foreground">{boxes[b.id].why}</p>
                          </div>
                          {state === "off" && <Button variant="outline" size="sm" aria-label={`Switch on ${b.label}`} onClick={() => fromList(() => flip([b.id]))}><Power /> On</Button>}
                        </li>
                      ))}
                      {rest.length > 0 && <li className="text-sm leading-snug text-muted-foreground">{rest.map((b) => b.label).join(", ")}</li>}
                    </ul>
                  </section>
                );
              })}
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Click a box to switch it off, and see what stops, what waits and what still works. You can switch off several.</p>
              {!!most.length && (
                <>
                  <h3 className="mt-4 text-xs font-medium text-muted-foreground">Boxes, the most needed first</h3>
                  <ul className="mt-1.5 -mr-2 -ml-2 space-y-0.5">
                    {most.map((b) => (
                      <li key={b.id}>
                        <button type="button" aria-label={`Switch off ${b.label}${b.hurt ? `: ${b.hurt} would stop or wait` : ""}`} onClick={() => fromList(() => flip([b.id]))} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
                          <Power className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                          <span className="min-w-0 flex-1 truncate font-medium">{b.label}</span>
                          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{b.hurt > 0 && `${b.hurt} would stop or wait`}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
        <p className="shrink-0 border-t px-4 py-2 text-xs text-muted-foreground">This follows from the arrows in the diagram. It is not a measurement.</p>
        <p role="status" className="sr-only">{summary}</p>
      </aside>
    </div>
  );
}

const Sign = ({ state, color }: { state: State; color: string }) => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-3 shrink-0" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={LOOKS[state].sign} /></svg>
);

/** The state of a box: its sign and its word above it, or only the sign in its corner where all is well, or where words would be too small. */
function Badge({ n, state, color, palette, size, words }: { n: SceneNode; state: State; color: string; palette: Palette; size: number; words: boolean }) {
  const text = state === "works" || !words ? "" : short(state);
  const [left, width] = n.tile ? [n.x + n.tile.x, sideOf(n.tile)] : [n.x, n.width];
  const cx = left + (text ? width / 2 : width);
  const top = (n.tile ? n.y + n.tile.y : n.y) + 4;
  const wide = text ? text.length * 6.6 + 31 : 20;
  return (
    <g aria-hidden pointerEvents="none" transform={`translate(${cx} ${top}) scale(${size})`} className="animate-in fade-in duration-300 motion-reduce:animate-none">
      <rect x={-wide / 2} y={-20} width={wide} height={20} rx={10} fill={palette.node} stroke={color} strokeWidth={1.4} />
      <path transform={`translate(${-wide / 2 + (text ? 8 : 5)} -15) scale(0.84)`} d={LOOKS[state].sign} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {text && <text x={-wide / 2 + 23} y={-6} fontSize={11.5} fontWeight={650} fill={palette.text}>{text}</text>}
    </g>
  );
}

/** Dragging moves the drawing, also from a box, and only a press that stays in its place is a click on it. */
function useClicks(drag: ReturnType<typeof useDrag>) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const end = () => {
    from.current = null;
    drag.onPointerUp();
    // The click that ends a drag comes right after this. One from a screen reader comes without a press before it.
    setTimeout(() => (dragged.current = false));
  };
  return {
    really: () => !dragged.current,
    drag: {
      onPointerDown(e: PointerEvent) {
        from.current = { x: e.clientX, y: e.clientY };
        dragged.current = false;
      },
      onPointerMove(e: PointerEvent) {
        if (!from.current) return;
        if (!e.buttons) return end();
        if (!dragged.current) {
          if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) < 5) return;
          dragged.current = true;
          // From here on it gets the pointer, wherever it goes.
          drag.onPointerDown(e);
        }
        drag.onPointerMove(e);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
