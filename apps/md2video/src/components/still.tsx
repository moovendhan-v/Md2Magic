import { useEffect, useRef, useState } from "react";
import { picturesOf } from "@/lib/ask";
import { PAGES } from "@/lib/draw";
import { iconNames, type Film } from "@/lib/film";
import { iconsFor } from "@/lib/icons";
import { paint, type Ready } from "@/lib/paint";
import { timeFilm } from "@/lib/time";

/** All that a film needs to be drawn, with a guess for the voice. */
export function useReady(film: Film): Ready | undefined {
  const [ready, setReady] = useState<Ready>();
  useEffect(() => {
    let gone = false;
    const timed = timeFilm(film);
    setReady({ timed, icons: {}, drawn: new Map() });
    void Promise.all([iconsFor(iconNames(film)), picturesOf(film)]).then(([icons, p]) => gone || setReady({ timed, icons, drawn: p.drawn, media: p.media }), () => {});
    return () => void (gone = true);
  }, [film]);
  return ready;
}
/** The end of a scene as a small picture, which moves while someone points at it. */
export function Still({ ready, scene = 0, className = "max-h-80" }: { ready?: Ready; scene?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plays, setPlays] = useState(false);
  const { w, h } = PAGES[ready?.timed.film.settings.format ?? "wide"];
  useEffect(() => {
    const c = canvas.current?.getContext("2d", { alpha: false });
    const s = ready?.timed.scenes[scene];
    if (!c || !ready || !s) return;
    const draw = (t: number) => {
      c.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
      paint(c, ready, s.from + t, false);
    };
    // The next scene begins to come in at the end of this one.
    const long = s.to - s.from - 0.05;
    if (!plays) return draw(Math.max(0, long - 0.85));
    let frame = 0;
    const zero = performance.now();
    const step = () => {
      draw(((performance.now() - zero) / 1000) % long);
      frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [ready, plays, scene, w, h]);
  return <canvas ref={canvas} width={w / 3} height={h / 3} onPointerEnter={() => setPlays(!matchMedia("(prefers-reduced-motion: reduce)").matches)} onPointerLeave={() => setPlays(false)} className={`block h-auto w-full object-contain ${className}`} aria-hidden />;
}
