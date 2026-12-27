import { ChevronsLeft, ChevronsRight, Pause, Play, RotateCcw, Save, SlidersHorizontal, Video, X } from "lucide-react";
import { type RefObject, useCallback, useEffect, useEffectEvent, useMemo, useState } from "react";
import { isSmooth } from "@/lib/smooth";
import { PresentFrame, scriptKey, Scripts, type Showing, VoiceFrame } from "@/components/embed";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AfterTour } from "@/components/quiz";
import { type Canvas, isShown, onlyAsks } from "@/lib/canvas";
import { englishName, ownName } from "@/lib/languages";
import { showOf, type Step, stepsIn } from "@/lib/tour";
import { FilmTour, type Phase } from "@/components/film-tour";
import type { Format } from "@/lib/short";
import { SaveVoice } from "@/components/save-voice";
import { saveVoice, voiceHomeQuery, type VoicePlace } from "@/lib/api";
import { hashOf } from "@/lib/voice-file";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { OnlyEnglish } from "@/components/only-english";
import { nameOf, say, useVoices, VOICES, voices } from "@/lib/voices";

/** The next diagram or deck opens out of sight when it is this many steps away. */
const NEAR = 8;
/** How long a diagram or deck may take until it says something. */
const PATIENCE = 15_000;
/** With a longer wait than this, a quick voice reads meanwhile. */
const LONG = 60_000;
/** What was made before arrives within this time, and the estimate settles. */
const SETTLE = 3000;
const minutes = (ms: number) => `about ${Math.max(1, Math.round(ms / 60_000))} min`;
const LENGTH = "md2magic-tour";
const QUIET = "md2magic-tour-quiet";
const label = "text-xs font-normal text-muted-foreground";

