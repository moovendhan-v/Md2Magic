import { ChevronDown, CircleAlert, Download, FileDown, ImagePlus, Plus, Presentation, Film as FilmIcon, FolderOpen, GitCompare, Info, Loader2, Shapes, Sparkles, Type, X, Zap } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { AppSwitcher } from "@/components/apps";
import { AskAi } from "@/components/ask-ai";
import { Editor, type EditorHandle } from "@/components/editor";
import { Gallery } from "@/components/gallery";
import { Player } from "@/components/player";
import { addMedia, isMediaFile, OwnFiles, type Kind } from "@/components/own-files";
import { Shelf } from "@/components/shelf";
import { Window } from "@/components/window";
import { Resizer, useSize } from "@/components/resizer";
import { ThemeToggle } from "@/components/theme";
import { Timeline } from "@/components/timeline";
import { Button } from "@/components/ui/button";
import { textOf, Versions } from "@/components/versions";
import { picturesOf, type Pictures } from "@/lib/ask";
import { check, type Note } from "@/lib/check";
import { addScene, mediaScene, setSlide, slideScene } from "@/lib/edit";
import { mediaOf } from "@/lib/media";
import { iconNames, isMusicFile, isOwnMusic, readFilm, type Film } from "@/lib/film";
import { useHistory } from "@/lib/history";
import { iconsFor, iconTest, type Icons } from "@/lib/icons";
import { local } from "@/lib/local";
import { keepMade } from "@/lib/made";
import { animationOf, colorOf, nameOf } from "@/lib/kinds";
import { BEST, FAST, FORMATS, isFast, MUSIC, THEMES, type Named } from "@/lib/names";
import { fontsReady } from "@/lib/paint";
import { usePlayback } from "@/lib/playback";
import { CantSave, download, fileName, placeFor, saveFilm } from "@/lib/save";
import { linesOf, addMusic, makeVoice, missingOf, musicOf, soundsOf, type VoiceNews } from "@/lib/sound";
import { setSetting } from "@/lib/setting";
import { sceneAt, srtOf, timeFilm } from "@/lib/time";
import SAMPLE from "../examples/sign-in.md?raw";

/** Every file in the folder `examples`. */
const EXAMPLES = Object.values(import.meta.glob<string>("../examples/*.md", { eager: true, query: "?raw", import: "default" })).map((md) => ({ md, title: readFilm(md).title }));

const KEY = "md2video-draft";
const kept = () => {
  if (local) return "";
  try { return localStorage.getItem(KEY) || SAMPLE; } catch { return SAMPLE; }
};

/** A film from another app of the family, such as md2image. It is behind `#` in the address, so no server ever sees it. */
let given = "";
if (!local && location.hash.startsWith("#film=")) {
  try { given = decodeURIComponent(location.hash.slice(6)); } catch { /* It was cut on its way. */ }
  history.replaceState(null, "", location.pathname);
}

const VOICES: Record<string, Named> = { "Fast: plays almost at once": FAST, "Most natural: takes longer": BEST, "": [["none", "No voice"]] };
function Choice({ name, value, of, onPick }: { name: string; value: string; of: Named | Record<string, Named>; onPick: (v: string) => void }) {
  const options = (list: Named) => list.map(([id, label]) => <option key={id} value={id}>{label}</option>);
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground max-2xl:sr-only">{name}</span>
      <select value={value} title={name} onChange={(e) => onPick(e.target.value)} className="h-8 max-w-48 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {Array.isArray(of) ? options(of as Named) : Object.entries(of).map(([group, list]) => (group ? <optgroup key={group} label={group}>{options(list)}</optgroup> : options(list)))}
      </select>
    </label>
  );
}

const settingsOf = (film: Film) => film.settings.voice;
type Work = { what: "voice"; news: VoiceNews; of: number } | { what: "file"; part: number };

