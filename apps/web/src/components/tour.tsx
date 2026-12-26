import { ChevronsLeft, ChevronsRight, Pause, Play, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { PresentFrame } from "@/components/embed";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Canvas } from "@/lib/canvas";
import { type Step, stepsIn } from "@/lib/tour";
import { nameOf, say, useVoices, VOICES, voices } from "@/lib/voices";

/** The next diagram or deck opens out of sight when it is this many steps away. */
const NEAR = 8;
/** How long a diagram or deck may take until it says something. */
const PATIENCE = 15_000;
const LENGTH = "md2magic-tour";
const label = "text-xs font-normal text-muted-foreground";

function wasFull() {
  try {
    return localStorage.getItem(LENGTH) === "full";
  } catch {
    return false;
  }
}

/** What a tour says first. */
export const firstWords = (canvas: Canvas, root: HTMLElement) => stepsIn(root, canvas, !wasFull()).flatMap((s) => ("say" in s ? [s.say] : [])).slice(0, 12);

/** Reads the file aloud from top to end. Diagrams and slides open, play, and close again. */
export function Tour({ canvas, root, onTopic, onClose }: { canvas: Canvas; root: HTMLElement; onTopic(id: string): void; onClose(): void }) {
  const [full, setFull] = useState(wasFull);
  const steps = useMemo(() => stepsIn(root, canvas, !full), [root, canvas, full]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [waiting, setWaiting] = useState(false);
  /** What a diagram or deck is saying. */
  const [heard, setHeard] = useState({ at: -1, text: "" });
  const { voice, loading, broken } = useVoices();
  // The full voices are slow on some computers, and take a while to download.
  const [slow, setSlow] = useState(false);
  if (slow && !waiting) setSlow(false);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, [waiting]);
  const step = steps[at] as Step | undefined;
  const words = step && "say" in step ? step.say : "";
  const over = !step;

  const go = (to: number) => setAt(Math.max(0, Math.min(steps.length, to)));
  const starts = useMemo(() => steps.flatMap((s, i) => (i === 0 || steps[i - 1].topic !== s.topic ? [i] : [])), [steps]);
  const topic = starts.findLastIndex((i) => i <= Math.min(at, steps.length - 1));
  const next = useEffectEvent((from: number) => from === at && go(at + 1));

  // Where it is on the page.
  const there = useEffectEvent((id: string) => onTopic(id));
  useEffect(() => {
    if (!step) return;
    there(step.topic);
    if ("say" in step) step.el.dataset.tour = "";
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    step.el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    return () => void delete step.el.dataset.tour;
  }, [step]);

  // What comes next is made meanwhile.
  useEffect(() => {
    voices.want(steps.slice(at).flatMap((s) => ("say" in s ? [s.say] : [])).slice(0, 30), words ? 3 : 0);
  }, [steps, at, words, voice]);
  useEffect(() => () => voices.want([], 0), []);

  useEffect(() => {
    if (!words || !playing) return;
    let pause: ReturnType<typeof setTimeout>;
    const last = steps[at + 1]?.topic !== steps[at].topic;
    const stop = say(words, () => (pause = setTimeout(() => next(at), last ? 700 : 300)), setWaiting);
    return () => {
      clearTimeout(pause);
      stop();
    };
  }, [words, playing, at, steps, voice]);

  // What does not open must not stop the tour.
  const silent = !!step && "show" in step && playing && heard.at !== at;
  useEffect(() => {
    if (!silent) return;
    const timer = setTimeout(() => next(at), PATIENCE);
    return () => clearTimeout(timer);
  }, [silent, at]);

  // A click on something that is read goes on from there.
  const pick = useEffectEvent((e: MouseEvent) => {
    const el = e.target as Element;
    if (el.closest("a, button, input, iframe")) return;
    const to = steps.findIndex((s) => "say" in s && s.el.contains(el));
    if (to < 0) return;
    setAt(to);
    setPlaying(true);
  });
  const key = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented && !(step && "show" in step) && !document.querySelector("[role=menu]")) onClose();
  });
  useEffect(() => {
    const click = (e: MouseEvent) => pick(e);
    const press = (e: KeyboardEvent) => key(e);
    root.addEventListener("click", click);
    addEventListener("keydown", press);
    return () => {
      root.removeEventListener("click", click);
      removeEventListener("keydown", press);
    };
  }, [root]);

  const showAt = steps.findIndex((s, i) => i >= at && i <= at + NEAR && "show" in s);
  const show = steps[showAt] as Step | undefined;
  const title = canvas.topics.find((t) => t.id === (step ?? steps.at(-1))?.topic)?.title;
  const text = over ? "That was the whole file." : words || (heard.at === at ? heard.text : "");
  const status = broken && voice !== "device"
    ? "The natural voice did not load, so this is your device's."
    : waiting
      ? loading !== null ? `Getting the voice, ${loading}%. Only once.` : "Preparing the voice…"
      : `${topic + 1} of ${starts.length} · ${title}`;
  const restart = (more: () => void) => {
    // The same topic, in the new steps.
    more();
    setAt(0);
  };
  return (
    <>
      {show && "show" in show && (
        <PresentFrame key={showAt} show={show.show} ahead={showAt !== at} tour={{ play: showAt === at && playing, brief: !full }}
          onSaying={(said) => setHeard({ at: showAt, text: said })} onPlayed={() => setTimeout(() => next(showAt), 600)} onClose={() => next(showAt)} />
      )}
      <div id="tour" role="group" aria-label="Tour" className="fixed inset-x-0 bottom-0 z-[60] h-(--tour) border-t bg-card shadow-[0_-8px_30px_rgb(0_0_0/0.18)]">
        <div aria-hidden className="h-0.5 bg-muted"><div className="h-full bg-blue-500 transition-[width] duration-500" style={{ width: `${(100 * at) / Math.max(1, steps.length)}%` }} /></div>
        <div className="flex h-full items-center gap-2 px-3 pb-0.5 max-sm:flex-wrap max-sm:content-center sm:px-5">
          <Button variant="outline" size="icon" aria-label="Previous topic" title="Previous topic" disabled={at === 0} onClick={() => go(at > starts[topic] ? starts[topic] : starts[topic - 1] ?? 0)}><ChevronsLeft /></Button>
          {over
            ? <Button className="w-24" onClick={() => { setAt(0); setPlaying(true); }}><RotateCcw /> Again</Button>
            : <Button className="w-24" onClick={() => setPlaying(!playing)}>{playing ? <><Pause /> Pause</> : <><Play /> Play</>}</Button>}
          <Button variant="outline" size="icon" aria-label="Next topic" title="Next topic" disabled={over} onClick={() => go(starts[topic + 1] ?? steps.length)}><ChevronsRight /></Button>
          <div className="min-w-0 flex-1 px-2 max-sm:order-first max-sm:basis-full max-sm:px-0">
            <p className="truncate text-sm font-medium" title={text}>{text || "\u00a0"}</p>
            <p role="status" className="truncate text-xs text-muted-foreground tabular-nums">{over ? "Press Again to hear it once more." : status}</p>
          </div>
          {slow && voice.includes("_") && !broken && <Button variant="secondary" size="sm" title="A smaller voice that is ready sooner" onClick={() => voices.choose("eleanor")}>Use Eleanor</Button>}
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" aria-label="Voice and length" title="Voice and length" className="max-sm:ml-auto"><SlidersHorizontal /> <span className="max-sm:hidden">{nameOf(voice)}</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="z-[70] w-72">
              <DropdownMenuLabel className={label}>How much is read</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={full ? "full" : "short"} onValueChange={(v) => restart(() => {
                setFull(v === "full");
                try {
                  localStorage.setItem(LENGTH, v);
                } catch {} // Private windows may refuse.
              })}>
                <DropdownMenuRadioItem value="short">Summary <span className="text-muted-foreground">the main points</span></DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="full">Everything <span className="text-muted-foreground">all text and steps</span></DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={voice} onValueChange={(v) => voices.choose(v)}>
                {VOICES.map((g) => (
                  <div key={g.about}>
                    <DropdownMenuLabel className={label}>{g.about}</DropdownMenuLabel>
                    {g.voices.map(([id, name, how]) => <DropdownMenuRadioItem key={id} value={id}>{name} <span className="text-muted-foreground">{how}</span></DropdownMenuRadioItem>)}
                    <DropdownMenuSeparator />
                  </div>
                ))}
                <DropdownMenuRadioItem value="device">Voice of this device</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className={label}>The voice is made on your computer. The text is not sent anywhere.</DropdownMenuLabel>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" aria-label="End the tour" title="End the tour (Esc)" onClick={onClose}><X /></Button>
        </div>
      </div>
    </>
  );
}
