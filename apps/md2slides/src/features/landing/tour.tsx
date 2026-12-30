"use client";

import { Braces, Clapperboard, Database, FileText, Image, LayoutGrid, Network, Pause, Play, Presentation, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/* The tour of a front page. All md2 sites have the same file, and each has its own stops.
   The words are recorded in public/tour, so a new text needs a new recording, and `seconds` is how long that is. */

export interface Act {
  /** Seconds into the recording. */
  at: number;
  on: string;
  /** What the element says of itself afterwards. If it does already, it is not pressed. */
  until?: readonly [attribute: string, value: string];
  /** Is written into the text that is there: behind `after`, or at the end. */
  type?: string;
  after?: string;
  /** Is only looked at. The page scrolls if it is out of sight. */
  see?: true;
  /** What has to be in sight instead on a phone, where it is not beside the button. */
  show?: string;
}
export interface Stop {
  id: string;
  title: string;
  /** The subtitles: from which second each is shown. */
  says: readonly (readonly [from: number, text: string])[];
  seconds: number;
  view: string;
  acts?: readonly Act[];
  /** Shows the other apps, and which of them each subtitle is about. */
  apps?: readonly string[];
}
export const voiceOf = (stop: Stop) => `/tour/${stop.id}.mp3`;

const QUIET = "tour-quiet";
/** Seconds: the pause after a stop, how long the pointer is on its way, and how long to wait for a sound that does not come. */
const GAP = 0.8;
const AHEAD = 1.3;
const PATIENCE = 4;
const LETTER = 0.06;
/** Milliseconds: until the tour is offered, and until its buttons fade when nobody moves the mouse. */
const OFFER = 1500;
const IDLE = 2500;
/** Black that fades out upwards, without an edge. White text on its lower half can be read on every colour of the page. */
const SHADE = { backgroundImage: "linear-gradient(to top, rgb(0 0 0 / .94), rgb(0 0 0 / .91) 32%, rgb(0 0 0 / .82) 52%, rgb(0 0 0 / .46) 74%, rgb(0 0 0 / .14) 91%, transparent)" };
const RISE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes tour-rise { from { opacity: 0; transform: translateY(6rem) } }
@keyframes tour-word { from { opacity: 0; transform: translateY(.5rem) } }
@keyframes tour-fade { from { opacity: 0 } }
@keyframes tour-ring { 75%, to { opacity: 0; transform: scale(2) } }
.tour-rise { animation: tour-rise .7s ${RISE} both }
.tour-fade { animation: tour-fade .5s ease-out both }
.tour-word { animation: tour-word .3s ease-out both }
.tour-ring { animation: tour-ring 2.4s cubic-bezier(0,0,.2,1) infinite }
@media (prefers-reduced-motion: reduce) { .tour-rise, .tour-fade, .tour-word, .tour-ring { animation: none } .tour-ring { display: none } }`;
/** The buttons in the middle can be over anything, so they bring their own black. */
const MIDDLE = "border border-white/20 bg-black/65 backdrop-blur-sm hover:bg-black/85 active:scale-95";
const SMALL = "size-11 hover:bg-white/15 [&>svg]:size-5";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const hasIt = (el: Element, act: Pick<Act, "until">) => !!act.until && el.getAttribute(act.until[0]) === act.until[1];

/** The apps, which are shown together and suggested at the end. */
const APPS = [
  { name: "Md2Magic", about: "All of it on one page", icon: LayoutGrid, look: "bg-zinc-50 text-zinc-950" },
  { name: "md2docs", about: "Markdown becomes Word and PDF", icon: FileText, look: "bg-[#f5a81c] text-zinc-950" },
  { name: "md2slides", about: "Decks from plain text", icon: Presentation, look: "bg-[#2a5cf0] text-white" },
  { name: "md2arch", about: "Diagrams from a few lines", icon: Network, look: "bg-[#7443e6] text-white" },
  { name: "md2db", about: "Why every table is there", icon: Database, look: "bg-[#047857] text-white" },
  { name: "md2api", about: "API docs that people can try", icon: Braces, look: "bg-[#0e7490] text-white" },
  { name: "md2video", about: "Text becomes a film", icon: Clapperboard, look: "bg-[#be123c] text-white" },
  { name: "md2image", about: "Text becomes every image", icon: Image, look: "bg-[#a21caf] text-white" },
];

/** Always the newest version of a function, under one name that does not change. */
function useLatest<A extends unknown[], R>(fn: (...args: A) => R) {
  const newest = useRef(fn);
  useLayoutEffect(() => { newest.current = fn; });
  return useCallback((...args: A) => newest.current(...args), []);
}

/** As a mouse would, but the keyboard stays where it is. Tabs listen to the press, not to the click. */
function press(el: HTMLElement) {
  const held = document.activeElement;
  for (const type of ["pointerdown", "mousedown", "mouseup"]) el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0 }));
  el.click();
  if (held instanceof HTMLElement && document.activeElement !== held) held.focus({ preventScroll: true });
}
function write(el: HTMLElement, text: string) {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(el, text);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

const never = () => () => {};
/** The page is made on the server, where there is no window. The tour comes after that.
    `children` is the button with which one starts to use the app, as at the end of the page. The tour ends with it. */
export function Tour({ here: app, stops, children }: { here: string; stops: readonly Stop[]; children: ReactNode }) {
  const here = useSyncExternalStore(never, () => true, () => false);
  return here ? <Guide here={app} stops={stops} start={children} /> : null;
}

/** Goes through the page by itself: it scrolls, a pointer uses the examples, and a voice says what they are. */
function Guide({ here, stops, start }: { here: string; stops: readonly Stop[]; start: ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const [said, setSaid] = useState(0);
  const [plays, setPlays] = useState(false);
  const [over, setOver] = useState(false);
  const [quiet, setQuiet] = useState(() => { try { return !!localStorage.getItem(QUIET); } catch { return false; } });
  const offered = useOffer();
  /** The buttons in the middle and at the bottom are there while someone moves the mouse or presses a key, and always when it is paused. */
  const [near, setNear] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const voice = useRef<HTMLAudioElement | null>(null);
  const clock = useRef({ now: 0, silent: false });
  const acts = useRef({ begun: 0, done: 0, before: "" });
  const glide = useRef(0);
  const glides = useRef(false);
  const open = at !== null;
  const stop = at === null ? undefined : stops[at];
  const last = at === stops.length - 1;

  /** Has to run within the click, or Safari keeps it silent. */
  const load = (i: number, sound: boolean) => {
    const audio = (voice.current ??= new Audio());
    audio.src = voiceOf(stops[i]);
    audio.muted = quiet;
    if (sound) play();
  };
  const play = () => {
    voice.current?.play().catch((e: Error) => {
      if (e.name === "NotAllowedError") setPlays(false);
      else if (e.name !== "AbortError") clock.current.silent = true;
    });
  };
  const to = (i: number, sound = plays) => {
    clock.current = { now: 0, silent: false };
    acts.current = { begun: 0, done: 0, before: "" };
    setOver(false);
    setSaid(0);
    setAt(i);
    setPlays(sound);
    load(i, sound);
  };
  const toggle = () => {
    if (over) return to(0, true);
    if (plays) voice.current?.pause();
    else if (!voice.current?.src) load(at!, true);
    else if (!voice.current.ended) play();
    setPlays(!plays);
  };
  const close = () => {
    cancelAnimationFrame(glide.current);
    voice.current?.pause();
    setPlays(false);
    setAt(null);
  };
  const pause = useLatest(() => {
    cancelAnimationFrame(glide.current);
    glides.current = false;
    // Behind the last picture is the page, for whoever goes on by hand.
    if (over) return close();
    if (!plays) return;
    voice.current?.pause();
    setPlays(false);
  });
  const hidden = useLatest(() => plays && !near);
  const finish = useLatest(() => {
    if (!last) return to(at! + 1);
    setPlays(false);
    setOver(true);
  });

  /** Scrolls to where `goal` says, which is asked again on the way: parts of the page load late. */
  const scrollBy = useCallback((goal: () => number) => {
    cancelAnimationFrame(glide.current);
    const from = scrollY;
    const time = calm() ? 0 : Math.min(1600, 700 + Math.abs(goal()) * 0.35);
    const began = performance.now();
    glides.current = true;
    const step = (now: number) => {
      const p = time ? Math.min(1, (now - began) / time) : 1;
      const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      scrollTo({ top: from + (scrollY + goal() - from) * eased, behavior: "instant" });
      glides.current = p < 1;
      if (p < 1) glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  }, []);
  /** What of the window the bar leaves free. */
  const free = () => innerHeight - (bar.current?.offsetHeight ?? 0) - 24;

  // To the stop, when it comes and when someone goes on after looking around.
  useEffect(() => {
    const el = stop && find(stop.view);
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).paddingTop);
    scrollBy(() => {
      const box = el.getBoundingClientRect();
      const [top, height] = [box.top + pad, box.height - pad];
      return top - Math.max(24, (free() - height) / 2);
    });
  }, [stop, plays, scrollBy]);

  const tick = useLatest((dt: number, waited: number) => {
    if (!stop) return 0;
    const audio = voice.current;
    const c = clock.current;
    const before = c.now;
    if (audio && !c.silent && !audio.ended && !audio.error) {
      c.now = Math.max(c.now, audio.currentTime);
      // The sound does not come. The tour goes on with the words alone.
      if (waited > PATIENCE) { c.silent = true; audio.pause(); }
    } else c.now += dt;
    const list = stop.acts ?? [];
    const a = acts.current;
    const act = list[a.begun - 1];
    if (a.begun === a.done && list[a.begun] && !glides.current && c.now >= list[a.begun].at - AHEAD) {
      const next = list[a.begun++];
      const el = find(next.on);
      const seen = (next.show && innerWidth < 1024 && find(next.show)) || el;
      if (el && seen) {
        const goal = () => {
          const box = seen.getBoundingClientRect();
          return box.top < 24 ? box.top - 24 : Math.max(0, Math.min(box.bottom - free() + 24, box.top - 24));
        };
        if (Math.abs(goal()) > 1) scrollBy(goal);
        // Or it is beside what can be seen of a row, on a phone.
        const { left, right } = el.getBoundingClientRect();
        if (left < 0 || right > innerWidth) el.parentElement?.scrollBy({ left: left - 24, behavior: calm() ? "instant" : "smooth" });
      }
    } else if (act && a.done < a.begun && c.now >= act.at) {
      const el = find(act.on);
      if (el && act.type && el instanceof HTMLTextAreaElement) {
        a.before ||= el.value;
        const n = Math.min(act.type.length, Math.floor((c.now - act.at) / LETTER));
        const from = act.after ? a.before.indexOf(act.after) + act.after.length : a.before.length;
        const text = a.before.slice(0, from) + act.type.slice(0, n) + a.before.slice(from);
        if (el.value !== text) write(el, text);
        if (n === act.type.length) a.done++;
      } else {
        if (el && !act.see) {
          if (!hasIt(el, act)) press(el);
          if (!calm()) pointer.current?.lastElementChild?.animate([{ transform: "scale(.2)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }], { duration: 550, easing: "ease-out" });
        }
        a.done++;
      }
    }
    setSaid(Math.max(0, stop.says.filter(([from]) => c.now >= from).length - 1));
    if (line.current) line.current.style.transform = `scaleX(${Math.min(1, c.now / stop.seconds)})`;
    if (c.now >= stop.seconds + GAP) finish();
    return c.now > before ? 0 : waited + dt;
  });
  /** The pointer runs after what it is about to use, also while the page scrolls. */
  const follow = useLatest((place: { x: number; y: number }, dt: number) => {
    const el = pointer.current;
    const act = stop?.acts?.[acts.current.begun - 1];
    const goal = act && !act.see ? find(act.on)?.getBoundingClientRect() : undefined;
    if (!el) return;
    el.style.opacity = goal ? "1" : "0";
    if (!goal) return;
    const k = calm() ? 1 : 1 - Math.exp(-dt * 6);
    const x = goal.left + Math.min(goal.width * 0.6, 190);
    const y = goal.top + (act!.type ? Math.min(goal.height - 30, free() - goal.top - 40) : goal.height * 0.6);
    place.x += (x - place.x) * k;
    place.y += (y - place.y) * k;
    el.style.transform = `translate(${place.x}px, ${place.y}px)`;
  });
  useEffect(() => {
    if (!plays) return;
    let frame = 0;
    let then = performance.now();
    let waited = 0;
    const place = { x: innerWidth / 2, y: innerHeight / 2 };
    const run = (now: number) => {
      // Not more than a moment at once, for when the window was in the background.
      const dt = Math.min(0.1, (now - then) / 1000);
      then = now;
      waited = tick(dt, waited);
      follow(place, dt);
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [plays, tick, follow]);

  // The next words are there before they are needed.
  useEffect(() => {
    if (!plays || at === null || !stops[at + 1]) return;
    const next = new Audio();
    next.preload = "auto";
    next.src = voiceOf(stops[at + 1]);
  }, [at, plays, stops]);

  // Whoever scrolls or uses the page wants to look around.
  const key = useLatest((e: KeyboardEvent) => {
    if (e.key === "Escape" && !(e.target as Element).closest?.("[role=menu], [role=dialog]")) return close();
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [role=menu], [role=tablist]")) return;
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) return pause();
    if (e.key === "ArrowRight" && !last) to(at! + 1);
    else if (e.key === "ArrowLeft" && at) to(at - 1);
    else if (e.key === " " && !(e.target as Element).closest?.("button, a, [role=button]")) toggle();
    else return;
    e.preventDefault();
  });
  useEffect(() => {
    if (!open) return;
    document.body.setAttribute("data-touring", "");
    const ended = new AbortController();
    const by = { signal: ended.signal, passive: true, capture: true };
    const own = (e: Event) => {
      const tap = e.type === "pointerdown";
      if (!e.isTrusted || (e.type !== "wheel" && (e.target as Element).closest?.("[data-guide]"))) return;
      // As in a video: the first tap only brings the buttons.
      if (tap && (e as PointerEvent).pointerType === "touch" && hidden()) return;
      pause();
    };
    let timer = 0;
    const show = () => { setNear(true); clearTimeout(timer); timer = window.setTimeout(() => setNear(false), IDLE); };
    // Not for what the tour presses itself.
    addEventListener("pointermove", (e) => { if (e.isTrusted && e.pointerType === "mouse") show(); }, by);
    show();
    for (const type of ["wheel", "touchmove", "pointerdown"]) addEventListener(type, own, by);
    addEventListener("keydown", (e) => { show(); key(e); }, { signal: ended.signal });
    addEventListener("pointerdown", (e) => { if (e.isTrusted) show(); }, by);
    find("[data-play]")?.focus({ preventScroll: true });
    return () => { clearTimeout(timer); ended.abort(); document.body.removeAttribute("data-touring"); };
  }, [open, pause, hidden, key]);
  useEffect(() => { if (over) find("[data-start] :is(a, button)")?.focus({ preventScroll: true }); }, [over]);
  useEffect(() => () => { voice.current?.pause(); cancelAnimationFrame(glide.current); }, []);

  const shown = near || !plays;
  return createPortal(
    <>
      <style>{CSS}</style>
      {!open && (
        <div className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex h-72 items-end justify-center pb-[max(2rem,env(safe-area-inset-bottom))] transition-[transform,translate,opacity,visibility] duration-1000 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${offered ? "" : "invisible translate-y-full opacity-0"}`} style={SHADE}>
          <button type="button" onClick={() => to(0, true)} className={`group flex items-center gap-4 rounded-full p-2 pr-6 text-left text-white outline-none transition-[transform,translate,opacity] duration-1000 ease-[cubic-bezier(.16,1,.3,1)] focus-visible:ring-[3px] focus-visible:ring-white motion-reduce:transition-none ${offered ? "pointer-events-auto delay-300" : "translate-y-10 opacity-0"}`}>
            <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-white text-zinc-950 transition-transform duration-300 group-hover:scale-[1.08] motion-reduce:transition-none">
              <span aria-hidden className="absolute inset-0 tour-ring rounded-full bg-white/50" />
              <Play className="relative ml-1 size-6 fill-current" aria-hidden />
            </span>
            <span>
              <span className="display block font-display text-2xl font-extrabold tracking-tight">Take the tour</span>
              <span className="block text-white/80">See it all in under 2 minutes</span>
            </span>
          </button>
        </div>
      )}
      {stop && (
        <>
          <div ref={pointer} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[60] opacity-0 transition-opacity duration-300">
            <svg viewBox="0 0 24 24" className="size-9 drop-shadow-lg"><path d="M4 2.5 20 11l-6.8 2.1L9.6 20z" className="fill-zinc-950 stroke-white" strokeWidth={1.6} strokeLinejoin="round" /></svg>
            <span className="absolute -top-5 -left-4 size-12 rounded-full border-4 border-white bg-zinc-950/30 opacity-0" />
          </div>
          {(over || stop.apps) && <Apps here={here} start={start} lit={over ? undefined : stop.apps?.slice(0, said + 1)} onAgain={over ? () => to(0, true) : undefined} onClose={close} />}
          {!over && <div data-guide role="group" aria-label="Tour buttons" className={`pointer-events-none fixed inset-0 z-[60] flex items-center justify-center gap-5 bg-black/25 text-white transition-opacity duration-300 sm:gap-10 ${shown ? "" : "opacity-0"}`}>
            <Control label="Back" disabled={!at} className={`size-14 [&>svg]:size-6 ${MIDDLE} ${shown ? "pointer-events-auto" : ""}`} onClick={() => to(at! - 1)}><SkipBack className="fill-current" /></Control>
            <Control label={plays ? "Pause" : "Play"} data-play className={`size-20 [&>svg]:size-9 ${MIDDLE} ${shown ? "pointer-events-auto" : ""}`} onClick={toggle}>{plays ? <Pause className="fill-current" /> : <Play className="ml-1 fill-current" />}</Control>
            <Control label="Next" disabled={last} className={`size-14 [&>svg]:size-6 ${MIDDLE} ${shown ? "pointer-events-auto" : ""}`} onClick={() => to(at! + 1)}><SkipForward className="fill-current" /></Control>
          </div>}
          <Control data-guide label="End the tour" className={`fixed top-[max(.75rem,env(safe-area-inset-top))] right-3 z-[61] size-12 text-white [&>svg]:size-6 sm:right-5 ${MIDDLE} ${shown ? "" : "pointer-events-none opacity-0"}`} onClick={close}><X /></Control>
          <section data-guide aria-label="Tour" className={`pointer-events-none fixed inset-x-0 bottom-0 z-[60] tour-rise ${over ? "max-lg:hidden" : ""} pt-24 text-white`} style={over || stop.apps ? undefined : SHADE}>
            <div ref={bar} className="mx-auto max-w-7xl px-4 pb-[max(.5rem,env(safe-area-inset-bottom))] sm:px-8">
              <div className={`flex min-h-[4.5rem] items-end justify-center transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none sm:min-h-20 ${shown ? "" : "translate-y-9"}`}>
                {!over && <p key={`${at} ${said}`} aria-live={plays && !quiet ? "off" : "polite"} className="max-w-3xl tour-word text-center text-xl leading-snug font-medium text-balance sm:text-2xl">{stop.says[said][1]}</p>}
              </div>
              <div className={`mt-4 transition-opacity duration-500 ${shown ? "pointer-events-auto" : "opacity-0"}`}>
                <div aria-hidden className="flex gap-1">
                  {stops.map((s, i) => (
                    <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                      {i < at! || over ? <span className="block h-full bg-white" /> : i === at && <span ref={line} className="block h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />}
                    </span>
                  ))}
                </div>
                <div className="-mx-2.5 mt-1 flex items-center">
                  <span className="min-w-0 truncate pl-2.5 text-sm text-white/80 tabular-nums">{at! + 1} of {stops.length}<span className="max-sm:hidden"> · {stop.title}</span></span>
                  <Control label={quiet ? "Turn the voice on" : "Turn the voice off"} className={`ml-auto ${SMALL}`} onClick={() => {
                    if (voice.current) voice.current.muted = !quiet;
                    setQuiet(!quiet);
                    try { if (quiet) localStorage.removeItem(QUIET); else localStorage.setItem(QUIET, "1"); } catch { /* It holds until the page is left. */ }
                  }}>{quiet ? <VolumeX /> : <Volume2 />}</Control>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </>,
    document.body,
  );
}

/** The other apps: while the tour speaks of them, and at the end, below the button to start, where each one has a tour to go on with. */
function Apps({ here, start, lit, onAgain, onClose }: { here: string; start: ReactNode; lit?: readonly string[]; onAgain?: () => void; onClose: () => void }) {
  return (
    <div data-guide onClick={(e) => { if (onAgain && !(e.target as Element).closest("a, button")) onClose(); }} className={`tour-fade fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/[.97] px-4 pt-16 text-white sm:px-8 ${onAgain ? "pb-20" : "pointer-events-none pb-36"}`}>
      <div className="my-auto w-full max-w-7xl">
        {onAgain && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-white/20 pb-6 sm:mb-8 sm:pb-10">
              <h2 className="display font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Now it’s your turn</h2>
              <span data-start>{start}</span>
            </div>
            <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
              <h3 className="display font-display text-lg font-extrabold tracking-tight whitespace-nowrap sm:text-2xl">Or take the next tour</h3>
              <button type="button" data-play onClick={onAgain} className="flex h-11 shrink-0 items-center gap-2 rounded-lg border border-white/30 px-4 font-medium outline-none hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-white"><RotateCcw className="size-4" /> Watch again</button>
            </div>
          </>
        )}
        <ul className="grid gap-2 sm:gap-3 lg:grid-cols-7">
          {APPS.filter((a) => a.name !== here).map((a, i) => (
            <li key={a.name} className="tour-rise" style={{ animationDelay: `${i * 70}ms` }}>
              <a href={`https://${a.name.toLowerCase()}.cybertechmind.com/?tour`} className={`group pointer-events-auto flex h-full items-center gap-4 rounded-2xl p-3.5 outline-none transition duration-500 focus-visible:ring-[3px] focus-visible:ring-white motion-reduce:transition-none sm:p-5 lg:min-h-56 lg:max-xl:p-4 lg:flex-col lg:items-start ${a.look} ${!lit ? "hover:-translate-y-1" : lit.at(-1) === a.name ? "scale-[1.04]" : lit.includes(a.name) ? "" : "opacity-25"}`}>
                <a.icon className="size-7 shrink-0 lg:size-9" strokeWidth={1.75} aria-hidden />
                <span className="min-w-0 flex-1 lg:mt-auto lg:flex-none">
                  <span className="display block font-display text-lg font-extrabold tracking-tight lg:text-base xl:text-xl">{a.name}</span>
                  <span className="block text-sm leading-snug lg:text-base">{a.about}</span>
                </span>
                {onAgain && <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold"><Play className="size-3.5 fill-current" aria-hidden /> Tour</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Control({ label, className = "", ...rest }: { label: string } & ComponentProps<"button">) {
  return <button type="button" aria-label={label} title={label} className={`grid shrink-0 place-items-center rounded-full outline-none transition focus-visible:ring-[3px] focus-visible:ring-white disabled:opacity-40 ${className}`} {...rest} />;
}

/** The tour is offered after a moment, at the top of the page, and not to someone who is writing. A link with ?tour offers it at once. */
function useOffer() {
  const [due, setDue] = useState(() => new URLSearchParams(location.search).has("tour"));
  const [top, setTop] = useState(true);
  const [writes, setWrites] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDue(true), OFFER);
    const ended = new AbortController();
    const look = () => setTop(scrollY < innerHeight * 0.5);
    const focus = () => setWrites(!!document.activeElement?.matches("textarea, input"));
    look();
    addEventListener("scroll", look, { signal: ended.signal, passive: true });
    for (const type of ["focusin", "focusout"]) addEventListener(type, () => setTimeout(focus), { signal: ended.signal });
    return () => { clearTimeout(timer); ended.abort(); };
  }, []);
  return due && top && !writes;
}
