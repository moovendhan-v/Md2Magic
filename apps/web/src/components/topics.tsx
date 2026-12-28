import { Braces, Database, FileText, ListChecks, type LucideIcon, Network, Presentation, Scale, Search } from "lucide-react";
import { type ReactNode, type RefObject, useContext, useEffect, useRef, useState } from "react";
import { TextLanguage } from "@/components/document-text";
import type { Showing } from "@/components/embed";
import { DECISION } from "@/components/decisions";
import { PartView } from "@/components/file-part";
import { QUIZ } from "@/components/quiz";
import { Input } from "@/components/ui/input";
import { type Canvas, type Change, countOf, decisionsIn, onlyAsks, plain, questionsIn, type Topic } from "@/lib/canvas";
import { inLanguage } from "@/lib/languages";
import { type ProductId, productInfo } from "@/lib/products";
import { isSmooth, useSmooth } from "@/lib/smooth";

export const KINDS: { id: ProductId; icon: LucideIcon; one: string; many: string }[] = [
  { id: "docs", icon: FileText, one: "document", many: "document" },
  { id: "slides", icon: Presentation, one: "slide", many: "slides" },
  { id: "arch", icon: Network, one: "diagram", many: "diagrams" },
  { id: "db", icon: Database, one: "database", many: "databases" },
  { id: "api", icon: Braces, one: "API", many: "APIs" },
];

/** How long a topic is followed after a click on it. */
const FOLLOWED = 6000;

/** Which topic is being read, and going to another one. */
export function useReading(main: RefObject<HTMLElement | null>, canvas: Canvas | null) {
  const [active, setActive] = useState("");
  /** The topic that was clicked. Near the end of a file it can't get to the top, so it stays marked until the person scrolls. */
  const clicked = useRef("");
  const settle = useRef<() => void>(undefined);
  useEffect(() => () => settle.current?.(), []);
  useSmooth(main);

  // The topic that is being read is marked in the list.
  useEffect(() => {
    const root = main.current;
    if (!root || !canvas) return;
    const sections = [...root.querySelectorAll<HTMLElement>("[data-topic]")];
    const mark = () => {
      const top = root.scrollHeight > root.clientHeight ? root.getBoundingClientRect().top : 0;
      const chosen = sections.find((s) => s.dataset.topic === clicked.current);
      const now = chosen ?? sections.findLast((s) => s.getBoundingClientRect().top - top < 140) ?? sections[0];
      setActive(now?.dataset.topic ?? "");
    };
    const free = () => { clicked.current = ""; };
    mark();
    for (const by of ["wheel", "touchmove", "keydown"]) addEventListener(by, free, { passive: true });
    root.addEventListener("scroll", mark, { passive: true });
    addEventListener("scroll", mark, { passive: true });
    return () => {
      for (const by of ["wheel", "touchmove", "keydown"]) removeEventListener(by, free);
      root.removeEventListener("scroll", mark);
      removeEventListener("scroll", mark);
    };
  }, [canvas, main]);
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (canvas && id) document.getElementById(id)?.scrollIntoView();
  }, [canvas === null]); // eslint-disable-line
  useEffect(() => {
    if (canvas) document.title = `${canvas.title} · Md2Magic`;
    return () => { document.title = "Md2Magic"; };
  }, [canvas, main]);

  /** `el`: something in the topic, to go right there. */
  const go = (id: string, el?: HTMLElement) => {
    clicked.current = id;
    setActive(id);
    const topic = document.getElementById(id);
    const to = el ?? topic;
    to?.scrollIntoView({ behavior: isSmooth() ? "smooth" : "auto" });
    // Diagrams that it passes are drawn on the way and move the topic, so it is followed until they are.
    settle.current?.();
    const grown = new ResizeObserver(() => clicked.current === id && to?.scrollIntoView({ behavior: isSmooth() ? "smooth" : "auto" }));
    if (topic?.parentElement) grown.observe(topic.parentElement);
    const timer = setTimeout(() => settle.current?.(), FOLLOWED);
    settle.current = () => {
      grown.disconnect();
      clearTimeout(timer);
    };
    // An address that holds the page itself stays, or it would be gone after a reload.
    if (!location.hash.startsWith("#md=")) history.replaceState(history.state, "", `#${encodeURIComponent(id)}`);
  };
  /** The tour is there. */
  const mark = (id: string) => {
    clicked.current = id;
    setActive(id);
  };
  return { active, go, mark, free: () => { clicked.current = ""; } };
}

export function Chip({ kind: k, count }: { kind: (typeof KINDS)[number]; count: number }) {
  const app = productInfo(k.id)!;
  return <li className="flex h-7 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium"><k.icon className={`size-3.5 ${app.color}`} aria-hidden /> {k.id === "docs" ? "Document" : `${count} ${count === 1 ? k.one : k.many}`}</li>;
}

/** How many questions there are. A video leaves them out. */
export function QuizChip({ topics }: { topics: Topic[] }) {
  const count = questionsIn(topics).length;
  return count > 0 && <li data-unfilmed className="flex h-7 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium"><ListChecks className={`size-3.5 ${QUIZ}`} aria-hidden /> {count} {count === 1 ? "question" : "questions"}</li>;
}