/** A choice that stays for the next tour. Private windows may refuse to keep it. */
function kept(key: string, value: string) {
  try {
    return localStorage.getItem(key) === value;
  } catch {
    return false;
  }
}
function keep(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export type Lines = Map<string, string[]>;
/** All that is said in a step. */
export const saidIn = (s: Step, lines: Lines | null) => ("say" in s ? [s.say] : (lines?.get(scriptKey(s.show)) ?? []));

/** Where the voice of a file can be kept for everyone. */
export interface Saving {
  /** The whole file, which the voice is made for. */
  text: string;
  repo: string;
  file: string;
}
/** Texts whose voice someone did not want to update. They are not asked again. */
const declined = new Set<string>();

/**
 * The tour of a file and what gets it ready. With `early`, its voice is made while someone reads the page, so that it
 * can begin at once.
 */
export function TourOf({ canvas, main, touring, film, early, saving, onTopic, onClose }: { canvas: Canvas; main: RefObject<HTMLElement | null>; touring: boolean; /** It is opened to be recorded. */ film?: boolean; early: boolean; saving?: Saving; onTopic(id: string): void; onClose(): void }) {
  const [full, setFull] = useState(() => kept(LENGTH, "full"));
  const { lang } = useVoices();
  const found = canvas.topics.flatMap((t) => t.parts).filter(isShown).map(showOf);
  // The same as long as only the text around them changes.
  const key = JSON.stringify(found);
  const shows = useMemo<Showing[]>(() => JSON.parse(key), [key]);
  const [script, setScript] = useState<{ shows: Showing[]; full: boolean; lines: Lines } | null>(null);
  const lines = !shows.length ? NONE : script?.shows === shows && script.full === full ? script.lines : null;
  const ahead = useCallback(() => (main.current ? stepsIn(main.current, canvas, !full, lang).flatMap((s) => saidIn(s, lines)) : []), [main, canvas, full, lines, lang]);
  return (
    <>
      {!lang && <VoiceFrame ahead={early && lines && !touring ? ahead : null} />}
      {!lines && (early || touring) && <Scripts shows={shows} brief={!full} lang={lang} onLines={(all) => setScript({ shows, full, lines: all })} />}
      {touring && main.current && <Tour key={`${canvas.title} ${!!film}`} film={film} canvas={canvas} root={main.current} lines={lines} full={full} setFull={setFull} saving={saving} onTopic={onTopic} onClose={onClose} />}
    </>
  );
}
const NONE: Lines = new Map();

/** What is said in each topic, for a video of its own. Those with nothing below their heading are left out. */
const talksIn = (canvas: Canvas, steps: Step[], lines: Lines | null) => canvas.topics.flatMap(({ id, title }, n) => {
  const own = steps.filter((s) => s.topic === id);
  // The text before the first heading is about the file itself, as in the tour.
  return own.some((s) => "show" in s || s.el.tagName !== "H2") ? [{ id, title: n === 0 && title === "Overview" ? canvas.title : title, said: own.flatMap((s) => saidIn(s, lines)) }] : [];
});

/** Reads the file aloud from top to end. Diagrams and slides open, play, and close again. */
function Tour({ film, canvas, root, lines, full, setFull, saving, onTopic, onClose }: { film?: boolean; canvas: Canvas; root: HTMLElement; /** What the diagrams and slides say; null while that is asked. */ lines: Lines | null; full: boolean; setFull(full: boolean): void; saving?: Saving; onTopic(id: string): void; onClose(): void }) {
  /** A video can be about one topic. */
  const [only, setOnly] = useState("");
  const { voice, loading, broken, instead, lang, mute } = useVoices();
  const every = useMemo(() => stepsIn(root, canvas, !full, lang), [root, canvas, full, lang]);
  const steps = useMemo(() => every.filter((s) => !only || s.topic === only), [every, only]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [waiting, setWaiting] = useState(false);
  /** What a diagram or deck is saying. */
  const [heard, setHeard] = useState({ at: -1, text: "" });
  /** It gets ready, and begins once it can go on to the end without a stop. */
  const [preparing, setPreparing] = useState(true);
  /** Someone rather hears it now, with a wait here and there. */
  const [hurry, setHurry] = useState(false);
  /** It gets ready in the bar below, and the page stays free to read. */
  const [quiet, setQuiet] = useState(() => kept(QUIET, "yes"));
  /** It is recorded, or about to be. */
  const [filming, setFilming] = useState<Phase | null>(film ? "ask" : null);
  const [format, setFormat] = useState<Format>("wide");
  const live = filming === "title" || filming === "tour" || filming === "end";
  const step = steps[at] as Step | undefined;
  const words = step && "say" in step ? step.say : "";
  const over = !step;

  const rest = steps.slice(at).flatMap((s) => saidIn(s, lines));
  const all = steps.flatMap((s) => saidIn(s, lines));
  const { made, of } = voices.prepared(all);
  const { wait } = voices.prepared(rest);
  const natural = voice !== "device" && (!broken || (of > 0 && made === of && all.every((text) => voices.sound(text))));
  if (preparing && (!natural || over || (lines && wait === 0))) setPreparing(false);
  // It should not happen, but a computer can get slower. Then rather one longer stop than many.
  else if (!preparing && !hurry && playing && waiting && natural) setPreparing(true);
  const client = useQueryClient();
  const home = useQuery({ ...voiceHomeQuery(saving?.repo ?? "", saving?.file ?? ""), enabled: !!saving });
  const [hash, setHash] = useState("");
  const written = saving?.text;
  useEffect(() => {
    let gone = false;
    if (written !== undefined) void hashOf(written).then((h) => !gone && setHash(h));
    return () => void (gone = true);
  }, [written]);
  /** Asks before it writes to the repository. `update`: the text is another one than when the voice was saved. */
  const [asking, setAsking] = useState<"" | "save" | "update">("");
  /** Where it goes as soon as all of it is made. */
  const [sending, setSending] = useState<VoicePlace | null>(null);
  const changed = !!home.data?.push && natural && !!lines && !!hash && !!voices.savedFor && voices.savedFor !== hash && voices.hasSaved(all) && voices.unsaved(all) > 0;
  if (changed && !filming && !asking && !sending && !declined.has(hash)) setAsking("update");
  const running = playing && !preparing && !asking && (!filming || filming === "tour");

  const tooLong = preparing && natural && !!lines && !asking && !sending && !(saving && (!hash || home.isLoading)) && !!wait && wait > LONG && voices.canStandIn();
  const relieve = useEffectEvent(() => voices.standIn(wait ?? LONG));
  useEffect(() => {
    if (!tooLong) return;
    const timer = setTimeout(() => relieve(), SETTLE);
    return () => clearTimeout(timer);
  }, [tooLong]);
  useEffect(() => () => voices.back(), []);
  const isBack = voices.isBack(all);
  /** That there is no voice for the language is said once. */
  const [told, setTold] = useState(false);
  useEffect(() => {
    if (!mute) return;
    const timer = setTimeout(() => setTold(true), 12_000);
    return () => clearTimeout(timer);
  }, [mute]);
  /** What was read of the notes about the voices. */
  const [seen, setSeen] = useState<"" | "instead" | "back">("");
  const note = !instead || filming || (preparing && !quiet && playing) ? "" : isBack ? (seen === "back" ? "" : "back") : seen ? "" : "instead";
  useEffect(() => {
    if (note !== "instead" || !running) return;
    const timer = setTimeout(() => setSeen("instead"), 12_000);
    return () => clearTimeout(timer);
  }, [note, running]);
  const wantBack = () => {
    voices.back(true);
    setHurry(false);
    setSeen("");
    if (!isBack) setPreparing(true);
  };
  // Most of the time it is ready at once, and nothing flashes up.
  const [patient, setPatient] = useState(true);
  useEffect(() => {
    if (!preparing || (!playing && !quiet)) return;
    const timer = setTimeout(() => setPatient(false), 500);
    return () => {
      clearTimeout(timer);
      setPatient(true);
    };
  }, [preparing, playing, quiet]);

  const [keeping, setKeeping] = useState<{ state: "" | "busy" | "done"; wrong?: string }>({ state: "" });
  const keepable = !!saving && !instead && natural && !!lines && of > 0 && made === of && home.data?.push !== false && (keeping.state !== "" || !voices.isSaved(all));
  const keepVoice = async (to: VoicePlace) => {
    setKeeping({ state: "busy" });
    try {
      const { bytes, done } = await voices.file(all, await hashOf(saving!.text));
      await saveVoice(saving!.repo, saving!.file, bytes, to);
      done();
      void client.invalidateQueries({ queryKey: voiceHomeQuery(saving!.repo, saving!.file).queryKey });
      setKeeping({ state: "done" });
      setTimeout(() => setKeeping({ state: "" }), 4000);
    } catch (err) {
      setKeeping({ state: "", wrong: `The voice was not saved: ${err instanceof Error ? err.message : "that did not work"}` });
    }
  };

  const complete = !!sending && !!lines && of > 0 && made === of && keeping.state === "";
  const deliver = useEffectEvent(() => {
    if (sending) void keepVoice(sending);
    setSending(null);
  });
  useEffect(() => void (complete && deliver()), [complete]);
  const answered = (to?: VoicePlace) => {
    if (asking === "update") declined.add(hash);
    setAsking("");
    if (to) setSending(to);
  };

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
    step.el.scrollIntoView({ block: "center", behavior: isSmooth() ? "smooth" : "auto" });
    return () => void delete step.el.dataset.tour;
  }, [step]);

  // Someone may have read on while it got ready.
  useEffect(() => {
    if (!preparing) document.querySelector("[data-tour]")?.scrollIntoView({ block: "center", behavior: isSmooth() ? "smooth" : "auto" });
  }, [preparing]);

  // What comes next is made meanwhile.
  useEffect(() => {
    const say = (some: Step[]) => some.flatMap((s) => saidIn(s, lines));
    voices.want([...say(steps.slice(at)), ...say(steps.slice(0, at))], words ? 3 : 0);
  }, [steps, at, words, voice, lines]);
  useEffect(() => () => voices.want([], 0), []);

  useEffect(() => {
    if (!words || !running) return;
    let pause: ReturnType<typeof setTimeout>;
    const last = steps[at + 1]?.topic !== steps[at].topic;
    const stop = say(words, () => (pause = setTimeout(() => next(at), last ? 700 : 300)), setWaiting);
    return () => {
      clearTimeout(pause);
      stop();
    };
  }, [words, running, at, steps, voice]);

  // What does not open must not stop the tour.
  const silent = !!step && "show" in step && running && heard.at !== at;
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
    if (!filming && e.key === "Escape" && !e.defaultPrevented && !(step && "show" in step) && !document.querySelector("[role=menu]")) onClose();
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
  /** How much of it was said, for a video. Several lines may be the same, so it looks for one that comes now. */
  const progress = useMemo(() => {
    const before = steps.slice(0, at).flatMap((s) => saidIn(s, lines)).length;
    const now = all.indexOf(heard.at === at ? heard.text : words, before);
    return (now < 0 ? before : now) / Math.max(1, all.length);
  }, [steps, at, lines, heard, words, all]);
  const text = over ? "That was the whole file." : words || (heard.at === at ? heard.text : "");
  const status = keeping.wrong ?? (mute ? `${topic + 1} of ${starts.length} · Without sound: no ${englishName(lang!)} voice on this device` : broken && !natural && voice !== "device"
    ? "The natural voice did not load, so this is your device's."
    : waiting && !preparing ? "Preparing the voice…" : `${topic + 1} of ${starts.length} · ${title}${natural && !preparing && made < of ? ` · voice ${Math.floor((100 * made) / of)}% ready` : ""}`);
  // What is ready from the beginning on, like the lighter part of the bar under a video.
  const until = natural ? steps.findIndex((s) => voices.prepared(saidIn(s, lines)).wait !== 0 || (!lines && "show" in s)) : -1;
  const percent = (n: number) => `${(100 * n) / Math.max(1, steps.length)}%`;
  const seconds = lines && wait ? Math.max(5, Math.ceil(wait / 5000) * 5) : null;
  const soon = seconds ? `about ${seconds < 90 ? `${seconds} s` : `${Math.round(seconds / 60)} min`}` : "";
  const ready = loading ?? Math.max(3, (100 * made) / Math.max(1, of));
  const behind = preparing && quiet && !patient;
  const now = () => { setHurry(true); setPreparing(false); setPlaying(true); };
  const restart = (more: () => void) => {
    // The same topic, in the new steps.
    more();
    setAt(0);
    setHeard({ at: -1, text: "" });
  };
  return (
    <>
      {show && "show" in show && (
        <PresentFrame key={`${only} ${showAt}`} show={show.show} ahead={showAt !== at} tour={{ play: showAt === at && running, brief: !full, film: !live ? undefined : format === "wide" ? "captioned" : "plain" }}
          onSaying={(said) => setHeard({ at: showAt, text: said })} onPlayed={() => setTimeout(() => next(showAt), 600)} onClose={() => next(showAt)} />
      )}
      {asking && saving && <SaveVoice repo={saving.repo} file={saving.file} voice={voice} lines={new Set(all).size} fresh={asking === "update" ? voices.unsaved(all) : undefined} bytes={voices.weigh(all)} onSave={answered} onClose={() => answered()} />}
      {preparing && playing && !patient && !quiet && !filming && (
        <div className="fixed inset-x-0 top-0 bottom-(--tour) z-[55] grid place-items-center bg-background/75 p-4">
          <div role="status" className="w-full max-w-sm rounded-2xl border bg-popover p-6 shadow-2xl">
            <p className="font-display text-xl font-bold tracking-tight">{instead ? `${nameOf(voice)} reads for now` : loading !== null ? "Getting the voice" : "Preparing the voice"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{instead ? `${nameOf(instead.voice)} would take ${minutes(instead.wait)} on this computer. ${nameOf(voice)} is a lighter voice and starts much sooner.` : loading !== null ? "It is downloaded once and then stays in this browser." : "All of it at once, so that the tour plays without a stop. It is kept for the next time."}</p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full bg-blue-500 transition-[width] duration-500 ${loading === null && !made ? "animate-pulse motion-reduce:animate-none" : ""}`} style={{ width: `${ready}%` }} /></div>
            <p className="mt-2 flex justify-between gap-4 text-sm tabular-nums"><span>{loading !== null ? `${loading}%` : `${made} of ${of} lines`}</span><span className="text-muted-foreground">{loading === null && soon ? `starts in ${soon}` : ""}</span></p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button title="The progress stays in the bar below" onClick={() => { setQuiet(true); keep(QUIET, "yes"); }}>Continue in the background</Button>
              {made > 0 && loading === null && <Button variant="outline" onClick={now}><Play /> Start now</Button>}
              {instead && <Button variant="ghost" onClick={wantBack}>Wait for {nameOf(instead.voice)}</Button>}
              {voice.includes("_") && <Button variant="ghost" title="A smaller voice that is ready several times sooner" onClick={() => voices.choose("eleanor")}>Use the quicker voice</Button>}
            </div>
          </div>
        </div>
      )}
      {note && instead && (
        <div role="status" className="fixed right-4 bottom-[calc(var(--tour)+1rem)] z-[58] w-[calc(100%-2rem)] max-w-sm rounded-2xl border bg-popover p-4 shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
          <p className="font-display font-bold tracking-tight">{note === "back" ? `${nameOf(instead.voice)} is ready` : `${nameOf(voice)} reads for now`}</p>
          <p className="mt-1 text-sm text-muted-foreground">{note === "back" ? "All of this file can now be heard with the full voice." : `${nameOf(instead.voice)} would take ${minutes(instead.wait)} on this computer. It is made in the background while this page is open.`}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant={note === "back" ? "default" : "outline"} onClick={note === "back" ? () => voices.back() : () => setSeen("instead")}>{note === "back" ? `Use ${nameOf(instead.voice)}` : "OK"}</Button>
            <Button size="sm" variant="ghost" onClick={note === "back" ? () => setSeen("back") : wantBack}>{note === "back" ? "Not now" : `Wait for ${nameOf(instead.voice)}`}</Button>
          </div>
        </div>
      )}
      {over && !filming && <AfterTour canvas={canvas} wait={!!note} onTopic={onTopic} />}
      {mute && lang && !told && !filming && (
        <div role="status" className="fixed right-4 bottom-[calc(var(--tour)+1rem)] z-[58] w-[calc(100%-2rem)] max-w-sm rounded-2xl border bg-popover p-4 shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
          <p className="font-display font-bold tracking-tight">No {englishName(lang)} voice here</p>
          <p className="mt-1 text-sm text-muted-foreground">This device has no voice for {englishName(lang)}, so the tour goes on without sound and shows the words. You can add a voice in the language settings of your device.</p>
          <Button size="sm" variant="outline" className="mt-3" onClick={() => setTold(true)}>OK</Button>
        </div>
      )}
      {filming && lang && <OnlyEnglish lang={lang} onClose={() => (film ? onClose() : setFilming(null))} />}
      {filming && !lang && (
        <FilmTour title={canvas.title} topics={canvas.topics.filter((t) => !onlyAsks(t))} talks={talksIn(canvas, every, lines)} only={only} setOnly={(id) => restart(() => setOnly(id))} format={format} setFormat={setFormat}
          topic={title ?? canvas.title} saying={filming === "tour" && !over ? words || (heard.at === at ? heard.text : "") : ""} progress={progress}
          voice={natural ? nameOf(voice) : null}
          other={instead ? { name: nameOf(instead.voice), about: isBack ? `${nameOf(instead.voice)} is ready too.` : `${nameOf(instead.voice)} takes longer to get ready.`, use: wantBack } : natural ? null : { name: "Heart", about: "Heart is a natural voice, made in your browser.", use: () => { voices.choose("af_heart"); setPreparing(true); } }}
          made={made} of={lines ? of : 0} length={voices.length(all)} over={over} phase={filming} setPhase={setFilming}
          rewind={() => { setAt(0); setPlaying(true); }} onClose={() => (film || filming !== "ask" ? onClose() : restart(() => { setOnly(""); setFilming(null); }))} />
      )}
      <div id="tour" role="group" aria-label="Tour" className="fixed inset-x-0 bottom-0 z-[60] h-(--tour) border-t bg-card shadow-[0_-8px_30px_rgb(0_0_0/0.18)]">
        <div aria-hidden className="relative h-1 bg-muted *:absolute *:inset-y-0 *:left-0 *:transition-[width] *:duration-500"><div className="bg-foreground/25" style={{ width: percent(until < 0 ? steps.length : until) }} /><div className="bg-blue-500" style={{ width: percent(at) }} /></div>
        <div className="flex h-full items-center gap-2 px-3 pb-0.5 max-sm:flex-wrap max-sm:content-center sm:px-5">
          <Button variant="outline" size="icon" aria-label="Previous topic" title="Previous topic" disabled={at === 0} onClick={() => go(at > starts[topic] ? starts[topic] : starts[topic - 1] ?? 0)}><ChevronsLeft /></Button>
          {over
            ? <Button className="w-24" onClick={() => { if (isBack) voices.back(); setAt(0); setPlaying(true); }}><RotateCcw /> Again</Button>
            : <Button className="w-24" onClick={() => setPlaying(!playing)}>{playing ? <><Pause /> Pause</> : <><Play /> Play</>}</Button>}
          <Button variant="outline" size="icon" aria-label="Next topic" title="Next topic" disabled={over} onClick={() => go(starts[topic + 1] ?? steps.length)}><ChevronsRight /></Button>
          <div className="min-w-0 flex-1 px-2 max-sm:order-first max-sm:basis-full max-sm:px-0">
            {behind ? (
              <div className="flex items-center gap-3 text-sm font-medium">
                <p className="shrink-0 tabular-nums">{loading !== null ? `Getting the voice: ${loading}%` : `Preparing the voice: ${made} of ${of} lines`}</p>
                <div role="progressbar" aria-label="The voice" aria-valuenow={Math.round(ready)} className="h-1.5 max-w-80 min-w-8 flex-1 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full bg-blue-500 transition-[width] duration-500 ${loading === null && !made ? "animate-pulse motion-reduce:animate-none" : ""}`} style={{ width: `${ready}%` }} /></div>
              </div>
            ) : <p lang={over ? undefined : (lang ?? undefined)} dir="auto" className={`text-left text-sm font-medium ${mute ? "line-clamp-2" : "truncate"}`} title={text}>{text || "\u00a0"}</p>}
            <p role="status" className="truncate text-xs text-muted-foreground tabular-nums">{over ? "Press Again to hear it once more." : behind ? (playing ? `Keep reading. The tour starts by itself${soon ? ` in ${soon}` : ""}.` : "Press Play to begin when it is ready.") : status}</p>
          </div>
          {behind && made > 0 && loading === null && <Button variant="outline" onClick={now}><Play /> Start now</Button>}
          {keepable && <Button variant="outline" disabled={keeping.state !== ""} aria-label="Save the voice" title="Saves the voice in the repository, so that it is ready at once for everyone who opens this file" onClick={() => setAsking("save")}><Save /> <span className="max-sm:hidden" aria-live="polite">{keeping.state === "busy" ? "Saving" : keeping.state === "done" ? "Saved for everyone" : "Save the voice"}</span></Button>}
          {location.protocol.startsWith("http") && <Button variant="outline" className="max-md:hidden" aria-label="Download as a video" title="Download the tour as a video, with its voice" onClick={() => setFilming("ask")}><Video /> <span className="max-lg:hidden">Video</span></Button>}
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" aria-label="Voice and length" title="Voice and length" className="max-sm:ml-auto"><SlidersHorizontal /> <span className="max-sm:hidden">{lang ? <span lang={lang}>{ownName(lang)}</span> : nameOf(voice)}</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="z-[70] w-72">
              <DropdownMenuLabel className={label}>How much is read</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={full ? "full" : "short"} onValueChange={(v) => restart(() => {
                setFull(v === "full");
                keep(LENGTH, v);
              })}>
                <DropdownMenuRadioItem value="short">Summary <span className="text-muted-foreground">the main points</span></DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="full">Everything <span className="text-muted-foreground">all text and steps</span></DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              {lang ? <DropdownMenuLabel className={label}>{mute ? `This device has no voice for ${englishName(lang)}.` : `A voice of your device reads the ${englishName(lang)} text. Some browsers make their voices on the web.`} The natural voices, videos and saved voices are only for English for now.</DropdownMenuLabel> : <>
              <DropdownMenuRadioGroup value={voice} onValueChange={(v) => (v === instead?.voice ? wantBack() : voices.choose(v))}>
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
              </>}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" aria-label="End the tour" title="End the tour (Esc)" onClick={onClose}><X /></Button>
        </div>
      </div>
    </>
  );
}
