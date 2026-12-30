import { Plus } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Preview } from "@/components/gallery";
import { Paged } from "@/components/paged";
import type { Settings } from "@/lib/film";
import type { Insert } from "@/lib/insert";

/** Only what is seen is drawn. */
export function Near({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { rootMargin: "120px" });
    seen.observe(el.current!);
    return () => seen.disconnect();
  }, []);
  return <div ref={el} className="aspect-video bg-muted/50">{near && children}</div>;
}

/** What can be put into an empty line, with pictures of what it becomes. */
export function InsertMenu({ families, only, onOnly, title, options, anchor, moment, settings, active, onActive, onPick, onClose }: {
  /** The kinds of things there are, for buttons that narrow the list. */ families: string[]; only: string; onOnly: (family: string) => void; title: string; options: Insert[]; anchor: () => DOMRect | undefined; moment: unknown; settings: Settings; active: number; onActive: (i: number) => void; onPick: (o: Insert) => void; onClose: () => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<React.CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    const put = () => {
      const at = anchor();
      if (!at) return;
      const [below, above] = [innerHeight - at.bottom - 16, at.top - 16];
      const width = Math.min(560, innerWidth - 16);
      const down = below >= 320 || below >= above;
      setPlace({ width, left: Math.max(8, Math.min(at.left, innerWidth - width - 8)), maxHeight: Math.min(520, Math.max(160, down ? below : above)), ...(down ? { top: at.bottom + 6 } : { bottom: innerHeight - at.top + 6 }) });
    };
    put();
    window.addEventListener("resize", put);
    window.addEventListener("scroll", put, true);
    return () => { window.removeEventListener("resize", put); window.removeEventListener("scroll", put, true); };
  }, [anchor, moment]);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!el.current?.contains(e.target as Node)) onClose(); };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [onClose]);
  // The mouse is on what it chooses already. Only the keys have to scroll.
  const byMouse = useRef(false);
  useEffect(() => {
    if (!byMouse.current) el.current?.querySelector(`[data-option="${active}"]`)?.scrollIntoView({ block: "nearest" });
    byMouse.current = false;
  }, [active]);
  const groups = [...new Set(options.map((o) => o.group))];
  return createPortal(
    <div
      ref={el} role="dialog" aria-label={title} style={place}
      // The cursor stays in the text.
      onPointerDown={(e) => e.preventDefault()}
      className="fixed z-50 flex flex-col overflow-hidden rounded-xl border bg-popover text-sm text-popover-foreground shadow-2xl"
    >
      <p className="flex shrink-0 items-center justify-between gap-3 px-3 pt-2.5 pb-1.5 text-xs text-muted-foreground"><span className="font-medium">{title}</span><span className="max-sm:hidden">Go on typing to find something</span></p>
      {families.length > 1 && (
        <div role="group" aria-label="Kind" className="flex shrink-0 gap-1 overflow-x-auto px-2 pb-1.5 [scrollbar-width:none]">
          {["", ...families].map((f) => <button key={f} type="button" aria-pressed={only === f} onClick={() => onOnly(f)} className={`h-7 shrink-0 rounded-full border px-2.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${only === f ? "border-field bg-field text-white" : "text-muted-foreground hover:text-foreground"}`}>{f || "All"}</button>)}
        </div>
      )}
      <Paged key={options.map((o) => o.value).join()} count={options.length} className="px-2 pb-2">
        {groups.map((g) => (
          <section key={g ?? ""} aria-label={g}>
            {g && <p className="px-1 pt-2 pb-1.5 text-xs font-semibold">{g}</p>}
            <ul className="grid grid-cols-2 gap-2 p-0.5 sm:grid-cols-3">{options.map((o, i) => o.group === g && (
              <li key={o.value} className={o.example ? "min-w-0" : "col-span-full -my-0.5"}>
                <button type="button" data-option={i} title={o.about} onClick={() => onPick(o)} onPointerMove={() => { if (i !== active) { byMouse.current = true; onActive(i); } }} className={`w-full overflow-hidden rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${o.example ? `h-full border ${i === active ? "border-video ring-1 ring-video" : ""}` : `flex items-center gap-2.5 px-2 py-1.5 ${i === active ? "bg-muted" : ""}`}`}>
                  {o.example ? <Near><Preview example={o.example} use={o.use} settings={settings} /></Near> : <Plus className="size-4 shrink-0 text-muted-foreground" />}
                  <span className={`block min-w-0 ${o.example ? "px-2 py-1.5" : ""}`}><span className="block font-medium">{o.name ?? o.value}</span><span className="block truncate text-xs text-muted-foreground">{o.about}</span></span>
                </button>
              </li>
            ))}</ul>
          </section>
        ))}
      </Paged>
    </div>,
    document.body,
  );
}