const CHANGE: Record<Change | "removed", [string, string]> = {
  new: ["New", "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"],
  changed: ["Changed", "bg-docs/15 text-docs"],
  removed: ["Removed", "bg-destructive/15 text-destructive"],
};

export function TopicCard({ topic: t, change, was, present, run }: { topic: Topic; change?: Change | "removed"; was?: Topic; present(s: Showing): void; /** Starts the topic, if it is a runbook. */ run?: ReactNode }) {
  const [then, setThen] = useState(false);
  const { lang, dir } = inLanguage(useContext(TextLanguage));
  const changed = change === "changed" && !!was;
  const shown = changed && then ? was! : t;
  return (
    <section id={change === "removed" ? undefined : t.id} data-topic={change === "removed" ? undefined : t.id} data-unfilmed={onlyAsks(t) || undefined} aria-label={t.title} className={`scroll-mt-4 overflow-hidden rounded-2xl border bg-card ${change === "removed" ? "opacity-70" : ""}`}>
      <div dir={dir} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-4 sm:px-6 sm:pt-5">
        <h2 lang={lang} className="min-w-0 text-lg font-semibold tracking-tight text-balance sm:text-xl">{t.title}</h2>
        {change && <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${CHANGE[change][1]}`}>{CHANGE[change][0]}</span>}
        {changed && (
          <div role="group" aria-label="Show this topic" className="ms-auto flex rounded-lg border p-0.5">
            {([[true, "Before"], [false, "After"]] as const).map(([v, name]) => <button key={name} type="button" aria-pressed={then === v} onClick={() => setThen(v)} className={`h-7 rounded-md px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${then === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
          </div>
        )}
        {run}
      </div>
      <div data-parts="" className="space-y-5 px-4 pt-3 pb-5 sm:px-6 sm:pb-6">
        {/* A part that stays the same keeps its frame when only the text around it changes. */}
        {shown.parts.map((p, i) => <PartView key={`${p.kind}${i}`} part={p} place={i} present={present} />)}
      </div>
    </section>
  );
}

export function Topics({ canvas, query, setQuery, active, changes, go, present }: { canvas: Canvas | null; query: string; setQuery(q: string): void; active: string; changes?: Map<string, Change>; go(id: string): void; present(s: Showing): void }) {
  const { lang } = inLanguage(useContext(TextLanguage));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (s: string) => words.every((w) => s.toLowerCase().includes(w));
  const deck = canvas?.topics.length === 1 && canvas.topics[0].parts.length === 1 && canvas.topics[0].parts[0].kind === "slides" ? canvas.topics[0].parts[0] : undefined;
  const topics = canvas?.topics.filter((t) => !words.length || has(`${t.title} ${t.raw}`)) ?? [];
  /** Where a word stands in the text, when it is not in the title. */
  const found = (t: Topic) => {
    if (!words.length || has(t.title)) return "";
    const line = t.raw.split("\n").find((l) => words.some((w) => l.toLowerCase().includes(w))) ?? "";
    return plain(line.replace(/^[\s#>|-]+/, "").replace(/^\[[ x]?\]\s*/i, "")).slice(0, 90);
  };
  const row = "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
  return (
    <>
      <div className="relative shrink-0 p-2 pb-1">
        <Search className="pointer-events-none absolute top-4.5 left-4.5 size-4 text-muted-foreground" aria-hidden />
        <Input type="search" aria-label="Search this file" placeholder="Search this file" className="h-9 pl-9" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && topics[0] && go(topics[0].id)} />
      </div>
      <nav aria-label="Topics" className="relative min-h-0 flex-1 overflow-y-auto p-2">
        {canvas && !topics.length && <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">{words.length ? `Nothing in this file matches “${query}”.` : "There are no topics yet."}</p>}
        {deck ? deck.titles.map((title, i) => has(title) && (
          <button key={i} type="button" onClick={() => present({ app: "slides", name: deck.name, md: deck.md, mode: "present", index: i })} className={`${row} hover:bg-accent/60`}><span className="w-6 shrink-0 text-xs text-muted-foreground tabular-nums">{i + 1}</span><bdi lang={lang} className="min-w-0 truncate">{title}</bdi></button>
        )) : topics.map((t) => {
          const counts = countOf([t]);
          const change = changes?.get(t.id);
          const hit = found(t);
          return (
            <button key={t.id} type="button" aria-current={active === t.id ? "location" : undefined} onClick={() => go(t.id)} className={`${row} ${active === t.id ? "bg-accent font-medium" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"}`}>
              <span className="min-w-0 flex-1"><bdi lang={lang} className="block truncate">{t.title}</bdi>{hit && <span className="block truncate text-xs font-normal text-muted-foreground">{hit}</span>}</span>
              {change && <span className={`size-1.5 shrink-0 rounded-full ${change === "new" ? "bg-emerald-500" : "bg-docs"}`}><span className="sr-only">{CHANGE[change][0]}</span></span>}
              <span className="flex shrink-0 gap-1">{KINDS.map((k) => counts[k.id] > 0 && <k.icon key={k.id} className={`size-3.5 ${productInfo(k.id)!.color}`} aria-label={`has ${k.many}`} />)}{questionsIn([t]).length > 0 && <ListChecks className={`size-3.5 ${QUIZ}`} aria-label="has questions" />}{decisionsIn([t]).length > 0 && <Scale className={`size-3.5 ${DECISION}`} aria-label="has decisions" />}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
