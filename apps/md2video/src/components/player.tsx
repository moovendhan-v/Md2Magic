import { Captions, CaptionsOff, Loader2, Maximize, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PAGES } from "@/lib/draw";
import { carried, valueOf, type Carries } from "@/lib/drag";
import { Moving } from "@/lib/media";
import { paint, type Ready } from "@/lib/paint";
import type { Playback } from "@/lib/playback";

export const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** Shows the film: the pictures are drawn here and now, by the same code as in the file. */
export function Player({ ready, playback, subtitles, onSubtitles, busy, quiet, onDropped, children }: { ready: Ready; playback: Playback; subtitles: boolean; onSubtitles: (v: boolean) => void; busy: boolean; /** Something on the picture is being worked on, so no large button lies over it. */ quiet?: boolean; onDropped?: (kind: Carries, value: string, x: number, y: number) => void; children?: (at: number) => React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { timed, plays, waits, shown, toggle, seek, go, watch } = playback;
  const page = PAGES[ready.timed.film.settings.format];
  /** The moment that is seen while it stands still. */
  const [at, setAt] = useState(0);
  const again = useRef<() => void>(undefined);
  const moving = useMemo(() => new Moving(() => again.current?.()), []);
  useEffect(() => () => moving.stop(), [moving, ready.media]);
  useEffect(() => {
    let last: [number, number] = [0, 0];
    const draw = (at: number, t: number) => {
      last = [at, t];
      if (!plays) setAt(t);
      const c = canvas.current?.getContext("2d", { alpha: false });
      if (c) paint(c, { ...ready, moving }, t, subtitles && at > 0 && at === t);
    };
    // The picture of a video that was not there yet.
    again.current = () => draw(...last);
    return watch(draw);
  }, [watch, ready, moving, subtitles, page, plays]);

  const ended = shown >= timed.length - 0.05;
  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if ((e.target as Element).closest("button") && e.key === " ") return;
        if (e.key === " " || e.key === "k") { if (!busy) toggle(); }
        else if (e.key === "ArrowRight") go(1);
        else if (e.key === "ArrowLeft") go(-1);
        else return;
        e.preventDefault();
      }}
      className="group/player flex min-h-0 flex-1 flex-col gap-2 bg-background [&:fullscreen]:p-4"
    >
      <div className="relative grid h-[min(62dvh,var(--tall))] min-h-0 place-items-center lg:h-auto lg:flex-1" style={{ containerType: "size", "--tall": `${(100 * page.h) / page.w}vw` } as React.CSSProperties}>
        <div
          onDragOver={(e) => { if (carried(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } }}
          onDrop={(e) => {
            const kind = carried(e);
            if (!kind) return;
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            onDropped?.(kind, valueOf(e, kind), ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
          }}
          className="group relative" style={{ width: `min(100cqw, ${(100 * page.w) / page.h}cqh)`, aspectRatio: `${page.w} / ${page.h}` }}>
        <button type="button" onClick={() => busy || toggle()} aria-label={plays ? "Pause" : "Play"} className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-border outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
          <canvas ref={canvas} width={page.w} height={page.h} className="block size-full" />
          {waits ? (
            <span className="absolute inset-0 grid place-items-center bg-black/25"><span className="flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-sm font-medium text-white"><Loader2 className="size-4 animate-spin" /> Waiting for the voice</span></span>
          ) : !plays && !busy && !quiet && (
            <span className={`absolute inset-0 grid place-items-center transition-opacity duration-200 ${ended || shown < 0.05 ? "bg-black/10" : "opacity-0 group-hover:opacity-100"}`}><span className="grid size-16 place-items-center rounded-full bg-black/75 text-white transition group-hover:scale-105 motion-reduce:transition-none">{ended ? <RotateCcw className="size-7" /> : <Play className="size-7 translate-x-0.5 fill-current" />}</span></span>
          )}
        </button>
        {!plays && !busy && children?.(at)}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={() => go(-1)} aria-label="The scene before" title="The scene before"><SkipBack /></Button>
        <Button variant="ghost" size="icon" onClick={toggle} disabled={busy} aria-label={plays ? "Pause" : "Play"}>{plays ? <Pause className="fill-current" /> : <Play className="fill-current" />}</Button>
        <Button variant="ghost" size="icon" onClick={() => go(1)} aria-label="The next scene" title="The next scene"><SkipForward /></Button>
        <span className="ml-1 shrink-0 text-sm text-muted-foreground tabular-nums"><span className="text-foreground">{clock(shown)}</span> / {clock(timed.length)}</span>
        {/* Below the picture is the timeline. In full screen there is only this. */}
        <input type="range" aria-label="Place in the video" min={0} max={timed.length || 1} step={0.05} value={Math.min(shown, timed.length)} onChange={(e) => seek(Number(e.target.value))} className="mx-3 hidden min-w-0 flex-1 cursor-pointer accent-video group-fullscreen/player:block" />
        <span className="ml-auto flex">
          <Button variant="ghost" size="icon" onClick={() => onSubtitles(!subtitles)} aria-pressed={subtitles} aria-label="Subtitles" title="Subtitles">{subtitles ? <Captions /> : <CaptionsOff />}</Button>
          <Button variant="ghost" size="icon" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} aria-label="Full screen" title="Full screen"><Maximize /></Button>
        </span>
      </div>
    </div>
  );
}
