import { Search } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { Paged } from "@/components/paged";
import { Still, useReady } from "@/components/still";
import { EFFECT } from "@/components/timeline";
import { readFilm, type Settings } from "@/lib/film";
import { find } from "@/lib/find";
import type { Meaning } from "@/lib/meaning";
import { colorOf } from "@/lib/kinds";
import { meaningModel } from "@/lib/search";
import { setSetting } from "@/lib/setting";

/** An example as a small picture that moves while someone points at it. */
export function Preview({ example, use, settings }: { example: string; use?: string; settings: Settings }) {
  const film = useMemo(() => {
    let md = example;
    for (const [k, v] of [["credit", "false"], ["theme", settings.theme], ["accent", settings.accent]]) md = setSetting(md, k, v);
    const film = readFilm(md);
    // Alone in its film it is the first scene, for which a title would be chosen.
    if (film.scenes[0]) film.scenes[0].use ??= use;
    return film;
  }, [example, use, settings.theme, settings.accent]);
  return <div className="aspect-video"><Still ready={useReady(film)} /></div>;
}

/** All animations. A click adds one behind the scene that is chosen, and one can be dragged to the timeline. */
export function Gallery({ settings, onPick }: { settings: Settings; onPick: (example: string) => void }) {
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
    <div className="flex h-[60dvh] flex-col lg:h-auto lg:min-h-0 lg:flex-1" style={{ containerType: "inline-size" }}>
      <label className="mx-3 mt-3 flex shrink-0 h-10 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="What do you want to show?" aria-label="Find an animation" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <p className="mx-3 my-2 shrink-0 text-xs text-muted-foreground">Click to add it behind the chosen scene, or drag it to the timeline: between two scenes, or onto one.</p>
      <Paged count={shown.length} className="px-3 pb-3">
      <ul className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-3">
        {shown.map((a) => (
          <li key={a.id}>
            <button
              type="button" draggable onClick={() => onPick(a.example)} title={a.about.replaceAll("`", "")}
              onDragStart={(e) => { e.dataTransfer.setData(EFFECT, a.id); e.dataTransfer.effectAllowed = "copy"; }}
              className="h-full w-full overflow-hidden rounded-lg border bg-card text-left outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Preview example={a.example} use={a.id} settings={settings} />
              <span className="flex items-center gap-2 px-2.5 py-2 text-sm font-medium"><i className="size-2.5 shrink-0 rounded-full" style={{ background: colorOf(a.id) }} />{a.id}</span>
            </button>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="text-sm text-muted-foreground">Nothing fits that. Try other words.</p>}
      </Paged>
    </div>
  );
}
