import { AudioLines, ChevronLeft, ChevronRight, Clapperboard, Copy, Layers, Music, Scissors, Spline, Trash2, Undo2, Redo2, ZoomIn, ZoomOut } from "lucide-react";
import * as React from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { clock } from "@/components/player";
import { Button } from "@/components/ui/button";
import { lanesOf, LANE, Tops } from "@/components/tops";
import { carried, goesOn, valueOf, type Carries } from "@/lib/drag";
import type { Extra } from "@/lib/extras";
import { PAGES } from "@/lib/draw";
import { copyScene, moveScene, removeScene, setAnimation, setExtra, setLength, setWait, splitScene } from "@/lib/edit";
import { animationOf, colorOf, nameOf } from "@/lib/kinds";
import { paint, type Ready } from "@/lib/paint";
import type { Playback } from "@/lib/playback";
import type { Sounds } from "@/lib/sound";
import type { TimedBeat, TimedScene } from "@/lib/time";

/** Small pictures are drawn one after the other, when the page has nothing better to do. */
let turn = Promise.resolve();
const rest = () => new Promise<void>((go) => ("requestIdleCallback" in window ? requestIdleCallback(() => go(), { timeout: 400 }) : setTimeout(go, 16)));

/** Moments of a scene side by side, as on a strip of film. */
function Strip({ ready, scene, width, height }: { ready: Ready; scene: number; width: number; height: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = PAGES[ready.timed.film.settings.format];
  const frame = (height * page.w) / page.h;
  const count = Math.min(24, Math.max(1, Math.ceil(width / frame)));
  // Very wide scenes have room between their pictures.
  const each = Math.max(frame, width / count);
  const sharp = Math.min(window.devicePixelRatio || 1, 2, 12_000 / (each * count));
  const [drawn, setDrawn] = useState(false);
  // Only another look of the scene draws it again, and not each line of the voice that is made.
  const { film } = ready.timed;
  const now = useRef(ready);
  now.current = ready;
  useEffect(() => {
    let gone = false;
    const timer = setTimeout(() => {
      turn = turn.then(async () => {
        for (let i = 0; i < count; i++) {
          await rest();
          const c = canvas.current?.getContext("2d", { alpha: false });
          const s = now.current.timed.scenes[scene];
          if (gone || !c || !s) return;
          const scale = c.canvas.height / page.h;
          // Each picture is the moment that is below it, or the end if there is only one.
          const t = count === 1 ? s.to - 0.9 : s.from + ((s.to - s.from) * (i + 0.5)) / count;
          c.save();
          c.setTransform(scale, 0, 0, scale, (i * c.canvas.width) / count, 0);
          c.beginPath();
          c.rect(0, 0, page.w, page.h);
          c.clip();
          paint(c, now.current, Math.min(s.to - 0.05, Math.max(s.from + 0.65, t)), false);
          c.restore();
          setDrawn(true);
        }
      }).catch(() => {});
    }, 250);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [film, ready.icons, ready.drawn, ready.media, (ready as { fonts?: boolean }).fonts, scene, count, page, Math.round(each * sharp)]);
  // Until the first picture is there, one sees the colour of the scene.
  return <canvas ref={canvas} width={Math.round(each * sharp) * count} height={Math.round(height * sharp)} className={`block h-full max-w-none ${drawn ? "" : "opacity-0"}`} style={{ width: each * count }} aria-hidden />;
}

/** The loudness of a sound, as bars. */
function Wave({ sound, length, width, height, color }: { sound: AudioBuffer; length: number; width: number; height: number; color: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const w = Math.min(4000, Math.max(1, Math.round(width)));
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c) return;
    const data = sound.getChannelData(0);
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    c.clearRect(0, 0, w, height);
    c.fillStyle = color;
    const step = 3;
    const bars = Array.from({ length: Math.ceil(w / step) }, (_, i) => {
      const from = Math.floor(((i * step) / w) * length * sound.sampleRate) % data.length;
      const to = Math.min(data.length, from + Math.max(1, Math.floor((step / w) * length * sound.sampleRate)));
      let most = 0;
      for (let k = from; k < to; k += Math.max(1, Math.floor((to - from) / 60))) most = Math.max(most, Math.abs(data[k]));
      return most;
    });
    const top = Math.max(0.05, ...bars);
    bars.forEach((v, i) => {
      const h = Math.max(1.5, (v / top) * height * 0.9);
      c.fillRect(i * step, (height - h) / 2, 2, h);
    });
  }, [sound, length, w, height, color]);
  return <canvas ref={canvas} width={w * Math.min(2, window.devicePixelRatio || 1)} height={height * Math.min(2, window.devicePixelRatio || 1)} className="pointer-events-none absolute inset-0 size-full" aria-hidden />;
}

