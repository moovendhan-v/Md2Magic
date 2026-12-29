import { Captions, CaptionsOff, Maximize, Pause, Play, RotateCcw } from "lucide-react";
import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PAGES } from "@/lib/draw";
import { paint, type Ready } from "@/lib/paint";
import { arrange, type Sounds } from "@/lib/sound";
import { sceneAt } from "@/lib/time";

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** Plays the film: the pictures are drawn here and now, by the same code as in the file. */
export function Player({ ready, sounds, music, subtitles, onSubtitles, onPlay, busy }: { ready: Ready; sounds: Sounds; music: AudioBuffer | null; subtitles: boolean; onSubtitles: (v: boolean) => void; onPlay: () => Promise<boolean>; busy: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const at = useRef(0);
  const [shown, setShown] = useState(0);
  const [plays, setPlays] = useState(false);
  const audio = useRef<AudioContext>(undefined);
  const { timed } = ready;
  const page = PAGES[timed.film.settings.format];

  /** Before it began, the first scene is shown as it is once all of it is there. */
  const poster = Math.min(3, (timed.scenes[0]?.to ?? 1) * 0.9);
  const draw = useCallback(() => {
    const c = canvas.current?.getContext("2d", { alpha: false });
    if (c) paint(c, ready, at.current === 0 ? poster : Math.min(at.current, Math.max(0, timed.length - 0.001)), subtitles && at.current > 0);
  }, [ready, subtitles, timed.length, poster]);
  useEffect(() => {
    if (at.current > timed.length) at.current = 0;
    draw();
  }, [draw, timed.length, page]);

  // What it plays with may change, such as a line of the voice that was made: then it goes on from where it is.
  useEffect(() => {
    if (!plays) return;
    const ctx = (audio.current ??= new AudioContext());
    let stop = () => {};
    let frame = 0;
    let gone = false;
    void ctx.resume().then(() => {
      if (gone) return;
      stop = arrange(ctx, ctx.destination, timed, sounds, music, at.current);
      const zero = ctx.currentTime - at.current;
      let told = 0;
      const step = () => {
        // The sound leads, and the picture follows it.
        at.current = ctx.currentTime - zero;
        if (at.current >= timed.length) {
          at.current = timed.length;
          setPlays(false);
        }
        draw();
        if (Math.abs(at.current - told) > 0.1 || at.current === timed.length) setShown((told = at.current));
        if (at.current < timed.length) frame = requestAnimationFrame(step);
      };
      step();
    });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      stop();
    };
  }, [plays, timed, sounds, music, draw]);
  useEffect(() => () => void audio.current?.close(), []);

  const ended = shown >= timed.length - 0.05;
  const toggle = async () => {
    if (plays) return setPlays(false);
    if (busy) return;
    // Made during the click, or a browser would not let it sound.
    audio.current ??= new AudioContext();
    if (!(await onPlay())) return;
    if (at.current >= timed.length - 0.05) at.current = 0;
    setPlays(true);
  };
  const seek = (t: number) => {
    at.current = Math.min(timed.length, Math.max(0, t));
    setShown(at.current);
    draw();
    // Begins again from there.
    if (plays) {
      setPlays(false);
      requestAnimationFrame(() => setPlays(true));
    }
  };
  const go = (by: number) => {
    const i = sceneAt(timed, at.current);
    // Back goes to the beginning of a scene first.
    seek(timed.scenes[Math.min(timed.scenes.length - 1, Math.max(0, by < 0 && at.current - timed.scenes[i].from > 1.5 ? i : i + by))]?.from ?? 0);
  };
  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if ((e.target as Element).closest("button") && e.key === " ") return;
        if (e.key === " " || e.key === "k") void toggle();
        else if (e.key === "ArrowRight") go(1);
        else if (e.key === "ArrowLeft") go(-1);
        else return;
        e.preventDefault();
      }}
      className="flex min-h-0 flex-1 flex-col gap-3 bg-background [&:fullscreen]:p-4"
    >
      <div className="relative grid h-[min(62dvh,var(--tall))] min-h-0 place-items-center lg:h-auto lg:flex-1" style={{ containerType: "size", "--tall": `${(100 * page.h) / page.w}vw` } as React.CSSProperties}>
        <button type="button" onClick={() => void toggle()} aria-label={plays ? "Pause" : "Play"} className="group relative overflow-hidden rounded-2xl shadow-2xl ring-1 ring-border outline-none focus-visible:ring-[3px] focus-visible:ring-ring" style={{ width: `min(100cqw, ${(100 * page.w) / page.h}cqh)`, aspectRatio: `${page.w} / ${page.h}` }}>
          <canvas ref={canvas} width={page.w} height={page.h} className="block size-full" />
          {!plays && !busy && (
            <span className="absolute inset-0 grid place-items-center bg-black/10"><span className="grid size-20 place-items-center rounded-full bg-black/75 text-white transition group-hover:scale-105 motion-reduce:transition-none">{ended ? <RotateCcw className="size-8" /> : <Play className="size-8 translate-x-0.5 fill-current" />}</span></span>
          )}
        </button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => void toggle()} disabled={busy} aria-label={plays ? "Pause" : "Play"}>{plays ? <Pause className="fill-current" /> : <Play className="fill-current" />}</Button>
        <span className="w-24 shrink-0 text-sm text-muted-foreground tabular-nums">{clock(shown)} / {clock(timed.length)}</span>
        <div className="relative flex h-8 min-w-0 flex-1 items-center">
          <div aria-hidden className="absolute inset-x-0 flex h-1.5 gap-1">
            {timed.scenes.map((s) => (
              <span key={s.id} className="h-full overflow-hidden rounded-full bg-muted-foreground/30" style={{ flex: `${s.to - s.from} 1 0` }}>
                <span className="block h-full bg-video" style={{ width: `${Math.min(1, Math.max(0, (shown - s.from) / (s.to - s.from))) * 100}%` }} />
              </span>
            ))}
          </div>
          <input type="range" aria-label="Place in the video" min={0} max={timed.length || 1} step={0.05} value={Math.min(shown, timed.length)} onChange={(e) => seek(Number(e.target.value))} className="relative w-full cursor-pointer appearance-none bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-video [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-video" />
        </div>
        <Button variant="ghost" size="icon" onClick={() => onSubtitles(!subtitles)} aria-pressed={subtitles} aria-label="Subtitles" title="Subtitles">{subtitles ? <Captions /> : <CaptionsOff />}</Button>
        <Button variant="ghost" size="icon" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} aria-label="Full screen" title="Full screen"><Maximize /></Button>
      </div>
    </div>
  );
}
