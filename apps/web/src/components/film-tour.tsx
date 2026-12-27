import { Circle, Download, Music, Play, RectangleHorizontal, RectangleVertical, Square, Video, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { canRecord, download, fileName, NoSound, NotThisTab, recordTab, type Recording } from "@/lib/record";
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
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** "ask": what will happen is explained. "title" and "end" are the cards around the tour. */
export type Phase = "ask" | "title" | "tour" | "end" | "saving" | "done";

interface Props {
  title: string;
  topics: { id: string; title: string }[];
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
export function FilmTour({ title: all, topics, only, setOnly, format, setFormat, topic, saying, progress, voice, other, made, of, length, over, phase, setPhase, rewind, onClose }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const recording = useRef<Recording>(null);
  const title = topics.find((t) => t.id === only)?.title ?? all;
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
  const ready = !!voice && of > 0 && made === of;
  const live = phase === "title" || phase === "tour" || phase === "end";

  useEffect(() => {
    scene.current = { ...scene.current, card: phase === "title" || phase === "end" ? phase : null, title, topic, progress: phase === "title" ? 0 : over ? 1 : progress, signed };
  }, [phase, title, topic, progress, over, signed]);
  useEffect(() => {
    let gone = false;
    const from = performance.now();
    scene.current.said = null;
    if (saying && short) void voices.lengthOf(saying).then((length) => { if (!gone) scene.current.said = { text: saying, from, length }; });
    return () => void (gone = true);
  }, [saying, short]);

  const finish = useEffectEvent(async () => {
    const ended = recording.current;
    if (!ended) return;
    recording.current = null;
    setPhase("saving");
    const blob = await ended.end();
    hush();
    if (!blob) {
      setWrong("Nothing was recorded. Please try again.");
      return setPhase("ask");
    }
    const made = { blob, name: `${fileName(title)}${short ? `-${format}` : ""}.${blob.type.includes("mp4") ? "mp4" : "webm"}` };
    setFile(made);
    download(made.blob, made.name);
    setPhase("done");
  });
  const cancel = useEffectEvent(() => {
    const ended = recording.current;
    recording.current = null;
    void ended?.end();
    hush();
    onClose();
  });

  const start = async () => {
    setWrong("");
    hush();
    try {
      recording.current = await recordTab(stage.current!, () => void finish(), !short ? undefined : async (page) => {
        const made: Short = await composeShort(page, format, () => scene.current);
        made.canvas.className = "absolute inset-0 size-full object-contain";
        picture.current = made.canvas;
        return made;
      });
    } catch (err) {
      return setWrong(err instanceof NotThisTab ? "That was another tab or window. Choose this tab, so that the tour is in the video."
        : err instanceof NoSound ? "The sound was not shared. Leave “Also share tab audio” on, or the video is silent."
        : err instanceof DOMException && err.name === "NotAllowedError" ? "Nothing was recorded, because this tab was not shared."
        : "This browser could not record the tab.");
    }
    rewind();
    scene.current = { ...scene.current, card: "title", said: null, progress: 0 };
    setSeconds(0);
    setPhase("title");
  };

  useEffect(() => {
    if (phase !== "title") return;
    let gone = false;
    void (async () => {
      await wait(SETTLE);
      if (gone) return;
      recording.current?.begin();
      play(false);
      await wait(short ? TITLE_SHORT : TITLE);
      if (!gone && recording.current) setPhase("tour");
    })();
    return () => void (gone = true);
  }, [phase, setPhase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => music.current?.speaking(phase === "tour"), [phase]);
  const ending = phase === "tour" && over;
  useEffect(() => {
    if (ending) signed ? setPhase("end") : void finish();
  }, [ending, signed, setPhase]);
  useEffect(() => {
    if (phase !== "end") return;
    const timer = setTimeout(() => void finish(), END);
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
    if (!live) return;
    document.documentElement.dataset.filming = short ? "short" : "wide";
    // No key skips a part. The buttons below still work with them.
    const key = (e: KeyboardEvent) => e.stopImmediatePropagation();
    addEventListener("keydown", key, true);
    return () => {
      delete document.documentElement.dataset.filming;
      removeEventListener("keydown", key, true);
    };
  }, [live, short]);
  useEffect(() => {
    if (format === "wide") return;
    document.documentElement.style.setProperty("--ratio", String(ratioOf(format)));
    return () => void document.documentElement.style.removeProperty("--ratio");
  }, [format]);
  // The page may be left while it records.
  useEffect(() => () => {
    void recording.current?.end();
    music.current?.stop();
  }, []);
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
          <p className="min-w-0 flex-1 text-sm"><span role="status" className="font-medium">{phase === "saving" ? "Saving the video" : "Recording"}</span> <span className="tabular-nums">{clock(seconds)}</span> <span className="text-muted-foreground max-sm:hidden">Keep this tab in front, and its window as large as it is.</span></p>
          <Button variant="outline" disabled={!live} onClick={() => void finish()}><Square className="fill-current" /> Stop and save</Button>
          <Button variant="ghost" disabled={!live} onClick={() => cancel()}><X /> Cancel</Button>
        </div>
      ) : (
        <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
            <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
              <Dialog.Title className="font-display text-xl font-bold tracking-tight text-balance">{phase === "done" ? "Your video is ready" : "Download the tour as a video"}</Dialog.Title>
              {phase === "done" && file ? (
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
                  <p className="mt-2 text-sm text-muted-foreground">The tour plays once and is recorded with its voice. Nothing is uploaded.</p>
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
                    <select id="film-topic" value={only} onChange={(e) => setOnly(e.target.value)} className={select}>
                      <option value="">All of it</option>
                      {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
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
                    <dt className="text-muted-foreground">Takes</dt><dd>{of ? `about ${Math.max(1, Math.round(length / 60_000))} min, as long as the video` : "as long as the tour"}{format === "tall" && length > LONGEST && <span className="block text-muted-foreground">Shorts take 3 minutes at most. Choose one topic above.</span>}</dd>
                    <dt className="text-muted-foreground">Voice</dt><dd role="status" className="tabular-nums">{!voice ? "The one of this device can't be recorded" : ready ? `${voice}, ready` : of ? `${voice}, ${made} of ${of} lines are ready` : `${voice}, getting ready`}</dd>
                    {other && <dd className="col-start-2 text-muted-foreground">{other.about} <button type="button" className="rounded font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" onClick={other.use}>Use {other.name}</button></dd>}
                  </dl>
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
                    <li>Press <b>Start recording</b>. Your browser asks to share this tab.</li>
                    <li>Allow it, and leave the tab's sound on.</li>
                    <li>Keep this tab in front until the video is saved.</li>
                  </ol>
                  <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="size-4 shrink-0 accent-blue-500" checked={signed} onChange={(e) => setSigned(e.target.checked)} />
                    End with “Made with Md2Magic”
                  </label>
                  {wrong && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">{wrong}</p>}
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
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

function Card({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div aria-hidden={!show} className={`absolute inset-0 grid content-center bg-zinc-950 px-[8%] text-white transition-opacity duration-500 ${show ? "" : "pointer-events-none opacity-0"}`}>
      <div>{children}</div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 grid h-3 grid-cols-3"><i className="bg-docs-field" /><i className="bg-slides-field" /><i className="bg-arch-field" /></div>
    </div>
  );
}
