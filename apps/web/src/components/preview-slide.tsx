import { Clock, Code, Globe, Heart, type LucideIcon, Rocket, ShieldCheck, Sparkles, Star, Users, Zap } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { lightning: Zap, "shield-check": ShieldCheck, code: Code, rocket: Rocket, users: Users, star: Star, clock: Clock, globe: Globe, heart: Heart };

export const slidesOf = (text: string) => text.split(/^---\s*$/m);

const plain = (s: string) => s.replace(/\*\*|`/g, "");

/** One slide. Sizes are in cqw, so it looks the same at any width, like a real slide. */
export function SlidePreview({ text }: { text: string }) {
  const parts: { kind: "eyebrow" | "title" | "bullet" | "text"; text: string }[] = [];
  const cards: string[][] = [];
  let inCards = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith(":::")) inCards = /^:::\s*cards/.test(line);
    else if (!line) continue;
    else if (inCards) cards.push(line.replace(/^-\s*/, "").split("|").map((c) => plain(c.trim())));
    else if (line.startsWith("^")) parts.push({ kind: "eyebrow", text: plain(line.slice(1).trim()) });
    else if (/^#+\s/.test(line)) parts.push({ kind: "title", text: plain(line.replace(/^#+\s+/, "")) });
    else if (/^[-*]\s/.test(line)) parts.push({ kind: "bullet", text: plain(line.slice(2)) });
    else parts.push({ kind: "text", text: plain(line) });
  }
  return (
    <div className="@container mx-auto w-full max-w-3xl shadow-[0_24px_48px_-12px_rgb(0_0_0/.45)]">
      <div data-build="blocks" className="flex aspect-video flex-col justify-center overflow-hidden bg-zinc-950 px-[7cqw] py-[4cqw] text-zinc-50">
        {parts.map((p, i) =>
          p.kind === "eyebrow" ? <p key={i} className="text-[2.4cqw] font-medium text-blue-400">{p.text}</p>
          : p.kind === "title" ? <p key={i} className="mb-[2cqw] font-display text-[6cqw] leading-[1.1] font-bold">{p.text}</p>
          : p.kind === "bullet" ? <p key={i} className="mt-[1.6cqw] flex items-baseline gap-[2cqw] text-[3.2cqw] leading-snug"><span className="size-[1.1cqw] shrink-0 -translate-y-[.4cqw] rounded-full bg-blue-400" />{p.text}</p>
          : <p key={i} className="mt-[1cqw] text-[2.8cqw] text-zinc-300">{p.text}</p>,
        )}
        {cards.length > 0 && (
          <div data-build="blocks" className="mt-[2.5cqw] grid gap-[2cqw]" style={{ gridTemplateColumns: `repeat(${Math.min(cards.length, 3)}, minmax(0, 1fr))` }}>
            {cards.map(([icon, title, note], i) => {
              const Icon = ICONS[icon] ?? Sparkles;
              return (
                <div key={i} className="rounded-[1.4cqw] bg-zinc-800 p-[2.6cqw]">
                  <Icon className="size-[4cqw] text-blue-400" aria-hidden />
                  <p className="mt-[1.6cqw] text-[2.9cqw] leading-tight font-semibold">{title}</p>
                  <p className="mt-[.4cqw] text-[2.3cqw] leading-snug text-zinc-300">{note}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