interface Drag { what: "scene" | "end" | "beat"; scene: number; beat?: number; x: number; by: number; on: boolean }
const HEADS = 44;
const seconds = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)} s`;

export function Timeline({ md, ready, sounds, music, missing, making, playback, picked, onPick, onLine, onChange, undo, redo, onFile, top, onTop, onEnter, onDropped }: {
  md: string; ready: Ready; sounds: Sounds; music: AudioBuffer | null; missing: Set<string>; making: boolean; playback: Playback;
  picked: number; onPick: (scene: number) => void; onLine: (line: number, mark?: boolean) => void; onChange: (md: string) => void; undo?: () => void; redo?: () => void; /** A file from the computer was dropped here. */ onFile: (file: File, at: number) => void; /** What is chosen on top of a scene. */ top: number | null; onTop: (scene: number, n: number) => void; /** The mark between two scenes was clicked. */ onEnter: (scene: number) => void;
  /** Something of the left side was dropped: before the scene with this number, or on it. */ onDropped: (kind: Carries, value: string, at: number, on: boolean) => void;
}) {
  const { timed } = ready;
  const { film } = timed;
  const box = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(600);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    const el = box.current!;
    const look = () => setRoom(el.clientWidth - HEADS);
    look();
    const seen = new ResizeObserver(look);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  /** The width of a second. */
  const px = Math.max(1, ((room - 12) / Math.max(1, timed.length)) * zoom);
  const width = Math.max(room, timed.length * px + 12);

  // The line that shows where it is. The page follows it while it plays.
  const { watch, plays, seek, shown } = playback;
  useEffect(() => watch((at) => {
    const [line, el] = [head.current, box.current];
    if (!line || !el) return;
    const x = at * px;
    line.style.transform = `translateX(${x}px)`;
    if (plays && (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - HEADS - 24)) el.scrollLeft = Math.max(0, x - 40);
  }), [watch, px, plays]);
  // What is under the middle stays there.
  const zoomTo = (to: number) => {
    const el = box.current!;
    const middle = Math.min(timed.length, Math.max(0, shown));
    const before = middle * px - el.scrollLeft;
    const next = Math.min(12, Math.max(1, to));
    setZoom(next);
    requestAnimationFrame(() => (el.scrollLeft = middle * (px / zoom) * next - before));
  };

  const [drag, setDrag] = useState<Drag | null>(null);
  const moved = useRef(false);
  /** Where a scene or an effect would land: before the scene with this number, or on it. */
  const [land, setLand] = useState<{ at: number; on: boolean } | null>(null);
  const own = timed.scenes.filter((s) => !s.credit);
  const secondAt = (x: number) => (x - box.current!.getBoundingClientRect().left - HEADS + box.current!.scrollLeft) / px;
  const gapAt = (t: number) => own.filter((s) => (s.from + s.to) / 2 < t).length;

  const begin = (d: Omit<Drag, "x" | "by" | "on">) => (e: React.PointerEvent) => {
    if (e.button || (d.what === "scene" && e.pointerType === "touch" && picked !== d.scene)) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = false;
    setDrag({ ...d, x: e.clientX + box.current!.scrollLeft, by: 0, on: false });
  };
  const during = (e: React.PointerEvent) => {
    if (!drag) return;
    const el = box.current!;
    const { left, right } = el.getBoundingClientRect();
    if (drag.on && e.clientX > right - 30) el.scrollLeft += 12;
    if (drag.on && e.clientX < left + HEADS + 30) el.scrollLeft -= 12;
    const by = e.clientX + el.scrollLeft - drag.x;
    const on = drag.on || Math.abs(by) > 4;
    if (on) moved.current = true;
    setDrag({ ...drag, by, on });
    if (on && drag.what === "scene") setLand({ at: gapAt(secondAt(e.clientX)), on: false });
  };
  /** The pause that a drag makes: never less than none. */
  const pauseOf = (d: Drag) => {
    const s = timed.scenes[d.scene];
    return Math.min(60, Math.max(0, Math.round(((d.what === "end" ? s.hold : s.beats[d.beat!].wait) ?? 0) * 10 + (d.by / px) * 10) / 10));
  };
  /** Without a voice, a scene can also be shorter. */
  const lengthOf = (d: Drag) => { const s = timed.scenes[d.scene]; return Math.min(600, Math.max(0.5, Math.round((s.to - s.from + d.by / px) * 10) / 10)); };
  const finish = () => {
    if (drag?.on) {
      if (drag.what === "scene" && land) {
        const to = land.at > drag.scene ? land.at - 1 : land.at;
        if (to !== drag.scene) {
          onChange(moveScene(md, drag.scene, to));
          onPick(to);
        }
      } else if (drag.what === "end" && !timed.scenes[drag.scene].beats.length) onChange(setLength(md, drag.scene, lengthOf(drag)));
      else if (drag.what !== "scene") onChange(setWait(md, drag.scene, drag.what === "end" ? undefined : drag.beat, pauseOf(drag)));
    }
    setDrag(null);
    setLand(null);
  };
  const cancel = () => { setDrag(null); setLand(null); };
  const moveBy = (scene: number, by: number) => {
    const to = scene + by;
    if (to < 0 || to >= own.length) return;
    onChange(moveScene(md, scene, to));
    onPick(to);
  };

  const overEffect = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes("Files")) return e.preventDefault();
    const kind = carried(e);
    if (!kind) return;
    e.preventDefault();
    const t = secondAt(e.clientX);
    const s = own.find((x) => t >= x.from && t < x.to);
    const part = s ? (t - s.from) / (s.to - s.from) : 0;
    // The middle of a scene means the scene, and its sides mean the gap beside it.
    if (goesOn(kind)) return setLand(s ? { at: s.id, on: true } : null);
    if (kind !== "effect") return setLand({ at: gapAt(t), on: false });
    setLand(s && part > 0.25 && part < 0.75 ? { at: s.id, on: true } : { at: gapAt(t), on: false });
  };
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSaid(""), 5000);
    return () => clearTimeout(timer);
  }, [said]);
  const dropEffect = (e: React.DragEvent) => {
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      return onFile(e.dataTransfer.files[0], gapAt(secondAt(e.clientX)));
    }
    const kind = carried(e);
    setLand(null);
    if (!kind || !land) return;
    e.preventDefault();
    const value = valueOf(e, kind);
    const a = ANIMATIONS.find((x) => x.id === value);
    if (kind !== "effect" || !land.on || !a) return onDropped(kind, value, land.at, land.on);
    const scene = film.scenes[land.at];
    if (a.needs && !a.needs.has(scene)) return setSaid(`“${a.id}” needs ${a.needs.what.replaceAll("`", "")}. Drop it between two scenes to add it as a new one.`);
    onChange(setAnimation(md, land.at, a.id));
    onPick(land.at);
  };

  const scene: TimedScene | undefined = own[picked];
  const fits = useMemo(() => (scene ? ANIMATIONS.filter((a) => !a.needs || a.needs.has(scene)) : []), [scene]);
  const inside = scene ? shown - scene.from : 0;
  const canSplit = !!scene?.media && !scene.beats.length && inside >= 0.5 && scene.to - shown >= 0.5;
  const split = () => { if (canSplit) onChange(splitScene(md, picked, Math.round(inside * 10) / 10)); };
  const { rows } = lanesOf(timed);
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key.toLowerCase() !== "s" || e.ctrlKey || e.metaKey || e.altKey || el.closest("dialog, input, textarea, select")) return;
      split();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120].find((s) => s * px >= 56) ?? 300;
  const show = (s: TimedScene) => {
    if (moved.current) return;
    onPick(s.id);
    seek(s.from, true);
    onLine(s.line);
  };
  const landX = land && !land.on ? (own[land.at]?.from ?? own.at(-1)?.to ?? 0) * px : null;
  return (
    <section aria-label="Timeline" className="flex h-full min-h-0 flex-col select-none">
      <div className="flex min-h-10 flex-wrap items-center gap-x-0.5 gap-y-1 border-b px-2 py-1">
        <Button variant="ghost" size="icon-sm" onClick={undo} disabled={!undo} aria-label="Undo" title="Undo (Ctrl Z)"><Undo2 /></Button>
        <Button variant="ghost" size="icon-sm" onClick={redo} disabled={!redo} aria-label="Redo" title="Redo (Ctrl Shift Z)"><Redo2 /></Button>
        <span className="mx-1 h-5 w-px bg-border max-sm:hidden" />
        {scene ? (
          <>
            <select aria-label="The animation of this scene" title="The animation of this scene" value={scene.use && fits.some((a) => a.id === scene.use) ? scene.use : ""} onChange={(e) => onChange(setAnimation(md, picked, e.target.value || undefined))} className="h-7 max-w-34 rounded-md sm:max-w-44 border bg-background px-1.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Animation: {scene.use ? "choose for me" : animationOf(scene, film.settings.version)}</option>
              {fits.map((a) => <option key={a.id} value={a.id}>{a.id}</option>)}
            </select>
            <Button variant="ghost" size="icon-sm" onClick={() => moveBy(picked, -1)} disabled={!picked} aria-label="Move the scene to the left" title="Move the scene to the left (Alt ←)"><ChevronLeft /></Button>
            <Button variant="ghost" size="icon-sm" onClick={() => moveBy(picked, 1)} disabled={picked >= own.length - 1} aria-label="Move the scene to the right" title="Move the scene to the right (Alt →)"><ChevronRight /></Button>
            <Button variant="ghost" size="icon-sm" onClick={() => { onChange(copyScene(md, picked)); onPick(picked + 1); }} aria-label="Copy the scene" title="Copy the scene"><Copy /></Button>
            <Button variant="ghost" size="icon-sm" onClick={split} disabled={!canSplit} aria-label="Split the scene here" title={canSplit ? "Split the scene here (S)" : "Split: for pictures and videos in which nobody speaks, inside of the scene"}><Scissors /></Button>
            <Button variant="ghost" size="icon-sm" onClick={() => { onChange(removeScene(md, picked)); onPick(Math.max(0, picked - 1)); }} disabled={own.length < 2} aria-label="Delete the scene" title="Delete the scene (Delete)"><Trash2 /></Button>
          </>
        ) : <span className="px-1 text-xs text-muted-foreground">Choose a scene to change it</span>}
        <span role="status" className="min-w-0 flex-1 truncate sm:ml-2 text-xs text-muted-foreground">{said}</span>
        <span className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => zoomTo(zoom / 1.5)} disabled={zoom <= 1} aria-label="Smaller" title="Show more of the film"><ZoomOut /></Button>
          <input type="range" aria-label="Zoom of the timeline" min={1} max={12} step={0.1} value={zoom} onChange={(e) => zoomTo(Number(e.target.value))} className="hidden w-24 cursor-pointer accent-video sm:block" />
          <Button variant="ghost" size="icon-sm" onClick={() => zoomTo(zoom * 1.5)} disabled={zoom >= 12} aria-label="Larger" title="Show less of it, but larger"><ZoomIn /></Button>
        </span>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-auto bg-muted/30 [scrollbar-width:thin]" onDragOver={overEffect} onDragLeave={(e) => e.currentTarget.contains(e.relatedTarget as Node) || setLand(null)} onDrop={dropEffect}>
        <div className="relative flex min-h-full" style={{ width: width + HEADS }}>
          <div aria-hidden className="sticky left-0 z-30 shrink-0 border-r bg-background text-muted-foreground" style={{ width: HEADS }}>
            <div className="h-7 border-b" />
            <div className="grid place-items-center border-b" style={{ height: rows * LANE + 8 }} title="On top"><Layers className="size-4" /></div>
            <div className="grid h-[76px] place-items-center" title="Scenes"><Clapperboard className="size-4" /></div>
            <div className="grid h-11 place-items-center border-t" title="Voice"><AudioLines className="size-4" /></div>
            <div className="grid h-9 place-items-center border-t" title="Music"><Music className="size-4" /></div>
          </div>
          <div className="relative" style={{ width }}>
            <div className="relative h-7 border-b bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-inset">
              {Array.from({ length: Math.floor(timed.length / step) + 1 }, (_, i) => (
                <span key={i} className="pointer-events-none absolute bottom-0 h-2 border-l border-muted-foreground/50 text-[10px] text-muted-foreground tabular-nums" style={{ left: i * step * px }}><span className="absolute -top-3.5 left-1">{step < 1 ? (i * step).toFixed(1) : clock(i * step)}</span></span>
              ))}
              <input type="range" aria-label="Place in the video" aria-valuetext={clock(shown)} min={0} max={timed.length || 1} step={0.05} value={Math.min(shown, timed.length)} onChange={(e) => seek(Number(e.target.value))} className="scrub absolute inset-y-0 left-0 cursor-ew-resize touch-none appearance-none bg-transparent opacity-0" style={{ width: timed.length * px }} />
            </div>

            <Tops timed={timed} px={px} picked={picked} top={top} onPick={onTop} onChange={(s: number, n: number, x: Extra) => onChange(setExtra(md, s, n, x))} />
            <div className="relative h-[76px]" onPointerMove={during} onPointerUp={finish} onPointerCancel={cancel}>
              {timed.scenes.map((s) => {
                const [d, color] = [drag?.on && drag.scene === s.id ? drag : null, s.credit ? "#52525b" : colorOf(animationOf(s, film.settings.version))];
                const more = d?.what === "end" ? (s.beats.length ? pauseOf(d) - (s.hold ?? 0) : lengthOf(d) - (s.to - s.from)) : 0;
                const wide = Math.max(3, (s.to - s.from + more) * px - 2);
                const name = s.credit ? "Made with md2video" : nameOf(s);
                return (
                  <div key={s.id} className={`absolute top-1.5 h-16 ${d?.what === "scene" ? "z-20 opacity-80 shadow-xl" : ""}`} style={{ left: s.from * px + 1, width: wide, transform: d?.what === "scene" ? `translateX(${d.by}px)` : undefined }}>
                    <button
                      type="button" disabled={s.credit} aria-pressed={!s.credit && s.id === picked} title={s.credit ? "The last picture. `credit: false` in the settings leaves it out" : `${name}, ${(s.to - s.from).toFixed(1)} s. Drag it to another place`}
                      onPointerDown={begin({ what: "scene", scene: s.id })} onClick={() => show(s)}
                      onKeyDown={(e) => {
                        if (e.altKey && /^Arrow(Left|Right)$/.test(e.key)) { moveBy(s.id, e.key === "ArrowLeft" ? -1 : 1); e.preventDefault(); }
                        else if ((e.key === "Delete" || e.key === "Backspace") && own.length > 1) { onChange(removeScene(md, s.id)); onPick(Math.max(0, s.id - 1)); }
                      }}
                      className={`block size-full overflow-hidden rounded-md text-left ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${s.credit ? "opacity-60" : d?.what === "scene" ? "cursor-grabbing" : "cursor-grab"} ${s.id === picked && !s.credit ? "touch-none ring-2 ring-foreground" : ""} ${land?.on && land.at === s.id ? "ring-2 ring-video ring-offset-2" : ""}`}
                      style={{ background: color }}
                    >
                      <span className="block h-[18px] truncate px-1.5 text-[11px] leading-[18px] font-medium text-white">{wide > 26 ? name : ""}</span>
                      <span className="block h-[46px] overflow-hidden border-2 border-t-0" style={{ borderColor: color }}><Strip ready={ready} scene={s.id} width={wide - 4 - more * px} height={44} /></span>
                    </button>
                    {!s.credit && (
                      <span onPointerDown={begin({ what: "end", scene: s.id })} title={s.beats.length ? "Drag to keep the scene longer" : "Drag to make the scene longer or shorter"} className="group/end absolute inset-y-0 -right-1 z-10 grid w-2.5 cursor-ew-resize touch-none place-items-center"><span className={`h-8 w-1 rounded-full bg-white shadow-sm ring-1 ring-black/30 transition-opacity group-hover/end:opacity-100 ${d?.what === "end" || s.id === picked ? "opacity-100" : "opacity-0"}`} /></span>
                    )}
                    {!s.credit && s.id > 0 && !drag?.on && (
                      <button type="button" onClick={() => onEnter(s.id)} aria-label={`Transition into ${name}: ${s.enter?.name ?? film.settings.transition}`} title={`Transition: ${s.enter?.name ?? film.settings.transition}. Click to choose another`} className={`absolute top-1/2 -left-[9px] z-20 grid size-4 -translate-y-1/2 rotate-45 place-items-center rounded-[4px] border shadow outline-none transition hover:scale-125 focus-visible:ring-2 focus-visible:ring-ring ${s.enter ? "border-white bg-video text-white" : "bg-background text-muted-foreground"}`}><Spline className="size-2.5 -rotate-45" /></button>
                    )}
                    {d?.what === "end" && <span className="absolute -top-1 right-2 z-20 rounded bg-foreground px-1.5 py-0.5 text-[11px] text-background tabular-nums">{seconds(more)}</span>}
                  </div>
                );
              })}
            </div>

            <div className="relative h-11 border-t" onPointerMove={during} onPointerUp={finish} onPointerCancel={cancel}>
              {film.settings.voice !== "none" && timed.scenes.flatMap((s) => s.beats.map((b: TimedBeat, k) => {
                if (!b.text) return null;
                const d = drag?.on && drag.what === "beat" && drag.scene === s.id && drag.beat === k ? drag : null;
                const by = d ? pauseOf(d) - (b.wait ?? 0) : 0;
                const wide = Math.max(3, (b.to - b.from) * px - 1);
                const sound = sounds.get(b.text);
                const open = missing.has(b.text);
                return (
                  <button
                    key={`${s.id} ${k}`} type="button" title={`${b.text}\n${open ? "This line is not made yet. " : ""}Drag it to the right for a pause before it`} aria-label={`Voice: ${b.text}`}
                    onPointerDown={begin({ what: "beat", scene: s.id, beat: k })}
                    onClick={() => { if (moved.current) return; onPick(s.id); seek(b.from); onLine(b.line, true); }}
                    onKeyDown={(e) => { if (e.altKey && /^Arrow(Left|Right)$/.test(e.key)) { onChange(setWait(md, s.id, k, (b.wait ?? 0) + (e.key === "ArrowLeft" ? -0.1 : 0.1))); e.preventDefault(); } }}
                    className={`absolute top-1.5 h-8 cursor-grab touch-pan-x overflow-hidden rounded-md bg-emerald-800 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${open ? `clip-waits bg-zinc-600 ${making ? "clip-making" : ""}` : ""} ${d ? "z-20 cursor-grabbing shadow-xl" : ""}`}
                    style={{ left: b.from * px, width: wide, transform: by ? `translateX(${by * px}px)` : undefined }}
                  >
                    {sound && wide > 6 && <span className={`absolute inset-x-0 bottom-0 ${wide > 60 ? "h-[18px]" : "h-8"}`}><Wave sound={sound} length={sound.duration} width={wide} height={wide > 60 ? 18 : 32} color="#6ee7b7" /></span>}
                    {wide > 60 && <span className="absolute inset-x-1.5 top-0 truncate text-[10px] leading-[15px] text-white">{b.text}</span>}
                    {d && <span className="absolute right-1 bottom-0.5 rounded bg-black/80 px-1 text-[10px] text-white tabular-nums">{pauseOf(d).toFixed(1)} s pause</span>}
                  </button>
                );
              }))}
            </div>

            <div className="relative h-9 border-t">
              {music ? (
                <div className="absolute inset-y-1 left-0 overflow-hidden rounded-md bg-indigo-900" style={{ width: timed.length * px }} title={`Music: ${film.settings.music}. It is quieter while somebody speaks`}>
                  <Wave sound={music} length={timed.length} width={timed.length * px} height={28} color="#818cf8" />
                </div>
              ) : <span className="absolute top-2 left-2 text-xs text-muted-foreground">No music</span>}
            </div>
            {landX !== null && <span className="pointer-events-none absolute z-20 h-[76px] w-1 -translate-x-0.5 rounded-full bg-video" style={{ left: landX, top: 28 + rows * LANE + 8 }} />}
            <div ref={head} aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-20 w-0"><span className="absolute top-0 h-full w-px -translate-x-1/2 bg-video" /><span className="absolute top-3 size-3 -translate-x-1/2 rotate-45 rounded-[3px] bg-video" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
