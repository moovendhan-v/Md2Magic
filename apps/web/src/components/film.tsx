import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loadFilm } from "@/lib/film";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A short recording without sound that plays while it is in sight. It loads only then, and a click stops it. */
export function Film({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [stopped, setStopped] = useState(still);
  const [inSight, setInSight] = useState(false);
  const [came, setCame] = useState(still);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => {
      // The newest one: a busy page gets several at once.
      const e = seen.at(-1)!;
      setInSight(e.isIntersecting);
      if (e.isIntersecting) setCame(true);
    }, { threshold: 0.35 });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const [url, setUrl] = useState<string>();
  const wanted = came && !stopped;
  useEffect(() => {
    if (!wanted || url) return;
    const load = new AbortController();
    // Without the film, its picture stays.
    loadFilm(src, load.signal).then((u) => (load.signal.aborted ? URL.revokeObjectURL(u) : setUrl(u)), () => {});
    return () => load.abort();
  }, [wanted, url, src]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const plays = inSight && !stopped && !!url;
  useEffect(() => {
    // Some browsers refuse to play by themselves, such as when they save power. Then the button stays.
    if (plays) void film.current?.play().catch((err: Error) => err.name === "NotAllowedError" && setStopped(true));
    else film.current?.pause();
  }, [plays]);
  return (
    <div ref={box} className="[perspective:1400px]">
      <div className={`group relative overflow-hidden rounded-xl border transition-all duration-1000 ease-[cubic-bezier(.2,1.1,.4,1)] motion-reduce:transition-none ${came ? "" : "translate-y-10 scale-95 rotate-x-12 opacity-0"}`}>
        <video ref={film} src={url} poster={poster} aria-label={alt} width={1440} height={840} muted loop playsInline preload="none" className="block h-auto w-full" />
        <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? "Play the recording" : "Stop the recording"} className="absolute inset-0 grid place-items-end p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset">
          <span className={`grid size-10 place-items-center rounded-full bg-white text-zinc-950 shadow-lg transition-opacity ${stopped ? "" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100"}`}>{stopped ? <Play className="size-4 translate-x-px fill-current" /> : <Pause className="size-4 fill-current" />}</span>
        </button>
      </div>
    </div>
  );
}
