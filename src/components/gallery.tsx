import { Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { Paged } from "@/components/paged";
import { Preview } from "@/components/still";
import { carry } from "@/lib/drag";
import { LAYOUTS } from "@/layouts";
import type { Settings } from "@/lib/doc";
import { find } from "@/lib/find";

/** All layouts. A click adds one behind the image that is chosen. */
export function Gallery({ settings, onPick }: { settings: Settings; onPick: (example: string) => void }) {
  const [words, setWords] = useState("");
  const asked = useDeferredValue(words.trim());
  const shown = useMemo(() => find(LAYOUTS, asked), [asked]);
  return (
    <div className="flex h-[60dvh] flex-col lg:h-auto lg:min-h-0 lg:flex-1">
      <label className="mx-3 my-3 flex h-10 shrink-0 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="What do you want to show?" aria-label="Find a layout" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Paged count={shown.length} className="px-3 pb-3">
        <ul className="grid grid-cols-2 gap-2.5">
          {shown.map((l) => (
            <li key={l.id}>
              <button type="button" draggable onDragStart={(e) => carry(e, "layout", l.example)} onClick={() => onPick(l.example)} title={l.about.replaceAll("`", "")} className="h-full w-full overflow-hidden rounded-lg border bg-card text-left outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
                <span className="block aspect-square bg-muted"><Preview example={l.example} use={l.id} settings={settings} /></span>
                <span className="block px-2.5 py-2 text-sm font-medium">{l.id}</span>
              </button>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="text-sm text-muted-foreground">Nothing fits that. Try other words.</p>}
      </Paged>
    </div>
  );
}
