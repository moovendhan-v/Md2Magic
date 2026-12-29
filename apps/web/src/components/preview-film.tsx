import { Circle, FlaskConical, GitPullRequest, type LucideIcon, Pause, Pencil, Play, Rocket, ShieldCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";

const ICONS: Record<string, LucideIcon> = { pencil: Pencil, "git-pull-request": GitPullRequest, "flask-conical": FlaskConical, rocket: Rocket, users: Users, "shield-check": ShieldCheck };
const plain = (s: string) => s.replace(/\*\*|`/g, "").trim();

/** One scene with steps. Each `@say` brings the next step, as in the film. Sizes are in cqw, so it looks the same at any width. */
export function FilmPreview({ text }: { text: string }) {
  const lines = text.split("\n");
  const title = plain(lines.find((l) => /^#+\s/.test(l))?.replace(/^#+\s+/, "") ?? "");
  const steps = lines.filter((l) => /^\d+\.\s/.test(l)).slice(0, 5).map((l) => {
    const [, icon, name, note = ""] = /^\d+\.\s+(?::([\w-]+):)?\s*([^:]*)(?::(.*))?$/.exec(l) ?? [];
    return { Icon: ICONS[icon] ?? Circle, name: plain(name ?? ""), note: plain(note) };
  });
  const says = lines.filter((l) => l.startsWith("@say ")).map((l) => plain(l.slice(5)));
  const total = Math.max(steps.length, says.length, 1);
  const [said, setSaid] = useState(total);
  const playing = said < total;
  const shown = Math.min(said, total);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setSaid((n) => n + 1), 1300);
    return () => clearTimeout(timer);
  }, [playing, said]);
  return (
    <div className="@container mx-auto w-full max-w-3xl overflow-hidden rounded-xl bg-zinc-950 text-zinc-50 shadow-[0_24px_48px_-12px_rgb(0_0_0/.45)]">
      <div className="flex aspect-video flex-col px-[5cqw] pt-[5cqw] pb-[3cqw]">
        <p className="font-display text-[5cqw] leading-[1.1] font-extrabold tracking-tight">{title}</p>
        <div data-build="blocks" className="grid flex-1 content-center gap-[2cqw]" style={{ gridTemplateColumns: `repeat(${Math.max(steps.length, 1)}, minmax(0, 1fr))` }}>
          {steps.map((s, i) => {
            const now = i === Math.min(shown, steps.length) - 1;
            return (
              <div key={i}>
                <div className={`transition-opacity duration-500 ${i < shown ? "" : "opacity-15"}`}>
                  <span className={`grid size-[9cqw] place-items-center rounded-[2cqw] transition-colors duration-500 ${now ? "bg-video-field text-white" : "bg-zinc-800 text-rose-300"}`}><s.Icon className="size-[4.4cqw]" aria-hidden /></span>
                  <p className="mt-[1.8cqw] text-[3cqw] leading-tight font-semibold">{s.name}</p>
                  <p className="mt-[.6cqw] text-[2.3cqw] leading-snug text-zinc-300">{s.note}</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="min-h-[1.4em] text-center text-[2.8cqw] leading-snug font-medium" aria-live="polite">{says[Math.min(shown, says.length) - 1]}</p>
      </div>
      <div className="flex items-center gap-3 border-t border-zinc-800 px-3 py-2">
        <button type="button" onClick={() => setSaid(playing ? total : 0)} aria-label={playing ? "Stop the scene" : "Play the scene"} className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-white">{playing ? <Pause className="size-4 fill-current" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}</button>
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800"><span className="block h-full origin-left rounded-full bg-rose-400 transition-transform duration-500" style={{ transform: `scaleX(${shown / total})` }} /></span>
      </div>
    </div>
  );
}
