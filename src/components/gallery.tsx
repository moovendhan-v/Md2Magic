import { Search } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { Window } from "@/components/window";
import { picturesOf, type Drawn } from "@/lib/ask";
import { PAGES } from "@/lib/draw";
import { readFilm, type Settings } from "@/lib/film";
import { find } from "@/lib/find";
import { iconsFor, type Icons } from "@/lib/icons";
import type { Meaning } from "@/lib/meaning";
import { paint, type Ready } from "@/lib/paint";
import { meaningModel } from "@/lib/search";
import { setSetting } from "@/lib/setting";
import { timeFilm } from "@/lib/time";

type One = (typeof ANIMATIONS)[number];

/** A small picture of an animation, which moves while someone points at it. */
function Preview({ of, settings }: { of: One; settings: Settings }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plays, setPlays] = useState(false);
  const [ready, setReady] = useState<Ready>();
  useEffect(() => {
    let gone = false;
    let md = of.example;
    for (const [k, v] of [["credit", "false"], ["theme", settings.theme], ["accent", settings.accent]]) md = setSetting(md, k, v);
    const film = readFilm(md);
    // Alone in its film it is the first scene, for which a title would be chosen.
    if (film.scenes[0]) film.scenes[0].use ??= of.id;
    const timed = timeFilm(film);
    const show = (icons: Icons, drawn: Map<number, Drawn>) => gone || setReady({ timed, icons, drawn });
    show({}, new Map());
    void Promise.all([iconsFor(film.scenes.flatMap((s) => [...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])].flatMap((i) => i.icon ?? []))), picturesOf(film)]).then(([icons, p]) => show(icons, p.drawn), () => {});
    return () => void (gone = true);
  }, [of, settings.theme, settings.accent]);
  useEffect(() => {
    const c = canvas.current?.getContext("2d", { alpha: false });
    if (!c || !ready) return;
    const draw = (t: number) => {
      c.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
      paint(c, ready, t, false);
    };
    if (!plays) return draw(Math.max(0, ready.timed.length - 0.9));
    let frame = 0;
    const zero = performance.now();
    const step = () => {
      draw(((performance.now() - zero) / 1000) % ready.timed.length);
      frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [ready, plays]);
  const { w, h } = PAGES.wide;
  return <canvas ref={canvas} width={w / 3} height={h / 3} onPointerEnter={() => setPlays(!matchMedia("(prefers-reduced-motion: reduce)").matches)} onPointerLeave={() => setPlays(false)} className="block aspect-video w-full" aria-hidden />;
}

export function Gallery({ settings, onPick, onClose }: { settings: Settings; onPick: (example: string) => void; onClose: () => void }) {
  const [words, setWords] = useState("");
  const asked = useDeferredValue(words.trim());
  const [meaning, setMeaning] = useState<Meaning>();
  useEffect(() => {
    // Without it, the search goes by words.
    if (asked) void meaningModel().then((m) => setMeaning(() => m), () => {});
  }, [asked]);
  const shown = useMemo(() => {
    const all = ANIMATIONS.filter((a) => a.example);
    if (!asked) return all;
    const found = find(all, asked, meaning);
    return found.filter((f) => f.score > 0 && f.score >= found[0].score * 0.55).slice(0, 9).map((f) => f.item);
  }, [asked, meaning]);
  return (
    <Window title="Animations" wide onClose={onClose}>
      <label className="mb-5 flex h-11 items-center gap-2 rounded-xl border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 text-muted-foreground" />
        <input autoFocus type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="What do you want to show? Such as: how our system changed" aria-label="Find an animation" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => onPick(a.example)} className="group h-full w-full overflow-hidden rounded-xl border bg-card text-left outline-none transition hover:border-video focus-visible:ring-2 focus-visible:ring-ring">
              <Preview of={a} settings={settings} />
              <span className="block p-3">
                <span className="flex items-center justify-between gap-2 font-semibold">{a.id}<span className="text-xs font-normal text-muted-foreground group-hover:text-foreground">Add to the film</span></span>
                <span className="mt-1 block text-sm text-muted-foreground">{a.about.replaceAll("`", "")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="text-sm text-muted-foreground">Nothing fits that. Try other words.</p>}
    </Window>
  );
}
