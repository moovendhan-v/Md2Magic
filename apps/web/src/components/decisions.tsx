import { ArrowRight, Scale, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { TextLink } from "@/components/document-text";
import { Line } from "@/components/quiz";
import { Button } from "@/components/ui/button";
import { type Canvas, type Decided, decisionsIn } from "@/lib/canvas";
import { type Adr, type After, boxesOf, boxName, byDate, type Decision, type DecisionBlock, isAbout, replacementOf, sameName, type Status } from "@/lib/decision";
import { isSmooth } from "@/lib/smooth";

/** Its colour, beside those of the apps. */
export const DECISION = "text-cyan-700 dark:text-cyan-400";

const STATUS: Record<Status, [string, string]> = {
  proposed: ["Proposed", "bg-docs/15 text-docs"],
  accepted: ["Accepted", "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"],
  replaced: ["Replaced", "bg-muted text-muted-foreground"],
  rejected: ["Rejected", "bg-destructive/15 text-destructive"],
  deprecated: ["No longer used", "bg-muted text-muted-foreground"],
};
const Badge = ({ status }: { status: Status }) => <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[status][1]}`}>{STATUS[status][0]}</span>;
const Day = ({ date }: { date: string }) => date && <time dateTime={date} className="shrink-0 tabular-nums">{new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })}</time>;
/** It does not count any more. */
const isOver = (d: Decision) => d.status !== "accepted" && d.status !== "proposed";

interface Shared {
  all: Decided[];
  /** Boxes that can be clicked in the diagrams. */
  marks: string[];
  /** Shows the decisions about these boxes, or all of them. */
  pick(names?: string[]): void;
  /** Goes to where a decision stands in the page. */
  show(d: Decided): void;
}
const None: Shared = { all: [], marks: [], pick: () => {}, show: () => {} };
const At = createContext(None);
export const useDecisions = () => useContext(At);

/** Holds the decisions of a file for all that is shown of it. `still`: it is recorded, so nothing in a diagram is marked. */
export function Decisions({ canvas, go, still, children }: { canvas: Canvas | null; go?(topic: string, el?: HTMLElement): void; still?: boolean; children: ReactNode }) {
  const all = useMemo(() => decisionsIn(canvas?.topics ?? []), [canvas]);
  const marks = useMemo(() => (still ? [] : boxesOf(all)), [all, still]);
  const [open, setOpen] = useState<string[] | null>(null);
  /** Where the keyboard was, and where it goes on. */
  const from = useRef<Element>(null);
  const to = useRef<Decided>(null);
  const pick = useCallback((names: string[] = []) => {
    // A frame only names what it was told. Anything else has nothing to show.
    if (names.length && !all.some((d) => isAbout(d.decision, names))) return;
    from.current = document.activeElement;
    setOpen(names);
  }, [all]);
  const show = (d: Decided) => {
    const card = [...document.querySelectorAll<HTMLElement>("[data-decision]")].find((el) => el.dataset.decision === nameOf(d.decision));
    if (!card) return;
    if (go) go(d.topic, card);
    else card.scrollIntoView({ behavior: isSmooth() ? "smooth" : "auto", block: "nearest" });
    card.focus({ preventScroll: true });
  };
  return (
    <At value={{ all, marks, pick, show }}>
      {children}
      <Dialog.Root open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl -translate-1/2 flex-col rounded-2xl border bg-popover text-popover-foreground shadow-2xl outline-none"
            // Not to the first filter, which would look chosen.
            onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (to.current) show(to.current);
              else (from.current as HTMLElement | null)?.focus?.({ preventScroll: true });
              to.current = null;
            }}>
            {open && <Timeline all={all} about={open} setAbout={setOpen} topicOf={(d) => canvas?.topics.find((t) => t.id === d.topic)?.title ?? ""} onShow={(d) => { to.current = d; setOpen(null); }} />}
            <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close the decisions" title="Close (Esc)" className="absolute top-3.5 right-3.5"><X /></Button></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </At>
  );
}
const nameOf = (d: Decision) => `${sameName(d.title)} ${d.date}`;

/** All decisions of the file, the newest first. */
function Timeline({ all, about, setAbout, topicOf, onShow }: { all: Decided[]; about: string[]; setAbout(names: string[]): void; topicOf(d: Decided): string; onShow(d: Decided): void }) {
  const boxes = boxesOf(all);
  const list = byDate(about.length ? all.filter((d) => isAbout(d.decision, about)) : all);
  const root = useRef<HTMLOListElement>(null);
  const chosen = (name: string) => about.some((a) => sameName(a) === sameName(name));
  /** Goes to another one in the list, which may be hidden by the filter. */
  const jump = (d: Decided) => {
    if (!list.includes(d)) setAbout([]);
    requestAnimationFrame(() => {
      const el = [...(root.current?.children ?? [])].find((li) => (li as HTMLElement).dataset.name === nameOf(d.decision)) as HTMLElement | undefined;
      el?.scrollIntoView({ behavior: isSmooth() ? "smooth" : "auto", block: "nearest" });
      el?.focus({ preventScroll: true });
    });
  };
  const chip = (on: boolean) => `h-7 max-w-full truncate rounded-full border px-2.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${on ? "border-transparent bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"}`;
  return (
    <>
      <div className="border-b px-5 pt-4 pb-4 sm:px-6">
        <div className="flex h-7 items-center gap-2 pr-9">
          <Scale className={`size-4.5 shrink-0 ${DECISION}`} aria-hidden />
          <Dialog.Title className="min-w-0 truncate font-display font-bold tracking-tight">{about.length ? `Decisions about ${boxName(about[0])}` : "Decisions"}</Dialog.Title>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{about.length ? `${list.length} of ${all.length}` : all.length}</span>
        </div>
        {boxes.length > 0 && all.length > 1 && (
          <div role="group" aria-label="Only those about" className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={!about.length} onClick={() => setAbout([])} className={chip(!about.length)}>All</button>
            {boxes.map((b) => <button key={b} type="button" aria-pressed={chosen(b)} onClick={() => setAbout([b])} className={chip(chosen(b))}>{boxName(b)}</button>)}
          </div>
        )}
      </div>
      <ol ref={root} aria-label="Decisions, the newest first" className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6">
        {list.map((d, i) => (
          <li key={i} data-name={nameOf(d.decision)} tabIndex={-1} className="relative rounded-md pb-6 pl-6 outline-none last:pb-0 focus-visible:ring-3 focus-visible:ring-ring/50">
            {i + 1 < list.length && <span aria-hidden className="absolute top-3 -bottom-2 left-[5px] w-px bg-border" />}
            <span aria-hidden className={`absolute top-1.5 left-0 size-[11px] rounded-full border-2 ${isOver(d.decision) ? "border-muted-foreground/50 bg-popover" : "border-cyan-700 bg-cyan-700 dark:border-cyan-400 dark:bg-cyan-400"}`} />
            <Body d={d.decision} all={all} onAfter={jump} />
            {topicOf(d) && <button type="button" onClick={() => onShow(d)} className="mt-2 inline-flex max-w-full items-center gap-1 rounded text-left text-xs text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"><span className="truncate">In “{topicOf(d)}”</span><ArrowRight className="size-3 shrink-0" aria-hidden /></button>}
          </li>
        ))}
      </ol>
    </>
  );
}

/** Its title, what is said about it, and what came after it. In an example, paragraphs would get the spaces of a document. */
function Body({ d, all, onAfter }: { d: Decision; all: Decided[]; onAfter(d: Decided): void }) {
  const after = replacementOf(d, all);
  const over = isOver(d);
  const rows: [string, ReactNode][] = [];
  if (d.why) rows.push(["Why", <Line text={d.why} />]);
  if (d.instead.length) rows.push(["Instead of", <Line text={d.instead.join(d.instead.some((i) => /[,;:]/.test(i)) ? "; " : ", ")} />]);
  if (d.but) rows.push(["But", <Line text={d.but} />]);
  if (d.about.length) rows.push(["About", d.about.map(boxName).join(", ")]);
  return (
    <div className="wrap-anywhere">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground"><Badge status={d.status} /><Day date={d.date} /></div>
      <div className={`mt-1.5 text-pretty ${over ? "text-muted-foreground" : "font-semibold"}`}>{d.title ? <Line text={d.title} /> : "A decision without a title"}</div>
      {d.by && <div className="mt-1 text-sm text-muted-foreground">Replaced by {after ? <button type="button" onClick={() => onAfter(after)} className="rounded text-left font-medium text-foreground underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><Line text={after.decision.title} /></button> : <Next by={d.by} />}</div>}
      {rows.length > 0 && (
        <dl className={`mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[5.5rem_minmax(0,1fr)] ${over ? "text-muted-foreground" : ""}`}>
          {rows.map(([name, text]) => <div key={name} className="contents"><dt className="text-muted-foreground max-sm:-mb-1.5 max-sm:text-xs">{name}</dt><dd>{text}</dd></div>)}
        </dl>
      )}
    </div>
  );
}
const Next = ({ by }: { by: After }) => (by.href ? <span className="[&_a]:underline [&_a]:underline-offset-3"><TextLink href={by.href}>{by.title}</TextLink></span> : <Line text={by.title} />);

/** A decision in its topic. */
export function DecisionCard({ block: { decision: d, hints }, place }: { block: DecisionBlock; place?: number }) {
  const { all, show } = useDecisions();
  return (
    <section data-part={place} data-decision={nameOf(d)} tabIndex={-1} aria-label={`Decision: ${d.title}`} className={`scroll-mt-4 overflow-hidden rounded-xl border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${isOver(d) ? "border-dashed" : ""}`}>
      <div className="flex h-10 items-center gap-2 border-b bg-muted/40 px-3 text-xs text-muted-foreground"><Scale className={`size-3.5 shrink-0 ${DECISION}`} aria-hidden /> Decision</div>
      <div className="max-w-3xl space-y-4 p-4">
        {(d.title || d.why) && <Body d={d} all={all} onAfter={show} />}
        {hints.length > 0 && (
          <div role="note" data-unfilmed className="rounded-xl border border-dashed border-docs/60 bg-docs/10 px-3.5 py-3 text-sm wrap-anywhere">
            <div className="font-medium">Not all of this decision can be read.</div>
            {hints.map((h) => <div key={h} className="mt-0.5 text-muted-foreground">{h}</div>)}
          </div>
        )}
      </div>
    </section>
  );
}

/** How many decisions there are. It opens all of them. */
export function DecisionChip() {
  const { all, pick } = useDecisions();
  return all.length > 0 && <li><button type="button" title="Show all decisions, the newest first" onClick={() => pick()} className="flex h-7 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"><Scale className={`size-3.5 ${DECISION}`} aria-hidden /> {all.length} {all.length === 1 ? "decision" : "decisions"} <ArrowRight data-unfilmed className="size-3 text-muted-foreground" aria-hidden /></button></li>;
}

/** Below the title of a file that is one decision ("ADR"). */
export function AdrHead({ adr }: { adr?: Adr }) {
  if (!adr || (!adr.status && !adr.date)) return null;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><Scale className={`size-3.5 ${DECISION}`} aria-hidden /> Decision</span>
      {adr.status && <Badge status={adr.status} />}
      <Day date={adr.date} />
      {adr.by && <span>Replaced by <Next by={adr.by} /></span>}
    </p>
  );
}
