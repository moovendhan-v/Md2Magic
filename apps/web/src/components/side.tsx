import { ChevronDown, type LucideIcon, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ReactNode, useState } from "react";

const KEY = "md2magic-side";
function wasFolded() {
  try {
    return localStorage.getItem(KEY) === "folded";
  } catch {
    return false;
  }
}
const button = "flex h-8 items-center justify-center rounded-lg text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** The panel beside a file. It folds to a narrow strip, or to its tabs on a phone, and stays that way for the next file. */
export function Side({ tabs }: { tabs: { id: string; name: string; icon: LucideIcon; body: ReactNode }[] }) {
  const [at, setAt] = useState(tabs[0].id);
  const [folded, setFolded] = useState(wasFolded);
  const fold = (to: boolean) => {
    setFolded(to);
    try {
      localStorage.setItem(KEY, to ? "folded" : "open");
    } catch {} // Private windows may refuse.
  };
  const toggle = folded ? "Show the side panel" : "Hide the side panel";
  return (
    <aside data-unfilmed className={`flex min-h-0 flex-col border-b lg:border-r lg:border-b-0 ${folded ? "lg:w-13" : "lg:w-72"}`}>
      <div className={`flex shrink-0 gap-1 border-b p-2 ${folded ? "lg:flex-col-reverse lg:border-b-0" : ""}`}>
        <div role="tablist" aria-label="Beside the canvas" className={`flex min-w-0 flex-1 gap-1 ${folded ? "lg:flex-col" : ""}`}>
          {tabs.map(({ id, name, icon: Icon }) => (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={!folded && at === id} aria-controls="panel" title={folded ? name : undefined} onClick={() => { setAt(id); if (folded) fold(false); }}
              className={`${button} flex-1 gap-1.5 ${folded ? "lg:flex-none" : ""} ${!folded && at === id && tabs.length > 1 ? "bg-accent" : folded || tabs.length > 1 ? "text-muted-foreground hover:text-foreground" : ""}`}>
              <Icon className="size-4" aria-hidden /> <span className={folded ? "lg:sr-only" : ""}>{name}</span>
            </button>
          ))}
        </div>
        <button type="button" aria-label={toggle} title={toggle} aria-expanded={!folded} aria-controls="panel" onClick={() => fold(!folded)} className={`${button} w-9 shrink-0 text-muted-foreground hover:bg-accent hover:text-foreground`}>
          {folded ? <PanelLeftOpen className="size-4 max-lg:hidden" aria-hidden /> : <PanelLeftClose className="size-4 max-lg:hidden" aria-hidden />}
          <ChevronDown className={`size-4 transition-transform lg:hidden ${folded ? "" : "rotate-180"}`} aria-hidden />
        </button>
      </div>
      <div id="panel" role="tabpanel" aria-labelledby={`tab-${at}`} hidden={folded} className={`min-h-0 flex-1 flex-col max-lg:max-h-72 ${folded ? "" : "flex"}`}>{tabs.find((t) => t.id === at)?.body}</div>
    </aside>
  );
}
