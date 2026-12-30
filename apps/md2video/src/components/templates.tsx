import { templatesFor } from "@/lib/templates";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Still, useReady } from "@/components/still";
import { Window } from "@/components/window";
import type { Film } from "@/lib/film";

/** Three vertical scenes fit side by side. For other formats, show a scene beyond the title.
 * Keep diagrams and linked media out of the preview so browsing needs no other services. */
function Cover({ film }: { film: Film }) {
  const preview = useMemo(() => {
    const scenes = film.scenes.filter((s) => !s.block && !s.media && !s.ref && !s.extras?.some((e) => e.kind === "picture"));
    const start = film.settings.format !== "tall" && scenes.length > 1 && scenes[0].use === "title" ? 1 : 0;
    return { ...film, scenes: film.settings.format === "tall" ? scenes.slice(0, 3) : scenes.slice(start, start + 1) };
  }, [film]);
  const ready = useReady(preview);
  return (
    <span className="flex aspect-video w-full items-center justify-center gap-1 overflow-hidden bg-muted">
      {preview.scenes.map((scene, i) => <Still key={scene.id} ready={ready} scene={i} className="max-h-full min-w-0" />)}
    </span>
  );
}

export function Templates({ onPick, onClose }: { onPick: (md: string) => void; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const shown = templatesFor(search);
  return (
    <Window title="Film templates" onClose={onClose} wide>
      <label className="flex h-10 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Describe the problem, genre or format" aria-label="Find a film" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <p className="my-3 text-sm text-muted-foreground">Choose a template to replace your script. Undo brings it back.</p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {shown.map(({ id, md, genre, film, about }) => (
          <li key={id} className="min-w-0">
            <button type="button" onClick={() => onPick(md)} className="flex h-full w-full flex-col overflow-hidden rounded-lg border bg-card text-left outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
              <Cover film={film} />
              <span className="block px-3 pt-2 text-xs font-medium text-video">{genre}</span>
              <span className="block px-3 text-sm font-medium">{film.title}</span>
              <span className="block px-3 py-1 text-xs leading-relaxed text-muted-foreground">{about}</span>
              <span className="mt-auto block px-3 pb-2 text-xs text-muted-foreground">{film.scenes.length} scenes · {film.settings.format}</span>
            </button>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="text-sm text-muted-foreground">No films found. Try another search.</p>}
    </Window>
  );
}
