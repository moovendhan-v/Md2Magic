import { ArrowLeft, ArrowRight, BookOpenText, Check, CircleCheck, Copy, Download, Eye, EyeOff, Laptop, List, LoaderCircle, NotebookPen, Play, RotateCcw, SkipForward, Square, TriangleAlert, Undo2, WifiOff, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { createContext, isValidElement, type KeyboardEvent, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Components } from "react-markdown";
import { DocumentText, FileAt } from "@/components/document-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Canvas, linkIn, type Topic } from "@/lib/canvas";
import { type Bit, dangersOf, fill, isCommand, isRunnable, isSecret, isTyped, oddIn, textOf, typedIn, type Value, valuesIn } from "@/lib/command";
import { isMachine, type Machine, MACHINE_NAMES, machinesFor, nameOfMachine, splitsMac, thisMachine } from "@/lib/machine";
import { download, fileName } from "@/lib/record";
import { alreadyDone, begin, clock, goTo, lasted, LONGEST, mark, parseRun, placeOf, reportOf, type Result, RESULTS, resultsOf, type Run, shortHash, undo, withoutSecrets } from "@/lib/run";
import { codeIn, commandsIn, readable, type Runbook, runbookFor, runbookIn, runbookOf, topicAt } from "@/lib/runbook";

/** As long as this page is open, a run is kept here with its secrets. In the browser it is kept without them. */
const held = new Map<string, Run>();
function load(key: string): Run | null {
  try {
    return held.get(key) ?? parseRun(localStorage.getItem(key));
  } catch {
    return null;
  }
}
/** False when the browser does not keep it: in a private window, or when its store is full. */
function save(key: string, run: Run | null): boolean {
  if (run) held.set(key, run);
  else held.delete(key);
  try {
    if (run) localStorage.setItem(key, JSON.stringify(withoutSecrets(run)));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Only on the page of `md2magic run`, on someone's own computer: it runs a command after a press. */
export interface Ran { state: "running" | "ended"; /** Null when it was stopped. */ code: number | null; output: string }
export interface Runner {
  machine: Machine;
  /** The command, exactly as it was run, and how it went the last time. */
  ran(text: string): Ran | undefined;
  run(text: string, language: string): Promise<Ran>;
  stop(text: string): void;
}
export const LocalRunner = createContext<Runner | null>(null);

const MACHINE_KEY = "md2magic-machine";
const lastMachine = () => {
  try {
    const m = localStorage.getItem(MACHINE_KEY);
    return isMachine(m) ? m : undefined;
  } catch {
    return undefined;
  }
};
/** The runbook as it is for this machine. */
const bookOn = (book: Runbook, canvas: Canvas, machine?: Machine) => (machine && book.machines.length ? (runbookFor(canvas, book.id, machine) ?? book) : book);

export const useRunbook = (canvas: Canvas | null) => useMemo(() => canvas && runbookOf(canvas), [canvas]);

export function RunFile({ book, canvas }: { book: Runbook; canvas: Canvas }) {
  return <RunIt book={book} canvas={canvas} large />;
}
/** Beside the title of a topic that is a runbook of its own. */
export function RunTopic({ canvas, topic }: { canvas: Canvas; topic: Topic }) {
  const book = useMemo(() => runbookIn(canvas, topic), [canvas, topic]);
  return book && <span data-unfilmed className="ml-auto"><RunIt book={book} canvas={canvas} /></span>;
}

function RunIt({ book, canvas, large }: { book: Runbook; canvas: Canvas; large?: boolean }) {
  const at = useContext(FileAt);
  const [open, setOpen] = useState(false);
  // A pasted page has no name, but its steps.
  const key = `md2magic-run:${at ? `${at.repo}/${at.file}` : `page-${shortHash(JSON.stringify([canvas.title, book.steps.map((s) => s.id)]))}`}#${book.id}`;
  const kept = open || !book.steps.length ? null : load(key);
  const going = kept && !kept.ended;
  return (
    <>
      <Button size={large ? "lg" : "sm"} className={large ? "px-4" : ""} title="One step at a time, over the whole window" onClick={() => setOpen(true)}><Play /> {going ? `Go on at step ${placeOf(kept, bookOn(book, canvas, kept.machine)) + 1}` : "Run it"}</Button>
      {open && <RunScreen key={key} at={key} book={book} canvas={canvas} source={at ? `${at.repo}/${at.file}` : undefined} onClose={() => setOpen(false)} />}
    </>
  );
}

const online = (tell: () => void) => {
  for (const e of ["online", "offline"]) addEventListener(e, tell);
  return () => { for (const e of ["online", "offline"]) removeEventListener(e, tell); };
};

/** What the commands in the text need to know. */
const Typed = createContext<{ values: Value[]; typed: Run["values"]; shown: boolean; show(shown: boolean): void; read(topic: string): void; canvas: Canvas | null }>({ values: [], typed: {}, shown: false, show() {}, read() {}, canvas: null });

/** Copies, and says so for a moment. */
function useCopy() {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(""), 4000);
  };
  return [state, copy] as const;
}

const nameOf = (v: Value) => v.name.replace(/^[<$]|>$/g, "");
/** A command with what was typed in it, marked. A secret is hidden here, and copied in full. */
function Bits({ bits, shown }: { bits: Bit[]; shown: boolean }) {
  return bits.map((b, i) => (!b.value ? b.text : !b.filled ? <mark key={i} className="rounded bg-docs/20 px-0.5 text-docs">{b.text}</mark> : (
    <mark key={i} className="rounded bg-blue-500/15 px-0.5 text-inherit">{!shown && isSecret(b.value.key, b.text) ? <><span aria-hidden>••••••</span><span className="sr-only">{nameOf(b.value)}, hidden</span></> : b.text}</mark>
  )));
}

function Careful({ children }: { children: ReactNode }) {
  return <p className="m-0! flex gap-2.5 border-b border-docs/30 bg-docs/10 px-4 py-3 text-base"><TriangleAlert className="mt-1 size-4.5 shrink-0 text-docs" aria-hidden /><span className="min-w-0"><strong className="font-semibold">Careful.</strong> {children}</span></p>;
}

/** One block of code: what it could break, the text exactly as it is copied, and a large button for that. */
function Command({ source, language }: { source: string; language: string }) {
  const { values, typed, shown, show } = useContext(Typed);
  const [state, copy] = useCopy();
  const { command, output } = isCommand(language) ? typedIn(source) : { command: source.replace(/\n$/, ""), output: "" };
  const bits = fill(command, language, values, typed);
  const used = [...new Map(bits.flatMap((b) => (b.value ? [[b.value.key, b.value] as const] : []))).values()];
  const empty = used.filter((v) => !v.optional && !typed[v.key]);
  const odd = used.flatMap((v) => (oddIn(typed[v.key] ?? "") ? [`${nameOf(v)} ${oddIn(typed[v.key])}.`] : []));
  const secret = bits.some((b) => b.filled && isSecret(b.value!.key, b.text));
  const text = textOf(bits);
  const dangers = dangersOf(text, language);
  const local = useContext(LocalRunner);
  const runs = local && isRunnable(language) ? local : null;
  const ran = runs?.ran(text);
  /** A command that could break something runs after a second press. */
  const [sure, setSure] = useState(false);
  const press = () => {
    if (dangers.length && !sure) return setSure(true);
    setSure(false);
    void runs!.run(text, language);
  };
  return (
    <div className="my-4 overflow-hidden rounded-xl border bg-card">
      {dangers.length > 0 && <Careful>{dangers.join(" ")}</Careful>}
      <pre className="m-0! rounded-none! bg-transparent! px-4! py-4! text-[1rem]! leading-relaxed! break-words whitespace-pre-wrap"><code className="text-[1em]!"><Bits bits={bits} shown={shown} /></code></pre>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-muted/40 p-2.5">
        {runs && (ran?.state === "running"
          ? <Button variant="outline" size="lg" className="h-11 min-w-28 px-4 text-base" onClick={() => runs.stop(text)}><Square /> Stop</Button>
          : <Button data-run size="lg" variant={sure ? "destructive" : "default"} disabled={empty.length > 0} className="h-11 min-w-28 px-4 text-base" onBlur={() => setSure(false)} onClick={press}><Play /> {sure ? "Run it anyway" : ran ? "Run again" : "Run"}</Button>)}
        <Button data-copy variant="outline" size="lg" className="h-11 min-w-32 px-4 text-base" onClick={() => void copy(text)}>{state === "copied" ? <Check /> : <Copy />} {state === "copied" ? "Copied" : "Copy"}</Button>
        <p role="status" className="m-0! min-w-0 flex-1 basis-48 text-sm text-muted-foreground empty:hidden">
          {state === "failed" ? "It could not be copied. Select the text instead."
            : empty.length > 0 ? `${state === "copied" ? "Copied, but fill in" : "Fill in"} ${empty.map(nameOf).join(" and ")} before you use it.`
            : state === "copied" ? "Look at it once more before you press Enter." : ""}
        </p>
        {secret && <Button variant="ghost" size="lg" className="h-11 px-3" aria-pressed={shown} onClick={() => show(!shown)}>{shown ? <EyeOff /> : <Eye />} {shown ? "Hide secrets" : "Show secrets"}</Button>}
      </div>
      {ran && (
        <div className="border-t">
          <p role="status" className={`m-0! flex items-center gap-2 px-4 py-2.5 text-base font-medium ${ran.state === "running" ? "" : ran.code === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}>
            {ran.state === "running" ? <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden /> : ran.code === 0 ? <CircleCheck className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />}
            {ran.state === "running" ? "It is running. If it asks something, answer in the terminal." : ran.code === 0 ? "It worked" : ran.code === null ? "Stopped" : `It did not work. It ended with code ${ran.code}.`}
          </p>
          {ran.output.trim() && <Output text={ran.output} />}
        </div>
      )}
      {odd.length > 0 && <p className="m-0! border-t px-4 py-2.5 text-sm"><TriangleAlert className="mr-1.5 inline size-4 text-docs" aria-hidden />{odd.join(" ")} It is copied as it stands here.</p>}
      {output && <div className="border-t px-4 py-3 text-sm text-muted-foreground"><p className="m-0!">It may answer:</p><pre className="mt-1! mb-0! bg-transparent! p-0! text-sm! break-words whitespace-pre-wrap">{output}</pre></div>}
    </div>
  );
}

/** The last lines stay in view, as in a terminal. */
function Output({ text }: { text: string }) {
  const box = useRef<HTMLPreElement>(null);
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [text]);
  return <pre ref={box} aria-label="What it answered" tabIndex={0} className="m-0! max-h-72 overflow-y-auto rounded-none! border-t bg-zinc-950! px-4! py-3! font-mono text-sm! leading-relaxed! break-words whitespace-pre-wrap text-zinc-200! outline-none focus-visible:ring-3 focus-visible:ring-ring/50">{text}</pre>;
}

/** Code in a sentence. If it is a command, it can be copied too. */
function InlineCode({ source }: { source: string }) {
  const { values, typed, shown } = useContext(Typed);
  const [state, copy] = useCopy();
  const bits = fill(source, "", values, typed);
  return (
    <>
      <code className="text-[.92em]!"><Bits bits={bits} shown={shown} /></code>
      {isTyped(source) && <button type="button" onClick={() => void copy(textOf(bits))} aria-label={state === "copied" ? "Copied" : "Copy this"} className="ml-0.5 inline-grid size-7 place-items-center rounded-md align-middle text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{state === "copied" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}</button>}
    </>
  );
}

/** A link leaves the run open: a topic of this file opens over it, everything else in a tab of its own. */
function StepLink({ href = "", children }: { href?: string; children?: ReactNode }) {
  const at = useContext(FileAt);
  const { canvas, read } = useContext(Typed);
  const topic = canvas && topicAt(canvas, href);
  if (topic) return <button type="button" onClick={() => read(topic)} className="rounded text-left underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">{children}</button>;
  const to = at ? linkIn(href, at) : { href };
  const out = to.file ? (at!.open?.(to.file) ?? `/file?${new URLSearchParams({ repo: at!.repo, file: to.file })}`) : to.href;
  return /^(https?:|mailto:|\/file\?)/i.test(out) ? <a href={out} target="_blank" rel="noopener noreferrer">{children}</a> : <span>{children}</span>;
}

const PARTS: Components = {
  a: ({ href, children }) => <StepLink href={href}>{children}</StepLink>,
  code: ({ children }) => <InlineCode source={String(children ?? "")} />,
  pre: ({ children }) => {
    const { className, children: source } = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : {};
    return <Command source={String(source ?? "")} language={/language-(\S+)/.exec(className ?? "")?.[1] ?? ""} />;
  },
};
const Text = ({ md, className = "[&_.document]:text-lg!" }: { md: string; className?: string }) => <div className={`${className} [&_.document>*]:max-w-none!`}><DocumentText md={md} parts={PARTS} /></div>;

function ValueField({ value: v, typed, onChange }: { value: Value; typed: string; onChange(text: string): void }) {
  const id = useId();
  const [seen, setSeen] = useState(false);
  const secret = isSecret(v.key, typed);
  const odd = oddIn(typed);
  const hint = [odd && `This ${odd}. Look at the command before you use it.`, secret ? "Hidden, not kept, and not in the timeline." : v.optional && !typed && `Left empty, $${nameOf(v)} stays in the command, and your shell fills it in.`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="font-mono text-sm font-medium">{nameOf(v)}</label>
      <div className="relative mt-1">
        <Input id={id} type={secret && !seen ? "password" : "text"} value={typed} maxLength={LONGEST.value} onChange={(e) => onChange(e.target.value)} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-describedby={hint ? `${id}-hint` : undefined} className={`h-11 font-mono text-base! ${secret ? "pr-12" : ""}`} />
        {secret && <Button type="button" variant="ghost" size="icon" className="absolute top-1.5 right-1.5 text-muted-foreground" aria-label={seen ? "Hide it" : "Show it"} onClick={() => setSeen(!seen)}>{seen ? <EyeOff /> : <Eye />}</Button>}
      </div>
      {hint && <p id={`${id}-hint`} className={`mt-1 text-sm ${odd ? "" : "text-muted-foreground"}`}>{odd && <TriangleAlert className="mr-1 inline size-4 text-docs" aria-hidden />}{hint}</p>}
    </div>
  );
}
function Values({ values, typed, onChange }: { values: Value[]; typed: Run["values"]; onChange(key: string, text: string): void }) {
  return <div className="grid gap-4 sm:grid-cols-2">{values.map((v) => <ValueField key={v.key} value={v} typed={typed[v.key] ?? ""} onChange={(text) => onChange(v.key, text)} />)}</div>;
}

/** Only this counts each second, and not the page around it. */
function Time({ from, to }: { from: number; to?: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (to !== undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [from, to]);
  return <span className="tabular-nums">{clock((to ?? now) - from)}</span>;
}

const Key = ({ children }: { children: string }) => <kbd aria-hidden className="ml-1 rounded border border-current/25 px-1.5 font-mono text-xs leading-5 opacity-70 max-lg:hidden pointer-coarse:hidden">{children}</kbd>;
const COLOR: Record<Result, string> = { done: "bg-emerald-600", failed: "bg-destructive", skipped: "bg-muted-foreground/50" };
const Mark = ({ result }: { result?: Result }) => (result === "done" ? <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden /> : result === "failed" ? <X className="size-4 text-destructive" aria-hidden /> : result === "skipped" ? <SkipForward className="size-4" aria-hidden /> : null);
const EXAMPLE = "- [ ] Look at the queue\n- [ ] Restart the workers";

type View = "start" | "step" | "end";

/** The runbook over the whole window, one step at a time. It needs no network once it is open. */
export function RunScreen({ at: key, book: found, canvas: whole, source, onClose }: { at: string; book: Runbook; canvas: Canvas; source?: string; onClose(): void }) {
  const file = useContext(FileAt);
  // Someone may change the file meanwhile. The steps stay as they were when it was opened.
  const [{ full, canvas }] = useState({ full: found, canvas: whole });
  const [run, setRun] = useState<Run | null>(() => load(key));
  const local = useContext(LocalRunner);
  const [chosen, setChosen] = useState<Machine | undefined>(() => local?.machine ?? lastMachine());
  const [guess, setGuess] = useState<Awaited<ReturnType<typeof thisMachine>>>({});
  useEffect(() => { if (full.machines.length && !local) void thisMachine().then(setGuess); }, [full, local]);
  const own = splitsMac(full.machines) ? guess.machine : guess.mac ? "mac-arm" : guess.machine;
  const machine = full.machines.length ? (run?.machine ?? chosen ?? own) : undefined;
  const book = useMemo(() => bookOn(full, canvas, machine), [full, canvas, machine]);
  const choose = (m: Machine) => {
    setChosen(m);
    try { localStorage.setItem(MACHINE_KEY, m); } catch { /* It is asked again. */ }
    if (run) change({ ...run, machine: m });
  };
  /** The command that says whether a step is done already. */
  const [checking, setChecking] = useState("");
  const [view, setView] = useState<View>("start");
  /** Typed before it starts. */
  const [typed, setTyped] = useState<Run["values"]>({});
  /** A topic that is read on the way. */
  const [reading, setReading] = useState("");
  const [listed, setListed] = useState(false);
  const [kept, setKept] = useState(true);
  const [shown, setShown] = useState(false);
  const isOnline = useSyncExternalStore(online, () => navigator.onLine);
  const title = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const copied = useRef(0);
  const change = (to: Run | null) => {
    setRun(to);
    setKept(save(key, to));
  };

  // Pictures of later steps are needed when the network may be gone.
  const pictures = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    pictures.current = book.steps.flatMap((s) => [...`${s.lead}\n${s.body}`.matchAll(/!\[[^\]]*\]\(<?([^)\s>]+)/g)]).flatMap((m) => {
      const src = /^https:/.test(m[1]) ? m[1] : file?.picture?.(m[1]);
      return src ? [Object.assign(new Image(), { referrerPolicy: "no-referrer", src })] : [];
    });
  }, [book, file]);

  const at = run ? placeOf(run, book) : 0;
  const step = book.steps[at];
  const results = run ? resultsOf(run) : new Map();
  const last = run?.log.at(-1);
  /** The step just did not work, and nobody has said yet how to go on. */
  const stuck = view === "step" && !!run && last?.result === "failed" && last.id === step.id && last.at >= run.since;
  const place = `${view} ${at} ${reading} ${stuck}`;
  useEffect(() => {
    copied.current = 0;
    scroller.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [place]);

  const go = (to: number) => {
    if (!run) return;
    change(goTo(run, book, to, Date.now()));
    setView("step");
    setReading("");
    setListed(false);
  };
  const answer = (result: Result) => {
    if (!run || view !== "step" || reading || stuck) return;
    const now = Date.now();
    const next = mark(run, book, result, now);
    if (result === "failed") change(next);
    else if (at + 1 < book.steps.length) change(goTo(next, book, at + 1, now));
    else {
      change({ ...next, ended: now });
      setView("end");
    }
  };
  const back = () => {
    if (!run?.log.length) return;
    change(undo(run));
    setView("step");
    setReading("");
  };
  const type = (k: string, text: string) => (run ? change({ ...run, values: { ...run.values, [k]: text } }) : setTyped({ ...typed, [k]: text }));
  const start = async () => {
    const first = begin(book, Date.now(), typed, machine);
    const there: string[] = [];
    if (local) {
      for (const s of book.steps) {
        const checks = s.check.map((c) => fill(c, "sh", book.values, typed));
        if (!checks.length || checks.some((bits) => bits.some((b) => b.value && !b.filled && !b.value.optional))) continue;
        let good = true;
        for (const c of checks) {
          setChecking(textOf(c));
          good &&= (await local.run(textOf(c), "sh")).code === 0;
        }
        if (good) there.push(s.id);
      }
      setChecking("");
    }
    change(there.length ? alreadyDone(first, book, there, Date.now()) : first);
    setView("step");
  };
  const forget = () => {
    change(null);
    setTyped({});
    setView("start");
    setReading("");
    setListed(false);
  };
  const read = useCallback((topic: string) => {
    setReading(topic);
    setListed(false);
  }, []);
  const values = run?.values ?? typed;
  const about = useMemo(() => ({ values: book.values, typed: values, shown, show: setShown, read, canvas }), [book, values, shown, read, canvas]);

  const press = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || el.matches("input, textarea")) return;
    const copies = scroller.current?.querySelectorAll<HTMLButtonElement>("[data-copy]");
    const does: Record<string, (() => void) | undefined> = {
      l: () => setListed(!listed),
      ...(run && { t: () => { setReading(""); setListed(false); setView(view === "end" ? "step" : "end"); }, u: back }),
      ...(view === "step" && !reading && {
        d: () => answer("done"), x: () => answer("failed"), s: () => answer("skipped"),
        r: () => scroller.current?.querySelector<HTMLButtonElement>("[data-run]")?.click(),
        n: () => scroller.current?.querySelector("textarea")?.focus(),
        ArrowRight: at + 1 < book.steps.length ? () => go(at + 1) : undefined, ArrowLeft: at > 0 ? () => go(at - 1) : undefined,
        c: () => {
          if (!copies?.length) return;
          const button = copies[copied.current++ % copies.length];
          button.scrollIntoView({ block: "center" });
          button.focus({ preventScroll: true });
          button.click();
        },
      }),
    };
    const act = does[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };
  const escape = (e: Event) => {
    if (document.activeElement?.matches("input, textarea")) title.current?.focus();
    else if (listed) setListed(false);
    else if (reading) setReading("");
    else return;
    e.preventDefault();
  };

  const wide = "mx-auto w-full max-w-3xl px-4 sm:px-8";
  const heading = "font-display text-3xl font-extrabold tracking-tight text-balance outline-none wrap-anywhere sm:text-4xl";
  const topic = reading ? canvas.topics.find((t) => t.id === reading) : undefined;
  const ended = run?.ended;
  const inRun = !!run && view !== "start";
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} onKeyDown={press} onEscapeKeyDown={escape} onOpenAutoFocus={(e) => { e.preventDefault(); title.current?.focus(); }} className="fixed inset-0 z-[80] flex flex-col bg-background text-foreground outline-none">
          <Typed value={about}>
            <header className="flex h-14 shrink-0 items-center gap-2 border-b px-2 sm:px-4">
              {book.steps.length > 0 && <Button variant="ghost" size="lg" className={`h-10 px-2.5 text-base ${inRun ? "lg:pointer-events-none" : "hidden"}`} aria-expanded={listed} aria-controls="run-steps" title="All steps (L)" onClick={() => setListed(!listed)}><List className="lg:hidden" /> Step {at + 1} of {book.steps.length}</Button>}
              <Dialog.Title className="min-w-0 flex-1 truncate px-1 text-muted-foreground max-sm:sr-only">{book.title}</Dialog.Title>
              <span className="flex-1 sm:hidden" />
              {inRun && <span className="px-2 text-base" title="Since the start"><span className="sr-only">Since the start: </span><Time from={run.started} to={ended} /></span>}
              {inRun && <Button variant={view === "end" ? "secondary" : "ghost"} size="lg" className="h-10 px-3" aria-pressed={view === "end"} onClick={() => { setReading(""); setListed(false); setView(view === "end" ? "step" : "end"); }}><NotebookPen /> <span className="max-sm:sr-only">Timeline</span><Key>T</Key></Button>}
              <Dialog.Close asChild><Button variant="ghost" size="icon-lg" className="size-10" aria-label="Close the runbook" title="Close (Esc). What you did is kept."><X /></Button></Dialog.Close>
            </header>
            {inRun && (
              <div role="progressbar" aria-label="Steps with a result" aria-valuemin={0} aria-valuemax={book.steps.length} aria-valuenow={book.steps.filter((s) => results.has(s.id)).length} className="flex h-1.5 shrink-0 gap-0.5">
                {book.steps.map((s, i) => <span key={s.id} className={`min-w-0 flex-1 ${results.has(s.id) ? COLOR[results.get(s.id)!.result as Result] : i === at && view === "step" ? "bg-blue-500" : "bg-muted"}`} />)}
              </div>
            )}
            {(!isOnline || !kept) && <div role="status" className="shrink-0 border-b bg-muted px-4 py-2 text-sm sm:px-6">{!isOnline && <p><WifiOff className="mr-2 inline size-4" aria-hidden />No network. The runbook goes on working. Don’t reload this page.</p>}{!kept && <p><TriangleAlert className="mr-2 inline size-4 text-docs" aria-hidden />This browser does not keep your progress. Copy the timeline before you close this tab.</p>}</div>}

            <div className="relative flex min-h-0 flex-1">
              {inRun && (
                <aside id="run-steps" aria-label="Steps" className={`w-80 shrink-0 overflow-y-auto border-r bg-background p-3 max-lg:absolute max-lg:inset-0 max-lg:z-10 max-lg:w-full ${listed ? "" : "max-lg:hidden"}`}>
                  <ol className="grid gap-0.5">
                    {book.steps.map((s, i) => {
                      const e = results.get(s.id);
                      const group = s.under[0] && s.under[0] !== book.steps[i - 1]?.under[0] ? s.under[0] : "";
                      return (
                        <li key={s.id}>
                          {group && <p className={`px-2.5 pb-1 text-sm font-medium text-muted-foreground ${i ? "pt-4" : "pt-1"}`}>{group}</p>}
                          <button type="button" aria-current={i === at && view === "step" ? "step" : undefined} onClick={() => go(i)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${i === at && view === "step" ? "bg-accent font-medium" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"}`}>
                            <span className="grid w-6 shrink-0 place-items-center text-sm tabular-nums">{e ? <Mark result={e.result} /> : i + 1}</span>
                            <span className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug wrap-anywhere">{s.title}{e && <span className="sr-only">, {RESULTS[e.result as Result]}</span>}</span>
                            {run.notes[s.id]?.text && <NotebookPen className="size-3.5 shrink-0" aria-label="has a note" />}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  {(book.others.length > 0 || book.intro) && (
                    <div className="mt-4 border-t pt-3">
                      <p className="px-2.5 pb-1 text-sm font-medium text-muted-foreground">To read</p>
                      {book.intro && <button type="button" onClick={() => read(":intro")} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none hover:bg-accent/60 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"><BookOpenText className="mx-1 size-4 shrink-0" aria-hidden /> Before the first step</button>}
                      {book.others.map((o) => <button key={o.id} type="button" onClick={() => read(o.id)} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none hover:bg-accent/60 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"><BookOpenText className="mx-1 size-4 shrink-0" aria-hidden /> {o.title}</button>)}
                    </div>
                  )}
                  {machine && <div className="mt-4 border-t px-2.5 pt-3 pb-1"><p className="pb-2 text-sm font-medium text-muted-foreground">Shown for</p><Machines sets={full.machines} machine={machine} onChoose={choose} small /></div>}
                  {book.values.length > 0 && <div className="mt-4 border-t px-2.5 pt-3 pb-4 [&>div]:grid-cols-1!"><p className="pb-3 text-sm font-medium text-muted-foreground">Values in the commands</p><Values values={book.values} typed={values} onChange={type} /></div>}
                </aside>
              )}

              <div className="flex min-w-0 flex-1 flex-col">
                <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
                  {reading ? (
                    <main className={`${wide} py-6 sm:py-10`}>
                      <h2 ref={title} tabIndex={-1} className={heading}>{topic?.title ?? "Before the first step"}</h2>
                      <div className="mt-5"><Text md={reading === ":intro" ? book.intro : readable(topic?.raw ?? "")} /></div>
                    </main>
                  ) : !full.steps.length ? (
                    <main className={`${wide} py-6 sm:py-10`}>
                      <h2 ref={title} tabIndex={-1} className={heading}>This runbook has no steps yet</h2>
                      <p className="mt-4 text-lg text-muted-foreground">It says that it is a runbook. Write its steps as a list with numbers, as tasks, or as headings:</p>
                      <pre className="mt-4 rounded-xl bg-muted p-4 font-mono">{EXAMPLE}</pre>
                    </main>
                  ) : view === "start" ? (
                    <Start title={title} heading={heading} className={`${wide} py-6 sm:py-10`} book={book} sets={full.machines} machine={machine} guessed={!run && !chosen && !!own} onChoose={choose} checking={checking} run={run} at={at} typed={typed} onType={type} onGo={() => setView(run?.ended ? "end" : "step")} onStart={() => void start()} onForget={forget} />
                  ) : view === "end" ? (
                    <End title={title} heading={heading} className={`${wide} py-6 sm:py-10`} book={book} run={run!} source={source} go={go} onEnd={() => change({ ...run!, ended: Date.now() })} onBack={() => go(at)} onForget={forget} />
                  ) : (
                    // Another step has other commands, so nothing says that they were copied.
                    <main key={step.id} className={`${wide} py-6 sm:py-10`}>
                      {step.under.length > 0 && <p className="mb-2 text-muted-foreground">{step.under.join(" · ")}</p>}
                      {step.before && <div className="mb-6 rounded-xl border-l-4 border-docs/60 bg-muted/60 px-4 py-3"><Text md={step.before} className="[&_.document]:text-base!" /></div>}
                      <h2 ref={title} tabIndex={-1} className={heading}><span className="sr-only">Step {at + 1}: </span><Text md={step.lead} className="[&_.document]:text-[1em]! [&_.document]:leading-tight! [&_p]:m-0!" /></h2>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                        <span>On this step for <Time from={run!.since} /></span>
                        {results.has(step.id) && !stuck && <span className="inline-flex items-center gap-1"><Mark result={results.get(step.id)!.result} /> {RESULTS[results.get(step.id)!.result as Result]} at {new Date(results.get(step.id)!.at).toLocaleTimeString(undefined, { timeStyle: "short" })}</span>}
                      </p>
                      <Missing step={step} book={book} typed={values} onType={type} />
                      {step.check.length > 0 && <section className="mt-5 [&>div]:mt-2! [&>div]:mb-0!"><p className="text-muted-foreground">Is it there already? If this works, there is nothing to do here.</p>{step.check.map((c) => <Command key={c} source={c} language="sh" />)}</section>}
                      {step.body && <div className="mt-5"><Text md={step.body} /></div>}
                      {codeIn(`${step.lead}\n${step.body}`).filter((c) => c.inline && /\s/.test(c.source) && dangersOf(c.source).length).map((c, i) => <div key={i} className="mt-4 overflow-hidden rounded-xl border border-b-0"><Careful><code className="font-mono text-[.92em]">{c.source}</code>: {dangersOf(c.source).join(" ")}</Careful></div>)}
                      {(step.expect.length > 0 || step.ifNot.length > 0) && (
                        <dl className="mt-6 grid gap-3 rounded-xl border p-4">
                          {step.expect.length > 0 && <div><dt className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400"><CircleCheck className="size-4" aria-hidden /> It worked if you see</dt><dd className="mt-1 grid gap-1">{step.expect.map((e, i) => <Text key={i} md={e} />)}</dd></div>}
                          {step.ifNot.length > 0 && !stuck && <div><dt className="text-sm font-medium text-muted-foreground">If not</dt><dd className="mt-1 grid gap-1 text-muted-foreground">{step.ifNot.map((n, i) => <Text key={i} md={n.text} className="[&_.document]:text-base!" />)}</dd></div>}
                        </dl>
                      )}
                      <Note text={run!.notes[step.id]?.text ?? ""} onChange={(text) => {
                        const { [step.id]: _, ...rest } = run!.notes;
                        change({ ...run!, notes: text ? { ...rest, [step.id]: { title: step.title, number: at + 1, at: Date.now(), text } } : rest });
                      }} />
                    </main>
                  )}
                </div>

                {reading ? (
                  <footer className="shrink-0 border-t bg-card py-3"><div className={wide}><Button size="lg" className="h-13 px-5 text-base max-sm:w-full" onClick={() => setReading("")}><ArrowLeft /> {view === "step" ? `Back to step ${at + 1}` : "Back"}</Button></div></footer>
                ) : view === "step" && (
                  <footer className="shrink-0 border-t bg-card py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    <div className={wide}>
                      {stuck ? (
                        <div role="group" aria-label="It did not work">
                          <p className="font-semibold">It did not work.</p>
                          <div className="mt-1 max-h-[30dvh] overflow-y-auto">{step.ifNot.length > 0 ? step.ifNot.map((n, i) => <Text key={i} md={n.text.charAt(0).toUpperCase() + n.text.slice(1)} className="[&_.document]:text-base!" />) : <p className="text-muted-foreground">The runbook does not say what to do then. Write down what you see, or ask someone for help.</p>}</div>
                          <div className="mt-3 flex flex-wrap gap-2 max-sm:*:px-3">
                            {step.ifNot.map((n, i) => (n.step !== undefined ? <Button key={i} size="lg" className="h-13 min-w-0 px-5 text-base max-sm:w-full" onClick={() => go(n.step!)}><span className="truncate">Go to step {n.step + 1}: {book.steps[n.step].title}</span> <ArrowRight /></Button> : n.topic && <Button key={i} size="lg" className="h-13 min-w-0 px-5 text-base max-sm:w-full" onClick={() => read(n.topic!)}><BookOpenText /> <span className="truncate">Read: {canvas.topics.find((t) => t.id === n.topic)?.title}</span></Button>))}
                            <Button size="lg" variant="outline" className="h-13 px-5 text-base max-sm:flex-1" onClick={() => go(at)}><RotateCcw /> Try again</Button>
                            {at + 1 < book.steps.length ? !step.ifNot.some((n) => n.step === at + 1) && <Button size="lg" variant="outline" className="h-13 px-5 text-base max-sm:flex-1" onClick={() => go(at + 1)}>Next step <ArrowRight /></Button> : <Button size="lg" variant="outline" className="h-13 px-5 text-base max-sm:flex-1" onClick={() => setView("end")}>To the timeline <ArrowRight /></Button>}
                            <Button size="lg" variant="ghost" className="h-13 px-4 text-base max-sm:flex-1" onClick={back}><Undo2 /> Undo<Key>U</Key></Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {last && last.at === run!.since && <p role="status" className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><Mark result={last.result} /> <span className="min-w-0 truncate">Step {last.number}: {RESULTS[last.result].toLowerCase()}</span> <Button variant="ghost" size="sm" className="h-8" onClick={back}><Undo2 /> Undo<Key>U</Key></Button></p>}
                          <div className="flex flex-wrap items-center gap-2">
                            <Button size="lg" className="h-14 flex-1 bg-emerald-700 px-6 text-lg text-white hover:bg-emerald-800 max-sm:order-first max-sm:basis-full" onClick={() => answer("done")}><Check className="size-5" /> Done<Key>D</Key></Button>
                            <Button size="lg" variant="outline" className="h-14 px-5 text-base max-sm:flex-1" onClick={() => answer("failed")}><X className="text-destructive" /> Did not work<Key>X</Key></Button>
                            <Button size="lg" variant="outline" className="h-14 px-5 text-base" onClick={() => answer("skipped")}><SkipForward /> Skip<Key>S</Key></Button>
                          </div>
                        </>
                      )}
                    </div>
                  </footer>
                )}
              </div>
            </div>
          </Typed>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type TitleRef = React.RefObject<HTMLHeadingElement | null>;

/** Deletes what was done, after a second press. */
function Forget({ children, onForget }: { children: string; onForget(): void }) {
  const [sure, setSure] = useState(false);
  return <Button size="lg" variant={sure ? "destructive" : "outline"} className="h-13 px-5 text-base" onBlur={() => setSure(false)} onClick={() => (sure ? onForget() : setSure(true))}><RotateCcw /> <span aria-live="polite">{sure ? "Delete this run and its notes?" : children}</span></Button>;
}

/** One button for each machine. The runbook then shows only what is for it. */
function Machines({ sets, machine, onChoose, small }: { sets: Machine[][]; machine?: Machine; onChoose(m: Machine): void; small?: boolean }) {
  const all = machinesFor(sets);
  const on = machine === "mac-intel" && !splitsMac(sets) ? "mac-arm" : machine;
  return (
    <div role="group" aria-label="Your computer" className={small ? "grid gap-1" : `grid gap-2 sm:grid-cols-2 ${all.length === 3 ? "lg:grid-cols-3" : ""}`}>
      {all.map((m) => (
        <button key={m} type="button" aria-pressed={m === on} onClick={() => onChoose(m)} className={`flex w-full items-center gap-3 rounded-xl border text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${small ? "min-h-10 px-3 text-sm" : "min-h-16 px-4 py-2.5"} ${m === on ? "border-blue-500 bg-blue-500/10" : "hover:bg-accent/60"}`}>
          {!small && <Laptop className="size-5 shrink-0 text-muted-foreground" aria-hidden />}
          <span className="min-w-0 flex-1"><span className={small ? "" : "block font-medium"}>{nameOfMachine(m, sets)}</span>{!small && <span className="block text-sm text-muted-foreground">{m === "mac-arm" && !splitsMac(sets) ? "Any Mac" : MACHINE_NAMES[m].note}</span>}</span>
          {m === on && <Check className="size-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden />}
        </button>
      ))}
    </div>
  );
}

function Start({ title, heading, className, book, sets, machine, guessed, onChoose, checking, run, at, typed, onType, onGo, onStart, onForget }: { title: TitleRef; heading: string; className: string; book: Runbook; sets: Machine[][]; machine?: Machine; guessed: boolean; onChoose(m: Machine): void; checking: string; run: Run | null; at: number; typed: Run["values"]; onType(key: string, text: string): void; onGo(): void; onStart(): void; onForget(): void }) {
  const local = useContext(LocalRunner);
  const checks = local ? book.steps.reduce((n, s) => n + s.check.length, 0) : 0;
  const ready = book.steps.length > 0 && (!sets.length || !!machine);
  return (
    <main className={className}>
      <h2 ref={title} tabIndex={-1} className={heading}>{book.title}</h2>
      {run ? (
        <>
          <p className="mt-4 text-lg text-muted-foreground">You began on {new Date(run.started).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}{run.ended ? ` and ended after ${lasted(run.ended - run.started)}.` : `. Step ${at + 1} of ${book.steps.length} is open: ${book.steps[at].title}.`}{!book.steps.some((s) => s.id === run.step) && " The runbook has changed since, and the step you were at is not in it any more."}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button size="lg" className="h-13 px-6 text-base" onClick={onGo}>{run.ended ? <><NotebookPen /> See the timeline</> : <><Play /> Go on</>}</Button>
            <Forget onForget={onForget}>Start again</Forget>
          </div>
        </>
      ) : (
        <>
          {sets.length > 0 && (
            <section className="mt-6">
              <h3 className="text-lg font-semibold">Which computer is it?</h3>
              <p className="mt-0.5 mb-3 text-muted-foreground">{guessed ? "This looks like yours. You only see the steps and commands for the one you choose." : "You only see the steps and commands for the one you choose."}</p>
              <Machines sets={sets} machine={machine} onChoose={onChoose} />
            </section>
          )}
          <p className={`${sets.length ? "mt-6" : "mt-2"} text-muted-foreground`}>{!book.steps.length ? "This runbook has no steps for this computer." : `${ready ? `${book.steps.length} ${book.steps.length === 1 ? "step" : "steps"}. ` : ""}${checks ? "Start first looks at what is there already, and ticks those steps." : "The time starts when you press Start."} What you do and write stays in this browser.`}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button size="lg" disabled={!ready || !!checking} className="h-14 px-8 text-lg max-sm:w-full" onClick={onStart}>{checking ? <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" /> : <Play className="size-5" />} Start</Button>
            <p role="status" className="min-w-0 truncate text-muted-foreground">{checking && <>Looking: <code className="font-mono text-sm">{checking}</code></>}</p>
          </div>
          {book.values.length > 0 && (
            <section className="mt-8 rounded-xl border p-4 sm:p-5">
              <h3 className="text-lg font-semibold">Fill in what you know</h3>
              <p className="mt-0.5 mb-4 text-muted-foreground">It goes into every command. You are asked for the rest when a step needs it.</p>
              <Values values={book.values} typed={typed} onChange={onType} />
            </section>
          )}
          {book.intro && <section className="mt-8"><Text md={book.intro} /></section>}
        </>
      )}
    </main>
  );
}

/** The values that this step needs and nobody has typed. They stay here while someone types. */
function Missing({ step, book, typed, onType }: { step: Runbook["steps"][number]; book: Runbook; typed: Run["values"]; onType(key: string, text: string): void }) {
  const [asked] = useState(() => {
    const here = new Set(valuesIn(commandsIn(step)).map((v) => v.key));
    return book.values.filter((v) => here.has(v.key) && !typed[v.key]);
  });
  if (!asked.length) return null;
  return <section aria-label="Fill in for this step" className="mt-5 rounded-xl border p-4"><p className="mb-3 font-medium">Fill in for this step</p><Values values={asked} typed={typed} onChange={onType} /></section>;
}

function Note({ text, onChange }: { text: string; onChange(text: string): void }) {
  const id = useId();
  return (
    <div className="mt-6">
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">Note for the timeline<Key>N</Key></label>
      <textarea id={id} value={text} maxLength={LONGEST.note} onChange={(e) => onChange(e.target.value)} rows={Math.min(8, Math.max(2, text.split("\n").length))} placeholder="What you see, in a few words" className="mt-1.5 w-full resize-none rounded-xl border border-input bg-transparent px-3.5 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30" />
    </div>
  );
}

function End({ title, heading, className, book, run, source, go, onEnd, onBack, onForget }: { title: TitleRef; heading: string; className: string; book: Runbook; run: Run; source?: string; go(step: number): void; onEnd(): void; onBack(): void; onForget(): void }) {
  const [state, copy] = useCopy();
  const report = () => reportOf(run, book, { source, now: Date.now(), ahead: -new Date(run.started).getTimezoneOffset() });
  const done = resultsOf(run);
  const open = book.steps.flatMap((s, i) => (done.has(s.id) ? [] : [i]));
  return (
    <main className={className}>
      <h2 ref={title} tabIndex={-1} className={heading}>{run.ended ? `Over after ${lasted(run.ended - run.started)}` : "The timeline so far"}</h2>
      <p className="mt-3 text-lg text-muted-foreground">Copy it into your incident report. It holds what you did and wrote. What happened, why, and what you change is for you to fill in.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="lg" className="h-13 px-5 text-base" onClick={() => void copy(report())}>{state === "copied" ? <Check /> : <Copy />} <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "It could not be copied" : "Copy as Markdown"}</span></Button>
        <Button size="lg" variant="outline" className="h-13 px-5 text-base" onClick={() => download(new Blob([report()], { type: "text/markdown" }), `incident-${fileName(book.title)}.md`)}><Download /> Download</Button>
        {!run.ended && <Button size="lg" variant="outline" className="h-13 px-5 text-base" onClick={onEnd}><CircleCheck /> End the run</Button>}
        <Button size="lg" variant="ghost" className="h-13 px-4 text-base" onClick={onBack}><ArrowLeft /> Back to the steps</Button>
      </div>
      {open.length > 0 && (
        <section className="mt-8">
          <h3 className="font-semibold">{open.length === 1 ? "One step has" : `${open.length} steps have`} no result</h3>
          <ul className="mt-2 grid gap-1.5">{open.map((i) => <li key={i}><button type="button" onClick={() => go(i)} className="flex min-h-11 w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left outline-none hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50"><span className="w-5 shrink-0 text-sm text-muted-foreground tabular-nums">{i + 1}</span><span className="min-w-0 flex-1 wrap-anywhere">{book.steps[i].title}</span><ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden /></button></li>)}</ul>
        </section>
      )}
      <pre aria-label="The timeline as Markdown" tabIndex={0} className="mt-8 rounded-xl border bg-card p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50">{report()}</pre>
      <div className="mt-6"><Forget onForget={onForget}>Delete it from this browser</Forget></div>
    </main>
  );
}
