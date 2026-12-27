import { Check, Circle, Download, Music, Play, RectangleHorizontal, RectangleVertical, SkipForward, Square, Video, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { goesOn, type How, keep, type Made, minutes, videoName } from "@/lib/batch";
import { canRecord, download, NoSound, NotThisTab, type Recording, shareTab, type SharedTab } from "@/lib/record";
import { MUSIC, musicUrl, playMusic } from "@/lib/music";
import { composeShort, type Format, ratioOf, type Scene, type Short } from "@/lib/short";
import { voices } from "@/lib/voices";

/** The browser's note that the tab is shared moves the page. After this time it is still. */
const SETTLE = 1000;
const TITLE = 2600;
/** In a feed, few wait for the beginning. */
const TITLE_SHORT = 1800;
const END = 2800;
const FORMATS = [["wide", "Wide", "YouTube, a talk", RectangleHorizontal], ["square", "Square", "LinkedIn, X", Square], ["tall", "Tall", "Shorts, Reels", RectangleVertical]] as const;
/** The longest that YouTube takes as a Short. */
const LONGEST = 180_000;
/** What "Show" has for a video of each topic. No topic has a space in its id. */
const EACH = "each topic";
/** Browsers drop downloads that come all at once. */
const APART = 600;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** "ask": what will happen is explained. "title" and "end" are the cards around the tour. */
export type Phase = "ask" | "title" | "tour" | "end" | "saving" | "done";

interface Talk {
  id: string;
  title: string;
  said: string[];
}
interface Props {
  title: string;
  topics: { id: string; title: string }[];
  /** The topics that something is said about, each of which can be a video of its own, and all that is said in it. */
  talks: Talk[];
  /** The topic that it is about, or "" for all of them. */
  only: string;
  setOnly(id: string): void;
  format: Format;
  setFormat(format: Format): void;
  /** Where it is now, for the pictures of a short video. */
  topic: string;
  saying: string;
  progress: number;
  /** The voice that is heard, or null for the one of the device, which can't be recorded. */
  voice: string | null;
  /** Another voice would rather be used, which has to be waited for. */
  other: { name: string; about: string; use(): void } | null;
  made: number;
  of: number;
  /** Milliseconds of the whole tour, without its pictures. */
  length: number;
  /** The tour has come to its end. */
  over: boolean;
  phase: Phase;
  setPhase(phase: Phase): void;
  /** Goes back to the beginning of the tour. */
  rewind(): void;
  onClose(): void;
}

/** Records the tour while it plays, from a card with the title to one at the end, and downloads it. */
export function FilmTour({ title: all, topics, talks, only, setOnly, format, setFormat, topic, saying, progress, voice, other, made: madeOfAll, of: ofAll, length, over, phase, setPhase, rewind, onClose }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const tab = useRef<SharedTab>(null);
  const recording = useRef<Recording>(null);
  const gone = useRef(false);
  /** One video for each topic, without those in `off`. */
  const [each, setEach] = useState(false);
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const chosen = talks.filter((t) => !off.has(t.id));
  /** The topics that are recorded now, one after the other, and which one it is at. */
  const [queue, setQueue] = useState<Talk[] | null>(null);
  const [turn, setTurn] = useState(0);
  const [videos, setVideos] = useState<Made[]>([]);
  /** The names of those that were handed to the browser. */
  const [taken, setTaken] = useState<ReadonlySet<string>>(new Set());
  const untaken = videos.filter((v) => v.file && !taken.has(v.name));
  const talk = queue?.[turn];
  const title = talk?.title ?? topics.find((t) => t.id === only)?.title ?? all;
  const beside = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const short = format !== "wide";
  const [track, setTrack] = useState("");
  /** A music file of the person. */
  const [own, setOwn] = useState<{ name: string; url: string } | null>(null);
  const music = useRef<ReturnType<typeof playMusic>>(null);
  const [trying, setTrying] = useState(false);
  const hush = () => {
    music.current?.stop();
    music.current = null;
    setTrying(false);
  };
  const play = (speaking: boolean) => {
    const url = track === "own" ? own?.url : track && musicUrl(track);
    if (!url) return;
    const now = playMusic(url, speaking);
    music.current = now;
    void now.playing.then((ok) => {
      if (ok || music.current !== now) return;
      hush();
      setWrong("This music file can't be played here. Choose another one.");
    });
  };
  // What the pictures of a short video show. They are drawn outside of React.
  const scene = useRef<Scene>({ card: "title", title, topic, said: null, progress: 0, signed: true });
  const [signed, setSigned] = useState(true);
  const [wrong, setWrong] = useState("");
  const [file, setFile] = useState<{ blob: Blob; name: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const { made, of } = each && chosen.length && ofAll ? voices.prepared(chosen.flatMap((t) => t.said)) : { made: madeOfAll, of: ofAll };
  const ready = !!voice && (!each || chosen.length > 0) && of > 0 && made === of;
  const live = phase === "title" || phase === "tour" || phase === "end";
  /** Between two videos the page stays as it is. */
  const staged = live || (phase === "saving" && !!queue);
  const takes = (some: Talk[]) => some.reduce((sum, t) => sum + voices.length(t.said) + SETTLE + (short ? TITLE_SHORT : TITLE) + (signed ? END : 0), 0);

  useEffect(() => {
    scene.current = { ...scene.current, card: phase === "title" || phase === "end" ? phase : null, title, topic: talk?.title ?? topic, progress: phase === "title" ? 0 : over ? 1 : progress, signed };
  }, [phase, title, talk, topic, progress, over, signed]);
  useEffect(() => {
    let gone = false;
    const from = performance.now();
    scene.current.said = null;
    if (saying && short) void voices.lengthOf(saying).then((length) => { if (!gone) scene.current.said = { text: saying, from, length }; });
    return () => void (gone = true);
  }, [saying, short]);

  const finish = useEffectEvent(async (how: How) => {
    const ended = recording.current;
    if (!ended) return;
    recording.current = null;
    setPhase("saving");
    const blob = await ended.end();
    hush();
    if (queue) return next(how, blob);
    tab.current?.release();
    if (!blob) {
      setWrong("Nothing was recorded. Please try again.");
      return setPhase("ask");
    }
    const made = { blob, name: videoName(title, format, blob.type) };
    setFile(made);
    download(made.blob, made.name);
    setPhase("done");
  });
  /** One of several videos has ended. The next one begins, or all of them are listed. */
  const next = (how: How, blob: Blob | null) => {
    if (gone.current || !queue || !tab.current) return;
    const made = keep(how, turn, title, format, Math.max(0, seconds - SETTLE / 1000), blob);
    const all = made ? [...videos, made] : videos;
    setVideos(all);
    if (goesOn(how, turn, queue.length, !tab.current.over)) {
      try {
        recording.current = tab.current.record(() => void finish("broken"));
        return begin(turn + 1, queue);
      } catch {
        // Those that are done are listed.
      }
    }
    tab.current.release();
    const first = all.find((v) => v.file);
    if (!first) {
      setWrong(how === "skip" ? "Every topic was skipped, so there is no video." : "Nothing was recorded. Please try again.");
      setQueue(null);
      setOnly("");
      return setPhase("ask");
    }
    // Only one, since browsers ask about several, or block them.
    if (how !== "cancel") void take([first]);
    setPhase("done");
  };
  const take = async (some: Made[]) => {
    for (const [i, v] of some.entries()) {
      if (i) await wait(APART);
      if (v.file) download(v.file, v.name);
      setTaken((names) => new Set([...names, v.name]));
    }
  };
  const cancel = () => {
    if (videos.some((v) => v.file)) return void finish("cancel");
    const ended = recording.current;
    recording.current = null;
    void ended?.end();
    hush();
    onClose();
  };
  /** From the title on: a topic of several, or the only video. */
  const begin = (at: number, of: Talk[] | null) => {
    setTurn(at);
    if (of) setOnly(of[at].id);
    rewind();
    scene.current = { ...scene.current, card: "title", title: of?.[at].title ?? title, said: null, progress: 0 };
    setSeconds(0);
    setPhase("title");
  };

  const start = async () => {
    setWrong("");
    hush();
    try {
      const shared = await shareTab(stage.current!, () => void finish("stop"), !short ? undefined : async (page) => {
        const made: Short = await composeShort(page, format, () => scene.current);
        made.canvas.className = "absolute inset-0 size-full object-contain";
        picture.current = made.canvas;
        return made;
      });
      if (gone.current) return shared.release();
      tab.current = shared;
      recording.current = shared.record(() => void finish("broken"));
    } catch (err) {
      tab.current?.release();
      return setWrong(err instanceof NotThisTab ? "That was another tab or window. Choose this tab, so that the tour is in the video."
        : err instanceof NoSound ? "The sound was not shared. Leave “Also share tab audio” on, or the video is silent."
        : err instanceof DOMException && err.name === "NotAllowedError" ? "Nothing was recorded, because this tab was not shared."
        : "This browser could not record the tab.");
    }
    const some = each ? chosen : null;
    setQueue(some);
    setVideos([]);
    setTaken(new Set());
    begin(0, some);
  };

  useEffect(() => {
    if (phase !== "title") return;
    let gone = false;
    void (async () => {
      await wait(SETTLE);
      if (gone) return;
      try {
        recording.current?.begin();
      } catch {
        return void finish("broken");
      }
      play(false);
      await wait(short ? TITLE_SHORT : TITLE);
      if (gone || !recording.current) return;
      // Something late of the topic before may have moved it on.
      if (queue) rewind();
      setPhase("tour");
    })();
    return () => void (gone = true);
  }, [phase, turn, setPhase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => music.current?.speaking(phase === "tour"), [phase]);
  const ending = phase === "tour" && over;
  useEffect(() => {
    if (ending) signed ? setPhase("end") : void finish("over");
  }, [ending, signed, setPhase]);
  useEffect(() => {
    if (phase !== "end") return;
    const timer = setTimeout(() => void finish("over"), END);
    const quiet = setTimeout(() => music.current?.fade(), END - 1300);
    return () => {
      clearTimeout(timer);
      clearTimeout(quiet);
    };
  }, [phase]);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [live]);
  useEffect(() => {
    if (live && picture.current) beside.current?.replaceChildren(picture.current);
  }, [live]);
  // Without the menus and buttons around the text.
  useEffect(() => {
    if (!staged) return;
    document.documentElement.dataset.filming = short ? "short" : "wide";
    // No key skips a part. The buttons below still work with them.
    const key = (e: KeyboardEvent) => e.stopImmediatePropagation();
    addEventListener("keydown", key, true);
    return () => {
      delete document.documentElement.dataset.filming;
      removeEventListener("keydown", key, true);
    };
  }, [staged, short]);
  useEffect(() => {
    if (format === "wide") return;
    document.documentElement.style.setProperty("--ratio", String(ratioOf(format)));
    return () => void document.documentElement.style.removeProperty("--ratio");
  }, [format]);
  // The page may be left while it records.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      void recording.current?.end();
      recording.current = null;
      tab.current?.release();
      music.current?.stop();
    };
  }, []);
  // Videos that are only here would be lost with the page.
  const loses = untaken.length > 0;
  useEffect(() => {
    if (!loses) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [loses]);
  useEffect(() => () => void (own && URL.revokeObjectURL(own.url)), [own]);

  return (
    <>
      {/* What is in the video: all above the bar. It also keeps clicks away from the tour. */}
      <div ref={stage} data-stage={short ? "short" : "wide"} className={`fixed inset-x-0 top-0 bottom-(--tour) isolate z-[59] ${live ? "cursor-none" : "pointer-events-none"}`}>
        <Card show={!short && phase === "title"}>
          <h2 className="font-display text-[clamp(2.25rem,6vw,5.5rem)] leading-[1.03] font-extrabold tracking-[-0.02em] text-balance">{title}</h2>
        </Card>
        <Card show={!short && phase === "end"}>
          <p className="text-[clamp(1rem,1.6vw,1.5rem)] text-zinc-400">Made with</p>
          <p className="mt-4 flex items-center gap-[0.35em] font-display text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold tracking-[-0.02em]"><img src="/logo.svg" alt="" className="size-[1.1em]" /> Md2Magic</p>
          <p className="mt-6 text-[clamp(1.1rem,2vw,1.9rem)] font-medium">md2magic.cybertechmind.com</p>
        </Card>
      </div>
      {short && (live || phase === "saving") && (
        <div className="fixed top-0 right-0 bottom-(--tour) left-(--stage) z-[59] flex cursor-default flex-col items-center gap-3 overflow-hidden border-l bg-background p-4">
          <p className="text-sm text-muted-foreground max-lg:sr-only">Your video</p>
          <div ref={beside} aria-hidden className="relative min-h-0 w-full flex-1" />
        </div>
      )}
      {live || phase === "saving" ? (
        <div role="group" aria-label="Recording" className="fixed inset-x-0 bottom-0 z-[75] flex h-(--tour) items-center gap-3 border-t bg-card px-3 sm:px-5">
          <Circle className="size-3 shrink-0 animate-pulse fill-red-500 text-red-500 motion-reduce:animate-none" aria-hidden />
          <p className="min-w-0 flex-1 text-sm"><span role="status" className="font-medium">{queue ? `Video ${turn + 1} of ${queue.length}` : phase === "saving" ? "Saving the video" : "Recording"}</span> <span className="tabular-nums">{clock(seconds)}</span> {queue
            ? <span className="block truncate text-xs text-muted-foreground max-sm:hidden">{title}. Keep this tab in front, {minutes(takes(queue.slice(turn)) - seconds * 1000)} more.</span>
            : <span className="text-muted-foreground max-sm:hidden">Keep this tab in front, and its window as large as it is.</span>}</p>
          <Button variant="outline" disabled={!live} aria-label="Stop and save" title={queue ? "Keeps the finished videos, and this one as far as it is" : undefined} onClick={() => void finish("stop")}><Square className="fill-current" /> <span>Stop<span className={queue ? "max-sm:hidden" : ""}> and save</span></span></Button>
          {queue && <Button variant="outline" disabled={!live} aria-label="Skip this one" title="Leaves this video out and goes on with the next" onClick={() => void finish("skip")}><SkipForward /> <span className="max-md:hidden">Skip this one</span></Button>}
          <Button variant="ghost" disabled={!live} onClick={() => cancel()}><X /> Cancel</Button>
        </div>
      ) : (
        <Dialog.Root open onOpenChange={(open) => !open && !(phase === "done" && loses) && onClose()}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
            <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
              <Dialog.Title className="font-display text-xl font-bold tracking-tight text-balance">{phase === "done" && queue ? readyOf(videos.filter((v) => v.file).length, queue.length) : phase === "done" ? "Your video is ready" : "Download the tour as a video"}</Dialog.Title>
              {phase === "done" && queue ? (
                <>
                  <p role="status" className="mt-2 text-sm text-muted-foreground">{!loses ? "All of them were handed to your browser's downloads." : `${taken.size ? "The first one is in your downloads. " : ""}What you have not downloaded is gone when you close this. Your browser may ask whether this page may download several files.`}</p>
                  {wrong && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">{wrong}</p>}
                  <ul className="mt-4 max-h-[45dvh] divide-y overflow-y-auto rounded-xl border text-sm">
                    {videos.map((v) => (
                      <li key={v.name} className="flex items-center gap-3 px-3 py-2">
                        <span className="min-w-0 flex-1">
                          <span className={`block break-words ${v.file ? "font-medium" : "text-muted-foreground"}`}>{v.file ? v.name : v.title}</span>
                          <span className="block text-xs text-muted-foreground tabular-nums">{[v.file && `${clock(v.seconds)}, ${(v.file.size / 1e6).toFixed(1)} MB`, v.note].filter(Boolean).join(". ")}</span>
                        </span>
                        {v.file && <Button variant="outline" aria-label={`Download ${v.name}`} onClick={() => void take([v])}>{taken.has(v.name) ? <><Check /> Again</> : <><Download /> Download</>}</Button>}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    {loses && <Button variant="outline" onClick={onClose}>Close</Button>}
                    {loses ? <Button onClick={() => void take(untaken)}><Download /> Download all</Button> : <Button onClick={onClose}>Done</Button>}
                  </div>
                </>
              ) : phase === "done" && file ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground"><span className="font-medium break-all text-foreground">{file.name}</span>, {clock(seconds)}, {(file.blob.size / 1e6).toFixed(1)} MB. It is in your downloads.</p>
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <Button variant="outline" onClick={() => download(file.blob, file.name)}><Download /> Download again</Button>
                    <Button onClick={onClose}>Done</Button>
                  </div>
                </>
              ) : !canRecord() ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">This browser can't record its own tab. Open this page in Chrome or Edge on a computer to get the video.</p>
                  <div className="mt-5 flex justify-end"><Button onClick={onClose}>OK</Button></div>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">{each ? "Each topic plays once and is recorded with its voice, one after the other." : "The tour plays once and is recorded with its voice."} Nothing is uploaded.</p>
                  <fieldset className="mt-4 grid grid-cols-3 gap-2">
                    <legend className="mb-2 text-sm font-medium">Format</legend>
                    {FORMATS.map(([id, name, use, Icon]) => (
                      <label key={id} className="flex cursor-pointer flex-col items-start gap-0.5 rounded-lg border p-3 text-sm text-muted-foreground has-checked:border-ring has-checked:bg-accent has-checked:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                        <input type="radio" name="format" className="sr-only" checked={format === id} onChange={() => setFormat(id)} />
                        <span className="flex items-center gap-2 font-medium"><Icon className="size-4" aria-hidden /> {name}</span>
                        <span className="text-xs text-muted-foreground">{use}</span>
                      </label>
                    ))}
                  </fieldset>
                  {short && <p className="mt-2 text-xs text-muted-foreground">With large subtitles, since many watch without sound.</p>}
                  <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-sm">
                    <label htmlFor="film-topic" className="font-medium">Show</label>
                    <select id="film-topic" value={each ? EACH : only} onChange={(e) => { setEach(e.target.value === EACH); setOnly(e.target.value === EACH ? "" : e.target.value); }} className={select}>
                      <option value="">All of it</option>
                      {(talks.length > 1 || each) && <option value={EACH}>One video for each topic</option>}
                      {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
                    {each && (
                      <fieldset className="col-span-2 min-w-0">
                        <legend className="sr-only">Topics</legend>
                        <ul className="max-h-44 overflow-y-auto rounded-lg border p-1">
                          {talks.map((t) => (
                            <li key={t.id}>
                              <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                                <input type="checkbox" className="size-4 shrink-0 accent-blue-500 outline-none" checked={!off.has(t.id)} onChange={(e) => setOff(new Set(e.target.checked ? [...off].filter((id) => id !== t.id) : [...off, t.id]))} />
                                <span className="min-w-0 flex-1 break-words">{t.title}</span>
                                <span className="text-xs text-muted-foreground tabular-nums" title="About how long it is">{clock(Math.round(takes([t]) / 1000))}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </fieldset>
                    )}
                    <label htmlFor="film-music" className="font-medium">Music</label>
                    <div className="flex gap-2">
                      <select id="film-music" value={track} onChange={(e) => { hush(); setWrong(""); setTrack(e.target.value); }} className={select}>
                        <option value="">None</option>
                        {MUSIC.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                        {own && <option value="own">{own.name}</option>}
                      </select>
                      {track && <Button size="icon-lg" variant="outline" aria-label={trying ? "Stop the music" : "Listen to the music"} title={trying ? "Stop" : "Listen"} onClick={() => { if (trying) return hush(); play(false); setTrying(true); }}>{trying ? <Square className="fill-current" /> : <Play />}</Button>}
                      <Button size="lg" variant="outline" className="shrink-0 focus-within:ring-3" asChild>
                        <label title="A music file from this computer"><Music /> My file<input type="file" accept="audio/*" className="sr-only" onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (!f) return;
                          hush();
                          setWrong("");
                          setOwn({ name: f.name, url: URL.createObjectURL(f) });
                          setTrack("own");
                        }} /></label>
                      </Button>
                    </div>
                    {track && <p className="col-start-2 text-xs text-muted-foreground">{track === "own" ? "Only use music that you are allowed to publish. The file stays on this computer." : "Made for Md2Magic. You may use it in your videos for free, without naming anyone."}</p>}
                  </div>
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-muted/50 p-3 text-sm">
                    <dt className="text-muted-foreground">Takes</dt><dd>{each ? <BatchTakes of={chosen.length} time={takes(chosen)} long={format === "tall" ? chosen.filter((t) => takes([t]) > LONGEST).length : 0} /> : <>{of ? `about ${Math.max(1, Math.round(length / 60_000))} min, as long as the video` : "as long as the tour"}{format === "tall" && length > LONGEST && <span className="block text-muted-foreground">Shorts take 3 minutes at most. Choose one topic above.</span>}</>}</dd>
                    <dt className="text-muted-foreground">Voice</dt><dd role="status" className="tabular-nums">{!voice ? "The one of this device can't be recorded" : ready ? `${voice}, ready` : of ? `${voice}, ${made} of ${of} lines are ready` : `${voice}, getting ready`}</dd>
                    {other && <dd className="col-start-2 text-muted-foreground">{other.about} <button type="button" className="rounded font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" onClick={other.use}>Use {other.name}</button></dd>}
                  </dl>
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
                    <li>Press <b>Start recording</b>. Your browser asks to share this tab.</li>
                    <li>Allow it, and leave the tab's sound on.</li>
                    <li>{each ? "Keep this tab in front for all that time. In another tab, the videos stop moving." : "Keep this tab in front until the video is saved."}</li>
                  </ol>
                  <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="size-4 shrink-0 accent-blue-500" checked={signed} onChange={(e) => setSigned(e.target.checked)} />
                    End with “Made with Md2Magic”
                  </label>
                  {wrong && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">{wrong}</p>}
                  <div className="sticky -bottom-5 -mx-5 mt-3 -mb-5 flex flex-wrap justify-end gap-2 bg-popover px-5 pt-2 pb-5 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button disabled={!ready} onClick={() => void start()}><Video /> Start recording</Button>
                  </div>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}

const select = "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

const readyOf = (n: number, of: number) => (n < of ? `${n} of ${of} videos ${n === 1 ? "is" : "are"} ready` : n === 1 ? "Your video is ready" : `Your ${n} videos are ready`);

/** How long several videos take. */
function BatchTakes({ of, time, long }: { of: number; time: number; long: number }) {
  if (!of) return "No topic is chosen";
  return (
    <>
      {minutes(time)} for {of === 1 ? "1 video" : `${of} videos`}. They are recorded while they play, and this tab must stay in front for that long.
      {long > 0 && <span className="block text-muted-foreground">Shorts take 3 minutes at most. {long === 1 ? "One of these is" : `${long} of these are`} longer.</span>}
    </>
  );
}

function Card({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div aria-hidden={!show} className={`absolute inset-0 grid content-center bg-zinc-950 px-[8%] text-white transition-opacity duration-500 ${show ? "" : "pointer-events-none opacity-0"}`}>
      <div>{children}</div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 grid h-3 grid-cols-3"><i className="bg-docs-field" /><i className="bg-slides-field" /><i className="bg-arch-field" /></div>
    </div>
  );
}
