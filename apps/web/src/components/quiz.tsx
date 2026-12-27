import { ArrowRight, Check, ListChecks, RotateCcw, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { TextLanguage } from "@/components/document-text";
import { Button } from "@/components/ui/button";
import { type Canvas, onlyAsks, questionsIn } from "@/lib/canvas";
import { inlineOf, isRight, type Question, type Quiz } from "@/lib/quiz";
import { inLanguage } from "@/lib/languages";
import { isSmooth } from "@/lib/smooth";

/** Its colour, beside those of the apps. */
export const QUIZ = "text-emerald-600 dark:text-emerald-400";

/** Text of the file, in its own language. The words around it are English. */
export const Line = ({ text }: { text: string }) => <span {...inLanguage(useContext(TextLanguage))}>{inlineOf(text).map(({ as, text: t }, i) => (as === "code" ? <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[.87em]">{t}</code> : as === "strong" ? <strong key={i} className="font-semibold">{t}</strong> : as === "em" ? <em key={i}>{t}</em> : t))}</span>;

/**
 * One question after the other. It says at once whether an answer is right. What was chosen stays in this page, and is
 * gone with it. `end` is what comes below the result; without it, a single question has no result of its own.
 */
function Run({ questions, end }: { questions: Question[]; end?(missed: number[], again: () => void): ReactNode }) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const id = useId();
  const ask = useRef<HTMLParagraphElement>(null);
  const said = useRef<HTMLDivElement>(null);
  /** Nothing takes the focus before someone has answered. */
  const begun = useRef(false);
  // Keyboards and screen readers go along: to what was said about the answer, and to the next question.
  useEffect(() => {
    if (begun.current) (answered ? said : ask).current?.focus();
  }, [at, answered]);

  const q = questions[at] as Question | undefined;
  const again = () => {
    setAt(0);
    setChosen([]);
    setAnswered(false);
    setMissed([]);
  };
  if (!q) {
    const right = questions.length - missed.length;
    return (
      <div>
        <p ref={ask} tabIndex={-1} className="font-display text-xl font-bold tracking-tight outline-none">{right} of {questions.length} right</p>
        {end ? end(missed, again) : <Button variant="outline" className="mt-4" onClick={again}><RotateCcw /> Try again</Button>}
      </div>
    );
  }
  const several = q.answers.filter((a) => a.right).length > 1;
  const answer = (which: number[]) => {
    begun.current = true;
    setChosen(which);
    setAnswered(true);
    if (!isRight(q, which)) setMissed((m) => [...m, at]);
  };
  const right = isRight(q, chosen);
  const last = at + 1 === questions.length;
  const next = () => {
    setAt(at + 1);
    setChosen([]);
    setAnswered(false);
  };
  return (
    <div>
      {questions.length > 1 && <p className="mb-1 text-xs text-muted-foreground tabular-nums">Question {at + 1} of {questions.length}</p>}
      <p ref={ask} id={id} tabIndex={-1} className="font-medium text-pretty wrap-anywhere outline-none"><Line text={q.ask} /></p>
      {several && <p id={`${id}-how`} className="mt-1 text-sm text-muted-foreground">More than one answer is right. Choose all of them.</p>}
      <ul role="group" aria-labelledby={id} aria-describedby={several ? `${id}-how` : undefined} className="mt-3 grid gap-2">
        {q.answers.map((a, i) => {
          const mine = chosen.includes(i);
          const look = !answered ? (mine ? "border-blue-500 bg-blue-500/10" : "hover:bg-accent/60") : a.right ? "border-emerald-500 bg-emerald-500/10" : mine ? "border-destructive bg-destructive/10" : "text-muted-foreground";
          return (
            <li key={i}>
              <button type="button" disabled={answered} aria-pressed={several ? mine : undefined} onClick={() => (several ? setChosen(mine ? chosen.filter((c) => c !== i) : [...chosen, i]) : answer([i]))}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-start text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${look}`}>
                <span aria-hidden className={`mt-px grid size-4.5 shrink-0 place-items-center border ${several ? "rounded-[5px]" : "rounded-full"} ${!answered ? (mine ? "border-blue-500 bg-blue-500 text-white" : "border-muted-foreground/60") : a.right ? "border-emerald-600 bg-emerald-600 text-white" : mine ? "border-destructive bg-destructive text-white dark:text-zinc-950" : "border-muted-foreground/40"}`}>
                  {answered ? (a.right ? <Check className="size-3" strokeWidth={3} /> : mine && <X className="size-3" strokeWidth={3} />) : mine && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere"><Line text={a.text} />{answered && (a.right || mine) && <span className="sr-only">, {a.right ? "a right answer" : "not right"}{mine ? ", you chose it" : ""}</span>}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {answered ? (
        <>
          <div ref={said} tabIndex={-1} className="mt-4 rounded-xl bg-muted/60 px-3.5 py-3 text-sm outline-none wrap-anywhere">
            <p className={`font-semibold ${right ? QUIZ : "text-destructive"}`}>{right ? "That is right." : "That is not right."}</p>
            {/* It is marked above, which not everyone sees. */}
            {!right && <p className="sr-only">Right: {q.answers.filter((a) => a.right).map((a) => a.text).join("; ")}.</p>}
            {q.why && <p className="mt-1"><Line text={q.why} /></p>}
          </div>
          {last && questions.length === 1 && !end
            ? <Button variant="outline" className="mt-3" onClick={again}><RotateCcw /> Try again</Button>
            : <Button className="mt-3" onClick={next}>{last ? "See the result" : "Next question"} <ArrowRight /></Button>}
        </>
      ) : several && <Button className="mt-3" disabled={!chosen.length} onClick={() => answer(chosen)}>Check</Button>}
    </div>
  );
}

/** The questions in their topic. */
export function QuizPart({ quiz: { questions, wrong } }: { quiz: Quiz }) {
  return (
    <section aria-label="Quiz" data-unfilmed className="overflow-hidden rounded-xl border">
      <p className="flex h-10 items-center gap-2 border-b bg-muted/40 px-3 text-xs text-muted-foreground"><ListChecks className={`size-3.5 shrink-0 ${QUIZ}`} aria-hidden /> Quiz{questions.length > 1 && ` · ${questions.length} questions`}</p>
      <div className="max-w-2xl space-y-4 p-4">
        {/* Other questions begin anew. The page may show another version, or be written right now. */}
        {questions.length > 0 && <Run key={JSON.stringify(questions)} questions={questions} />}
        {wrong.map(({ ask, problem }, i) => (
          <div key={i} role="note" className="rounded-xl border border-dashed border-docs/60 bg-docs/10 px-3.5 py-3 text-sm wrap-anywhere">
            <p className="font-medium">{ask ? <>This question can’t be shown: “<Line text={ask} />”</> : "This quiz can’t be shown."}</p>
            <p className="mt-0.5 text-muted-foreground">{problem}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Offers all questions of the file once the tour is over. `wait`: another note is in its place. */
export function AfterTour({ canvas, wait, onTopic }: { canvas: Canvas; wait: boolean; onTopic(id: string): void }) {
  const questions = useMemo(() => questionsIn(canvas.topics), [canvas]);
  const [state, setState] = useState<"offered" | "open" | "gone">("offered");
  /** Where to go on when the dialog has closed: a topic, or the bar of the tour. */
  const to = useRef<{ topic?: string }>(null);
  const offer = useRef<HTMLButtonElement>(null);
  if (!questions.length) return null;
  const leave = (topic?: string) => {
    to.current = { topic };
    setState("gone");
  };
  return (
    <>
      {state !== "gone" && !wait && (
        <div role="status" className="fixed right-4 bottom-[calc(var(--tour)+1rem)] z-[58] w-[calc(100%-2rem)] max-w-sm rounded-2xl border bg-popover p-4 shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
          <p className="flex items-center gap-2 font-display font-bold tracking-tight"><ListChecks className={`size-4 ${QUIZ}`} aria-hidden /> What do you remember?</p>
          <p className="mt-1 text-sm text-muted-foreground">{questions.length === 1 ? "There is one question" : `There are ${questions.length} questions`} about this page. Your answers stay in this page.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button ref={offer} size="sm" onClick={() => setState("open")}>Try the quiz</Button>
            <Button size="sm" variant="ghost" onClick={() => setState("gone")}>Not now</Button>
          </div>
        </div>
      )}
      <Dialog.Root open={state === "open"} onOpenChange={(open) => !open && setState("offered")}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (!to.current) return offer.current?.focus();
              const { topic } = to.current;
              to.current = null;
              if (!topic) return document.querySelector<HTMLElement>("#tour button:enabled")?.focus();
              const section = document.getElementById(topic);
              const title = section?.querySelector("h2");
              onTopic(topic);
              section?.scrollIntoView({ behavior: isSmooth() ? "smooth" : "auto" });
              if (title) title.tabIndex = -1;
              title?.focus({ preventScroll: true });
            }}>
            <div className="mb-4 flex items-center gap-2">
              <ListChecks className={`size-4.5 shrink-0 ${QUIZ}`} aria-hidden />
              <Dialog.Title className="min-w-0 flex-1 truncate font-display font-bold tracking-tight">Quiz: {canvas.title}</Dialog.Title>
            </div>
            <Run questions={questions} end={(missed, again) => {
              const topics = canvas.topics.filter((t) => !onlyAsks(t) && missed.some((i) => questions[i].topic === t.id));
              return (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">{missed.length ? "You can go back to what was not clear, or try once more." : "You remembered all of it."}</p>
                  {topics.length > 0 && (
                    <nav aria-label="Read again" className="mt-4">
                      <p className="text-sm font-medium">Read again</p>
                      <ul className="mt-2 grid gap-1.5">{topics.map((t) => <li key={t.id}><a href={`#${encodeURIComponent(t.id)}`} onClick={(e) => { e.preventDefault(); leave(t.id); }} className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm outline-none hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50"><span className="min-w-0 flex-1 wrap-anywhere">{t.title}</span><ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden /></a></li>)}</ul>
                    </nav>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button onClick={() => leave()}>Done</Button>
                    <Button variant="outline" onClick={again}><RotateCcw /> Try again</Button>
                  </div>
                </>
              );
            }} />
            <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close the quiz" title="Close (Esc)" className="absolute top-3.5 right-3.5 sm:top-4.5 sm:right-4.5"><X /></Button></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
