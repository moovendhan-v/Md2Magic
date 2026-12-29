import { ChevronLeft, ChevronRight, MousePointerClick, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { type Act, STOPS, voiceOf } from "@/lib/site-tour";

const QUIET = "md2magic-tour-quiet";
/** Seconds: the pause after a stop, how long the pointer is on its way, and how long to wait for a sound that does not come. */
const GAP = 0.8;
const AHEAD = 1.3;
const PATIENCE = 4;
const LETTER = 0.06;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const hasIt = (el: Element, act: Pick<Act, "until">) => !!act.until && el.getAttribute(act.until[0]) === act.until[1];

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

/** Goes through the landing page by itself: it scrolls, a pointer uses the examples, and a voice says what they are. */
export function SiteTour({ className }: { className?: string }) {
  // A link with ?tour opens it. It waits for Play, as a page that nobody has clicked in may not make a sound.
  const [at, setAt] = useState<number | null>(() => (new URLSearchParams(location.search).has("tour") ? 0 : null));
  const [plays, setPlays] = useState(false);
  const [over, setOver] = useState(false);
  const [quiet, setQuiet] = useState(() => { try { return !!localStorage.getItem(QUIET); } catch { return false; } });
  const opener = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const voice = useRef<HTMLAudioElement>(null);
  const clock = useRef({ now: 0, silent: false });
  const acts = useRef({ begun: 0, done: 0, before: "" });
  const glide = useRef(0);
  const glides = useRef(false);
  const open = at !== null;
  const stop = at === null ? undefined : STOPS[at];
  const last = at === STOPS.length - 1;

  /** Has to run within the click, or Safari keeps it silent. */
  const load = (i: number, sound: boolean) => {
    const audio = (voice.current ??= new Audio());
    audio.src = voiceOf(STOPS[i]);
    audio.muted = quiet;
    if (sound) play();
  };
  const play = () => {
    voice.current?.play().catch((e: Error) => {
      if (e.name === "NotAllowedError") setPlays(false);
      else if (e.name !== "AbortError") clock.current.silent = true;
    });
  };
  /** Puts back what a stop has switched off. */
  const tidy = () => {
    const back = stop?.back;
    const el = back && find(back.on);
    if (el && !hasIt(el, back)) press(el);
  };
  const to = (i: number, sound = plays) => {
    tidy();
    clock.current = { now: 0, silent: false };
    acts.current = { begun: 0, done: 0, before: "" };
    setOver(false);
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
  const pause = useEffectEvent(() => {
    cancelAnimationFrame(glide.current);
    glides.current = false;
    if (!plays) return;
    voice.current?.pause();
    setPlays(false);
  });
  const close = () => {
    tidy();
    cancelAnimationFrame(glide.current);
    voice.current?.pause();
    setPlays(false);
    setAt(null);
    opener.current?.focus({ preventScroll: true });
  };
  const finish = useEffectEvent(() => {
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

  const tick = useEffectEvent((dt: number, waited: number) => {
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
      if (el) {
        const goal = () => {
          const box = el.getBoundingClientRect();
          return box.top < 24 ? box.top - 24 : Math.max(0, Math.min(box.bottom - free() + 24, box.top - 24));
        };
        if (Math.abs(goal()) > 1) scrollBy(goal);
      }
    } else if (act && a.done < a.begun && c.now >= act.at) {
      const el = find(act.on);
      if (el && act.type && el instanceof HTMLTextAreaElement) {
        a.before ||= el.value;
        const n = Math.min(act.type.length, Math.floor((c.now - act.at) / LETTER));
        const text = a.before + act.type.slice(0, n);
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
    if (line.current) line.current.style.transform = `scaleX(${Math.min(1, c.now / stop.seconds)})`;
    if (c.now >= stop.seconds + GAP) finish();
    return c.now > before ? 0 : waited + dt;
  });
  /** The pointer runs after what it is about to use, also while the page scrolls. */
  const follow = useEffectEvent((place: { x: number; y: number }, dt: number) => {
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
  }, [plays]);

  // The next words are there before they are needed.
  useEffect(() => {
    if (!plays || at === null || !STOPS[at + 1]) return;
    const next = new Audio();
    next.preload = "auto";
    next.src = voiceOf(STOPS[at + 1]);
  }, [at, plays]);

  // Whoever scrolls or uses the page wants to look around.
  const key = useEffectEvent((e: KeyboardEvent) => {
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
    const own = (e: Event) => { if (e.isTrusted && !bar.current?.contains(e.target as Node)) pause(); };
    for (const type of ["wheel", "touchmove", "pointerdown"]) addEventListener(type, own, by);
    addEventListener("keydown", (e) => key(e), { signal: ended.signal });
    bar.current?.querySelector<HTMLElement>("[data-play]")?.focus({ preventScroll: true });
    return () => { ended.abort(); document.body.removeAttribute("data-touring"); };
  }, [open]);
  useEffect(() => () => { voice.current?.pause(); cancelAnimationFrame(glide.current); }, []);

  return (
    <>
      <Button ref={opener} size="lg" variant="outline" className={className} onClick={() => to(0, true)}><MousePointerClick /> Take the tour</Button>
      {stop && createPortal(
        <>
          <div ref={pointer} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[60] opacity-0 transition-opacity duration-300">
            <svg viewBox="0 0 24 24" className="size-9 drop-shadow-lg"><path d="M4 2.5 20 11l-6.8 2.1L9.6 20z" className="fill-zinc-950 stroke-white" strokeWidth={1.6} strokeLinejoin="round" /></svg>
            <span className="absolute -top-5 -left-4 size-12 rounded-full border-4 border-white bg-zinc-950/30 opacity-0" />
          </div>
          <section ref={bar} aria-label="Tour" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl animate-in overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl duration-300 fade-in-0 slide-in-from-bottom-6 motion-reduce:animate-none">
            <div aria-hidden className="flex gap-1 px-4 pt-3 sm:px-5">
              {STOPS.map((s, i) => (
                <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/15">
                  {i < at! || over ? <span className="block h-full bg-foreground" /> : i === at && <span ref={line} className="block h-full origin-left bg-foreground" style={{ transform: "scaleX(0)" }} />}
                </span>
              ))}
            </div>
            <div className="min-h-29 px-4 pt-3 sm:min-h-20 sm:px-5" aria-live={plays && !quiet ? "off" : "polite"}>
              <h2 className="font-display text-lg font-bold">{stop.title}</h2>
              <p className="mt-0.5 text-pretty text-muted-foreground">{stop.text}</p>
            </div>
            <div className="flex items-center gap-1 p-2 sm:px-3">
              <Button size="icon-lg" variant="ghost" className="size-10" aria-label="Back" disabled={!at} onClick={() => to(at! - 1)}><ChevronLeft /></Button>
              <Button data-play size="lg" onClick={toggle} className="h-10 min-w-26">{over ? <><RotateCcw /> Again</> : plays ? <><Pause /> Pause</> : <><Play /> Play</>}</Button>
              <Button size="icon-lg" variant="ghost" className="size-10" aria-label="Next" disabled={last} onClick={() => to(at! + 1)}><ChevronRight /></Button>
              <span className="ml-2 text-sm text-muted-foreground tabular-nums">{at! + 1} of {STOPS.length}</span>
              <Button size="icon-lg" variant="ghost" className="ml-auto size-10" aria-label="Voice" aria-pressed={!quiet} title={quiet ? "Turn the voice on" : "Turn the voice off"} onClick={() => {
                if (voice.current) voice.current.muted = !quiet;
                setQuiet(!quiet);
                try { if (quiet) localStorage.removeItem(QUIET); else localStorage.setItem(QUIET, "1"); } catch { /* It holds until the page is left. */ }
              }}>{quiet ? <VolumeX /> : <Volume2 />}</Button>
              <Button size="icon-lg" variant="ghost" className="size-10" aria-label="End the tour" title="End the tour" onClick={close}><X /></Button>
            </div>
          </section>
        </>,
        document.body,
      )}
    </>
  );
}
