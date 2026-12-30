import { useEffect, useRef, useState } from "react";
import { PAGES } from "@/lib/draw";
import type { Film } from "@/lib/film";
import { fontsReady, paint, type Ready } from "@/lib/paint";
import { useReady } from "@/components/still";

/** A film without sound that begins again after its end, drawn here and now. It waits while nobody sees it. */
export function Live({ film, label }: { film: Film; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ready = useReady(film);
  // The first scene begins once its diagram is there, and after a change the film goes on from where it is.
  const whole = !!ready && film.scenes.every((s) => !s.block || ready.drawn.has(s.id));
  const [last, setLast] = useState<Ready>();
  useEffect(() => { if (whole) setLast(ready); }, [ready, whole]);
  const [seen, setSeen] = useState(false);
  const at = useRef(0);
  useEffect(() => {
    void fontsReady();
    const watch = new IntersectionObserver((e) => setSeen(e.at(-1)!.isIntersecting));
    if (canvas.current) watch.observe(canvas.current);
    return () => watch.disconnect();
  }, []);
  const { w, h } = PAGES[film.settings.format];
  useEffect(() => {
    const c = canvas.current?.getContext("2d", { alpha: false });
    if (!c || !last) return;
    const draw = (t: number) => {
      c.setTransform(2 / 3, 0, 0, 2 / 3, 0, 0);
      paint(c, last, t, true);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return draw(Math.max(0, last.timed.length - 0.9));
    if (at.current > last.timed.length) at.current = 0;
    draw(at.current);
    if (!seen) return;
    let frame = 0;
    let before = performance.now();
    const step = (now: number) => {
      at.current = (at.current + Math.min(0.1, Math.max(0, now - before) / 1000)) % last.timed.length;
      before = now;
      draw(at.current);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [last, seen, w, h]);
  return <canvas ref={canvas} width={(w * 2) / 3} height={(h * 2) / 3} role="img" aria-label={label} className="block h-auto w-full rounded-xl bg-zinc-950" style={{ aspectRatio: `${w} / ${h}` }} />;
}
