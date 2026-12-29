import { Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDark } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { SLIDES } from "@/lib/ask";
import type { Settings } from "@/lib/film";

/** The slides of md2slides, to choose from. md2slides shows them itself, in a frame, and says what was chosen. */
export function Shelf({ settings, replaces, onPick, onKeep }: { settings: Settings; /** The name of the scene whose slide is to be another one. */ replaces?: string; onPick: (slides: string[]) => void; onKeep: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  const pick = useRef(onPick);
  pick.current = onPick;
  const dark = useDark();
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 25_000);
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== new URL(SLIDES).origin) return;
      if (e.data?.type === "md2magic:ready") setReady(true);
      if (e.data?.type === "md2magic:picked" && Array.isArray(e.data.slides)) pick.current((e.data.slides as { md?: unknown }[]).map((s) => s.md).filter((md): md is string => typeof md === "string"));
    };
    window.addEventListener("message", hear);
    return () => { clearTimeout(timer); window.removeEventListener("message", hear); };
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "md2magic:library", dark, mode: settings.theme, accent: settings.accent }, SLIDES);
  }, [ready, dark, settings.theme, settings.accent]);
  return (
    <div className="flex h-[70dvh] min-h-0 flex-col lg:h-auto lg:flex-1">
      {replaces !== undefined && <p className="flex items-center gap-2 border-b bg-muted/50 px-3 py-1.5 text-sm"><span className="min-w-0 flex-1 truncate">Choose a slide in the place of “{replaces}”</span><Button variant="ghost" size="sm" onClick={onKeep}><X /> Keep it</Button></p>}
      <div className="relative min-h-0 flex-1">
        <iframe ref={frame} src={`${SLIDES}/embed`} title="Slides of md2slides" className={`size-full border-0 ${ready ? "" : "opacity-0"}`} />
        {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground"><span className="flex items-center gap-2">{late ? "md2slides doesn't answer. Are you online?" : <><Loader2 className="size-4 animate-spin" /> Loading the slides</>}</span></p>}
      </div>
    </div>
  );
}
