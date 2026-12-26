import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DiagramPreview } from "@/components/preview-diagram";
import { productInfo, type ProductId } from "@/lib/products";

const EXTRAS = [
  { id: "cache", name: "Cache", lines: ['cache "Cache" [icon: aws-elasticache]', "api -> cache"] },
  { id: "queue", name: "Queue", lines: ['queue "Emails" [icon: aws-sqs]', "api -> queue"] },
];
const PARTS = ['shop "Shop" [icon: users]', 'api "Checkout API" [icon: aws-ec2]', 'db "Orders" [icon: aws-rds]'];
const ARROWS = ["shop -> api", "api -> db"];

/** What happens by itself, until someone presses a button. */
const TURNS = [["cache"], ["cache", "queue"], ["queue"], []];
const TURN = 2200;

/** One diagram, and the deck and document that show it. Changing it changes all three. */
export function Together() {
  const [on, setOn] = useState<string[]>(TURNS[0]);
  const box = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [inSight, setInSight] = useState(false);
  const [held, setHeld] = useState(false);
  /** Counts the changes. The first drawing is none. */
  const [change, setChange] = useState(0);
  const put = (next: string[]) => {
    setOn(next);
    setChange((n) => n + 1);
  };
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { rootMargin: "-30% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !inSight || held) return;
    const timer = setTimeout(() => put(TURNS[(change + 1) % TURNS.length]), TURN);
    return () => clearTimeout(timer);
  }, [auto, inSight, held, change]);
  /** A wave over each place that follows, one after the other. */
  const follows = (nth: number) => change > 0 && <span key={change} aria-hidden className="follows pointer-events-none absolute inset-0 rounded-2xl" style={{ animationDelay: `${nth * 0.18}s` }} />;
  const added = EXTRAS.filter((e) => on.includes(e.id));
  const text = [...PARTS, ...added.map((e) => e.lines[0]), ...ARROWS, ...added.map((e) => e.lines[1])].join("\n");
  const label = (id: ProductId, file: string) => {
    const app = productInfo(id)!;
    return <figcaption className="mb-4 flex items-center gap-2 font-medium"><app.icon className="size-4.5" aria-hidden /> {app.name}<span className="ml-auto truncate font-mono text-[13px] opacity-80">{file}</span></figcaption>;
  };
  return (
    <div ref={box} className={`grid gap-3 lg:grid-cols-2 ${change ? "building" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <figure className="flex min-w-0 flex-col rounded-2xl bg-arch-field p-5 text-white sm:p-7 lg:row-span-2">
        {label("arch", "checkout.arch")}
        <div className="grid h-64 place-items-center rounded-lg bg-white p-6 sm:h-96 sm:p-8 [&>svg]:h-full"><DiagramPreview bare text={text} /></div>
        <pre className="mt-3 min-h-62 flex-1 overflow-x-auto rounded-lg bg-zinc-950 p-4 font-mono text-[13px] leading-6 text-zinc-300">
          {text.split("\n").map((line) => <span key={line} className={EXTRAS.some((e) => e.lines.includes(line)) ? "newline block w-fit rounded bg-white/15 text-white" : "block"}>{line}</span>)}
        </pre>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {EXTRAS.map((e) => {
            const used = on.includes(e.id);
            return (
              <button key={e.id} type="button" aria-pressed={used} onClick={() => { setAuto(false); put(used ? on.filter((x) => x !== e.id) : [...on, e.id]); }}
                className={`flex h-11 items-center gap-2 rounded-lg px-4 font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-white ${used ? "bg-white text-zinc-950" : "bg-black/25 hover:bg-black/40"}`}>
                {used ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />} {e.name}
              </button>
            );
          })}
        </div>
      </figure>
      <figure className="relative min-w-0 rounded-2xl bg-slides-field p-5 text-white sm:p-7">
        {follows(1)}
        {label("slides", "launch-deck.md")}
        <div className="@container mx-auto max-w-md">
          <div className="flex aspect-video flex-col bg-zinc-950 p-[5cqw] text-zinc-50">
            <p className="font-display text-[5.4cqw] leading-none font-bold">How checkout works</p>
            <div className="mt-[3cqw] grid min-h-0 flex-1 place-items-center rounded-[1.4cqw] bg-white p-[2.5cqw] [&>svg]:h-full"><DiagramPreview bare text={text} /></div>
          </div>
        </div>
      </figure>
      <figure className="relative min-w-0 overflow-hidden rounded-2xl bg-docs-field px-5 pt-5 text-zinc-950 sm:px-7 sm:pt-7">
        {follows(2)}
        {label("docs", "runbook.md")}
        <div className="mx-auto max-w-md bg-white px-8 pt-7 pb-6 text-sm text-zinc-700">
          <p className="mb-3 font-display text-xl font-bold text-zinc-950">On-call runbook</p>
          <p className="mb-4">If orders fail, check the parts in this order.</p>
          <div className="mx-auto h-48 max-w-xs [&>svg]:h-full"><DiagramPreview bare text={text} /></div>
        </div>
      </figure>
    </div>
  );
}