export function App() {
  const { md, change: setMd, undo, redo } = useHistory(kept);
  // Undo brings back what was there before.
  useEffect(() => {
    if (!given) return;
    setMd(given);
    given = "";
  }, [setMd]);
  /** A moment after the last letter, so that not every letter asks for a picture. */
  const [calm, setCalm] = useState(md);
  useEffect(() => {
    const timer = setTimeout(() => {
      setCalm(md);
      if (!local) try { localStorage.setItem(KEY, md); } catch { /* It is only not kept. */ }
    }, 350);
    return () => clearTimeout(timer);
  }, [md]);
  const [asking, setAsking] = useState<string>();
  const film = useMemo(() => readFilm(asking ?? calm), [asking, calm]);

  // A file on the computer: what is typed goes into it, and what others write into it comes here.
  const onDisk = useRef<string>(undefined);
  useEffect(() => {
    if (!local) return;
    const { read, watch } = local;
    const load = () => void read().then((text) => {
      if (text === onDisk.current) return;
      onDisk.current = text;
      setMd(text);
    });
    load();
    return watch(load);
  }, []);
  useEffect(() => {
    if (!local || onDisk.current === undefined || calm === onDisk.current || !calm) return;
    onDisk.current = calm;
    local.write(calm).catch((e: Error) => setProblem(e.message));
  }, [calm]);

  const [isIcon, setIsIcon] = useState<(name: string) => boolean>();
  const notes = useMemo(() => (calm ? check(calm, ANIMATIONS, isIcon) : []), [calm, isIcon]);
  const [open, setOpen] = useState<"ai" | "versions" | "">("");
  /** A file of your own is asked for, and what is to be done with it. */
  const [asks, setAsks] = useState<{ kind: Kind; now?: string; take: (id: string) => void } | null>(null);
  const editor = useRef<EditorHandle>(null);
  const [tab, setTab] = useState<"text" | "add">("text");
  const [shelf, setShelf] = useState<"effects" | "slides" | "files">("effects");
  /** Once the slides were there, they stay. */
  const [slidesOnce, setSlidesOnce] = useState(false);
  /** The scene whose slide is to be another one. */
  const [other, setOther] = useState<number | null>(null);
  /** The scene that is chosen on the timeline, or in which the cursor is. */
  const [picked, setPicked] = useState(0);
  // Ctrl Z also takes back what was done with the mouse, wherever the hand is.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("dialog") || (/^(INPUT|TEXTAREA)$/.test(el.tagName) && el.getAttribute("aria-label") !== "Markdown" && (el as HTMLInputElement).type !== "range")) return;
      const key = e.key.toLowerCase();
      const go = key === "z" ? (e.shiftKey ? redo : undo) : key === "y" ? redo : null;
      if (go === null) return;
      e.preventDefault();
      const at = go?.();
      if (at !== undefined && el.tagName === "TEXTAREA") requestAnimationFrame(() => editor.current?.put(at));
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [undo, redo]);

  const [made, setMade] = useState(0);
  const [speed, setSpeed] = useState<number>();
  const missing = useMemo(() => missingOf(film), [film, made]); // eslint-disable-line react-hooks/exhaustive-deps
  const [pictures, setPictures] = useState<Pictures>({ drawn: new Map(), problems: new Map(), media: new Map() });
  const sounds = useMemo(() => soundsOf(film), [film, made, pictures.media]); // eslint-disable-line react-hooks/exhaustive-deps
  const timed = useMemo(() => timeFilm(film, (l) => sounds.get(l)?.duration), [film, sounds]);
  const [icons, setIcons] = useState<Icons>({});
  const [music, setMusic] = useState<AudioBuffer | null>(null);
  const [musicProblem, setMusicProblem] = useState("");
  const [fonts, setFonts] = useState(false);
  const [drawing, setDrawing] = useState(true);
  useEffect(() => void fontsReady().finally(() => setFonts(true)), []);
  useEffect(() => {
    let gone = false;
    setDrawing(true);
    const names = iconNames(film);
    const drawnIcons = iconsFor(names).then((v) => { if (!gone) setIcons(v); }, () => {});
    if (names.length) void iconTest().then((is) => gone || setIsIcon(() => is), () => {});
    void Promise.all([picturesOf(film), drawnIcons]).then(([v]) => {
      if (gone) return;
      setPictures(v);
      setDrawing(false);
    });
    void Promise.resolve(musicOf(film)).then((v) => { if (!gone) { setMusic(v); setMusicProblem(""); } }, (e: Error) => { if (!gone) { setMusic(null); setMusicProblem(isOwnMusic(film.settings.music) ? `The music: ${e.message}` : "The music could not be loaded."); } });
    return () => void (gone = true);
  }, [film]);
  const ready = useMemo(() => ({ timed, icons, drawn: pictures.drawn, media: pictures.media, fonts }), [timed, icons, pictures, fonts]);

  const [subtitles, setSubtitles] = useState(!local?.plain);
  const [work, setWork] = useState<Work | null>(null);
  const [problem, setProblem] = useState("");
  const stop = useRef<AbortController>(undefined);

  /** Has the voice made, if it isn't. What is made can be heard at once. */
  const voice = async (signal: AbortSignal, more: { from?: number; later?: boolean } = {}) => {
    const all = linesOf(film).length;
    let left = -1;
    await makeVoice(film, (news) => {
      if (!more.later) setWork({ what: "voice", news: { ...news }, of: all });
      if (news.speed) setSpeed(news.speed);
      if (left >= 0 && news.left < left) setMade((n) => n + 1);
      left = news.left;
    }, signal, more);
    setMade((n) => n + 1);
  };
  const run = async (job: (signal: AbortSignal) => Promise<void>) => {
    // One thing at a time: what was being made for the player before is left.
    stop.current?.abort(new Error("Stopped"));
    const control = (stop.current = new AbortController());
    setProblem("");
    try {
      await job(control.signal);
      return true;
    } catch (e) {
      if (!control.signal.aborted) {
        if (!(e instanceof CantSave)) console.error(e);
        setProblem(e instanceof Error ? e.message : String(e));
      }
      return false;
    } finally {
      if (stop.current === control) setWork(null);
    }
  };

  // The film plays while the voice is still being made.
  const listens = useRef(false);
  const playing = useRef<() => void>(undefined);
  const onPlay = useCallback(() => playing.current?.(), []);
  const playback = usePlayback({ timed, sounds, music, missing, speed, onPlay });
  const { plays, pause, seek, line } = playback;
  playing.current = () => {
    listens.current = true;
    if (!missing.size) return;
    const control = run((signal) => voice(signal, { from: line() }));
    const mine = stop.current;
    void control.then((is) => { if (!is && stop.current === mine) pause(); });
  };
  const byVoice = useRef(settingsOf(film));
  useEffect(() => {
    const other = byVoice.current !== settingsOf(film);
    byVoice.current = settingsOf(film);
    // Each voice has its own speed.
    if (other) setSpeed(undefined);
    if (!listens.current || !missing.size || work?.what === "file") return;
    if (plays) return playing.current?.();
    // Someone listened before, so what is changed now is made ahead, without hurry.
    const control = new AbortController();
    const timer = setTimeout(() => void voice(control.signal, { later: true }).catch(() => {}), 1200);
    return () => { clearTimeout(timer); control.abort(new Error("Stopped")); };
  }, [film]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    pause();
    return run(async (signal) => {
      const name = `${fileName(film.title)}.mp4`;
      const disk = local?.makes ? undefined : await placeFor(name, timed.length).catch((e) => { throw e?.name === "AbortError" ? new CantSave("The video was not made, because no place was chosen for it.") : e; });
      try {
        await voice(signal);
        // All of it is asked for again, although most is known: what the page shows can be of another moment than this film.
        const [parts, icons, sound] = await Promise.all([picturesOf(film), iconsFor(iconNames(film)), musicOf(film)?.catch((e: Error) => { throw new CantSave(isOwnMusic(film.settings.music) ? `The music: ${e.message}` : "The music could not be loaded."); }) ?? null, fontsReady()]);
        for (const [id, why] of parts.problems) throw new CantSave(`“${nameOf(film.scenes[id])}”: ${why}`);
        setWork({ what: "file", part: 0 });
        const all = soundsOf(film);
        const now = { timed: timeFilm(film, (l) => all.get(l)?.duration), icons, drawn: parts.drawn, media: parts.media, fonts: true };
        if (local?.srt) await local.tell({ srt: srtOf(now.timed) });
        const video = await saveFilm(now, all, sound, (part) => setWork({ what: "file", part }), signal, subtitles, calm, disk);
        if (!local) keepMade(film.title, calm);
        if (video && local?.makes) await local.give(video);
        else if (video) download(video, name);
      } catch (e) {
        // What is half there is thrown away. If it is closed already, there is nothing to do.
        await disk?.abort().catch(() => {});
        throw e;
      }
    });
  };

  /** The voice says when each word is, so it is made first. */
  const saveSrt = () => run(async (signal) => {
    await voice(signal);
    const all = soundsOf(film);
    download(new Blob([srtOf(timeFilm(film, (l) => all.get(l)?.duration))], { type: "application/x-subrip" }), `${fileName(film.title)}.srt`);
  });

  // `npx @cybertechmind/md2magic-video make`: no window and nobody who clicks.
  const began = useRef(false);
  useEffect(() => {
    if (!local?.makes || began.current || !film.scenes.length) return;
    began.current = true;
    void save().then((is) => { if (is) void local?.tell({ done: true }); });
  }, [film]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!local?.makes) return;
    if (problem) void local.tell({ error: problem });
    else if (work) void local.tell(work.what === "file" ? { video: work.part } : { voice: work.of - work.news.left, of: work.of, loading: work.news.loading });
  }, [work, problem]);

  /** Also again, if the film names it but it was not here until now. */
  const takeMusic = (id: string) => {
    setMusicProblem("");
    const next = setSetting(md, "music", id);
    setMd(next);
    setCalm(next);
    void musicOf(readFilm(next))?.then(setMusic, () => {});
  };
  const askMusic = () => setAsks({ kind: "music", now: film.settings.music, take: takeMusic });
  const jump = useRef<number | null>(null);
  /** New scenes behind the chosen one. */
  const addScenes = (texts: string[]) => {
    const next = texts.reduce((text, t, i) => addScene(text, Math.min(picked + 1 + i, readFilm(text).scenes.length), t), md);
    setMd(next);
    setCalm(next);
    jump.current = Math.min(picked + 1, readFilm(next).scenes.length - 1);
  };
  const addOwn = (id: string) => void mediaOf(id).then((m) => addScenes([mediaScene(id, m.length)]), (e: Error) => setProblem(e.message));
  const showShelf = (which: typeof shelf) => {
    setTab("add");
    setShelf(which);
    if (which === "slides") setSlidesOnce(true);
    else setOther(null);
  };
  const pick = (name: string) => (value: string) => setMd(setSetting(md, name, value));
  const { settings } = film;
  const part = !work ? 0 : work.what === "file" ? work.part : 1 - work.news.left / Math.max(1, work.of);
  const errors = notes.filter((n) => n.level === "error").length;
  const kinds = useMemo(() => film.scenes.map((s) => animationOf(s, settings.version)), [film, settings.version]);
  const colors = useMemo(() => kinds.map(colorOf), [kinds]);
  const active = Math.min(picked, film.scenes.length - 1);
  // The chosen scene is the one at the line of the timeline.
  const under = Math.min(sceneAt(timed, playback.shown), film.scenes.length - 1);
  useEffect(() => setPicked(Math.max(0, under)), [under]);
  const busy = work?.what === "file";
  const showScene = (i: number) => {
    setPicked(i);
    const s = timed.scenes[i];
    if (s && !plays && !busy) seek(s.from, true);
  };
  // What was added is shown.
  useEffect(() => {
    if (jump.current === null) return;
    showScene(jump.current);
    jump.current = null;
  }, [timed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [side, setSide] = useSize("side", 500);
  const [low, setLow] = useSize("low", 232);
  const toLine = (n: number, mark?: boolean) => {
    setTab("text");
    requestAnimationFrame(() => editor.current?.goTo(n, mark));
  };
  const saveText = () => download(new Blob([md], { type: "text/markdown" }), `${fileName(film.title)}.md`);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh" style={{ "--side": `${side}px`, "--low": `${low}px` } as React.CSSProperties}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2">
        {!local && <AppSwitcher here="md2video" />}
        <h1 className="font-display text-lg font-extrabold tracking-tight" style={{ fontStretch: "expanded" }}><a href={local ? "https://md2video.cybertechmind.com" : "/"} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src="/logo.svg" alt="" className="size-7" /> md2video</a></h1>
        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <Choice name="Format" value={settings.format} of={FORMATS} onPick={pick("format")} />
          <Choice name="Theme" value={settings.theme} of={THEMES} onPick={pick("theme")} />
          <label title="The colour of the film" className="grid size-8 cursor-pointer place-items-center rounded-lg border focus-within:ring-2 focus-within:ring-ring"><i className="size-4 rounded-full" style={{ background: settings.accent }} /><input type="color" aria-label="The colour of the film" value={settings.accent} onChange={(e) => pick("accent")(`"${e.target.value}"`)} className="sr-only" /></label>
          <Choice name="Voice" value={settings.voice} of={VOICES} onPick={pick("voice")} />
          <Choice name="Music" value={settings.music} of={{ "": MUSIC, "Your own": [...(isOwnMusic(settings.music) ? [[settings.music, settings.music.split("/").pop()!.slice(0, 40)] as const] : []), ["+", "From your computer or a link…"]] }} onPick={(v) => (v === "+" ? askMusic() : pick("music")(v))} />
          <ThemeToggle />
          <span className="flex">
            <Button onClick={() => void save()} disabled={busy || drawing || !timed.length} className="rounded-r-none bg-field text-white hover:bg-field/85"><Download /> Download MP4</Button>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild><Button size="icon" disabled={busy || drawing || !timed.length} aria-label="Other files" title="Other files" className="ml-px rounded-l-none bg-field text-white hover:bg-field/85"><ChevronDown /></Button></DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={6} className="z-50 w-72 rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg">
                  <DropdownMenu.Item disabled={!film.scenes.some((s) => s.beats.some((b) => b.text))} onSelect={() => void saveSrt()} className="cursor-pointer rounded-lg px-3 py-2 outline-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-muted"><b className="font-medium">Subtitles (.srt)</b><span className="mt-0.5 block text-xs text-muted-foreground">For YouTube, LinkedIn and others. To leave them out of the picture, turn them off below the film</span></DropdownMenu.Item>
                  <DropdownMenu.Item onSelect={saveText} className="cursor-pointer rounded-lg px-3 py-2 outline-none data-highlighted:bg-muted"><b className="font-medium">Text of the film (.md)</b></DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </span>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(18rem,min(var(--side),60vw))_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_min(var(--low),55dvh)]">
        <section aria-label="The file" className="relative order-3 flex min-h-0 min-w-0 flex-col border-t lg:order-none lg:border-t-0 lg:border-r">
          <Resizer label="Width of the text" across value={side} onChange={setSide} />
          <div className="flex flex-wrap items-center border-b px-2 py-1.5 [&_[data-size=sm]]:px-1.5">
            <span className="mr-1 flex rounded-lg bg-muted p-0.5">
              {([["text", "Text", Type], ["add", "Add", Plus]] as const).map(([id, label, Icon]) => (
                <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex h-6.5 items-center gap-1.5 rounded-md px-2.5 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-3.5" /> {label}</button>
              ))}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setOpen("ai")}><Sparkles /> Ask AI</Button>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild><Button variant="ghost" size="sm"><FilmIcon /> Examples</Button></DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="start" sideOffset={6} className="z-50 min-w-56 rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg">
                  {EXAMPLES.map((e) => <DropdownMenu.Item key={e.title} onSelect={() => setMd(e.md)} className="cursor-pointer rounded-lg px-3 py-2 outline-none data-highlighted:bg-muted">{e.title}</DropdownMenu.Item>)}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <Button variant="ghost" size="sm" onClick={() => setOpen("versions")}><GitCompare /> Changes</Button>
            <span className="ml-auto flex">
              {local ? <span className="self-center px-2 text-xs text-muted-foreground" title="What you type is written into this file">{local.file}</span> : (
                <>
                  <Button asChild variant="ghost" size="icon" title="Open a Markdown file, or the film inside of an MP4">
                    <label className="cursor-pointer focus-within:ring-2 focus-within:ring-ring"><FolderOpen /><input type="file" accept=".md,.markdown,.txt,.mp4" aria-label="Open a file or a video" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void textOf(f).then((t) => { setMd(t); setProblem(""); }, (why: Error) => setProblem(why.message)); e.target.value = ""; }} /></label>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={saveText} aria-label="Save the text as a file" title="Save the text as a file"><FileDown /></Button>
                </>
              )}
            </span>
          </div>
          {tab === "text" ? <Editor handle={editor} md={md} film={film} colors={colors} names={kinds} active={active} onChange={(v, typing) => { setMd(v, typing); if (!typing) setCalm(v); }} onScene={showScene} onOwnMusic={askMusic} onOwn={(menu) => setAsks({ kind: "media", now: menu.value, take: (id) => void mediaOf(id).then((m) => { const next = menu.pick(id, m.length); setMd(next); setCalm(next); }, (e: Error) => setProblem(e.message)) })} onSlides={(s) => { setOther(s); showShelf("slides"); }} onMore={(s) => { setPicked(Math.max(0, s)); setOther(null); showShelf("slides"); }} onAdded={(s) => void (jump.current = s)} onAsking={setAsking} settings={settings} />
            : (
              <div role="tablist" aria-label="What to add" className="flex shrink-0 gap-1 border-b px-3 py-1.5">
                {([["effects", "Effects", Shapes], ["slides", "Slides", Presentation], ["files", "Your pictures and videos", ImagePlus]] as const).map(([id, label, Icon]) => (
                  <button key={id} type="button" role="tab" aria-selected={shelf === id} onClick={() => showShelf(id)} className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${shelf === id ? "bg-muted" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-3.5" /> {label}</button>
                ))}
              </div>
            )}
          {tab === "add" && shelf === "effects" && <Gallery settings={settings} onPick={(example) => addScenes([example])} />}
          {tab === "add" && shelf === "files" && <div className="h-[60dvh] overflow-y-auto p-3 lg:h-auto lg:min-h-0 lg:flex-1"><OwnFiles kind="media" onPick={addOwn} /></div>}
          {slidesOnce && <div className={tab === "add" && shelf === "slides" ? "contents" : "hidden"}><Shelf settings={settings} replaces={other === null || !film.scenes[other] ? undefined : nameOf(film.scenes[other])} onKeep={() => { setOther(null); setTab("text"); }} onPick={(slides) => {
            if (other === null) return addScenes(slides.map(slideScene));
            const next = setSlide(md, other, slides[0] ?? "");
            setMd(next);
            setCalm(next);
            setOther(null);
          }} /></div>}
          {!!notes.length && (
            <div className="max-h-44 overflow-y-auto border-t p-2 text-sm">
              <p className="px-2 pb-1 text-xs text-muted-foreground">{errors ? `${errors} to put right` : "Hints"}</p>
              <ul>{notes.map((n: Note, i) => (
                <li key={i}><button type="button" onClick={() => toLine(n.line, true)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                  {n.level === "error" ? <CircleAlert aria-label="Mistake" className="mt-0.5 size-4 shrink-0 text-destructive" /> : <Info aria-label="Hint" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                  <span className="min-w-0 flex-1">{n.text}</span><span className="shrink-0 text-xs text-muted-foreground tabular-nums">line {n.line}</span>
                </button></li>
              ))}</ul>
            </div>
          )}
        </section>
        <section aria-label="The film" className="order-1 flex min-w-0 flex-col gap-2 p-3 lg:order-none lg:min-h-0 lg:px-5">
          <Player ready={ready} playback={playback} subtitles={subtitles} onSubtitles={setSubtitles} busy={busy} />
          <div aria-live="polite" className="min-h-8 text-sm">
            {work ? (
              <div className="flex items-center gap-3">
                <Loader2 className="size-4 shrink-0 animate-spin" />
                <span>{work.what === "file" ? `Making the video: ${Math.round(part * 100)}%` : typeof work.news.loading === "number" ? `Loading the voice, only this once: ${work.news.loading}%` : `Making the voice: ${work.of - work.news.left} of ${work.of} lines`}</span>
                <span className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full bg-video transition-[width]" style={{ width: `${part * 100}%` }} /></span>
                {work.what === "voice" && !isFast(settings.voice) && <Button variant="outline" size="sm" onClick={() => pick("voice")("eleanor")} title="A small voice that is made faster than it speaks"><Zap /> Use a fast voice</Button>}
                <Button variant="ghost" size="sm" onClick={() => stop.current?.abort(new Error("Stopped"))}><X /> Stop</Button>
              </div>
            ) : problem ? <p role="alert" className="text-destructive">{problem}</p>
              : pictures.problems.size ? <p role="alert" className="text-destructive">{[...pictures.problems].map(([id, why]) => `“${film.scenes[id] ? nameOf(film.scenes[id]) : id + 1}”: ${why}`).join(" ")}</p>
              : musicProblem ? <p role="alert" className="flex flex-wrap items-center gap-2 text-destructive">{musicProblem} <Button variant="outline" size="sm" onClick={askMusic}>Choose music</Button></p>
              : <p className="text-muted-foreground">{drawing ? "Drawing…" : "All of it happens in your browser. Your text is not saved on a server."}</p>}
          </div>
        </section>
        <div className="relative order-2 h-60 min-w-0 border-t lg:order-none lg:col-span-2 lg:h-auto lg:min-h-0">
          <Resizer label="Height of the timeline" value={low} onChange={setLow} />
          <Timeline md={md} ready={ready} sounds={sounds} music={music} missing={missing} making={work?.what === "voice"} playback={playback} picked={picked} onPick={setPicked} onLine={toLine} onChange={(v) => { setMd(v); setCalm(v); }} undo={undo} redo={redo} onFile={(f) => { const fail = (e: Error) => setProblem(e.message); if (isMusicFile(f.name)) void addMusic(f).then(takeMusic, fail); else if (isMediaFile(f.name)) void addMedia(f).then(addOwn, fail); }} />
        </div>
      </main>
      {open === "versions" && <Versions md={md} onTake={(m) => { setMd(m); setOpen(""); }} onClose={() => setOpen("")} />}
      {asks && <Window title={asks.kind === "music" ? "Music of your own" : "A picture or a video"} onClose={() => setAsks(null)}><OwnFiles kind={asks.kind} now={asks.now} onPick={(id) => { asks.take(id); setAsks(null); }} /></Window>}
      {open === "ai" && <AskAi onFilm={(m) => { setMd(m); setOpen(""); }} onClose={() => setOpen("")} />}
    </div>
  );
}
