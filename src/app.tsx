import { CircleAlert, Download, FileDown, Film as FilmIcon, FolderOpen, GitCompare, Info, Loader2, Shapes, Sparkles, X } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { AppSwitcher } from "@/components/apps";
import { AskAi } from "@/components/ask-ai";
import { Gallery } from "@/components/gallery";
import { Player } from "@/components/player";
import { textOf, Versions } from "@/components/versions";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { picturesOf, type Drawn } from "@/lib/ask";
import { check, type Note } from "@/lib/check";
import { iconNames, readFilm } from "@/lib/film";
import { iconsFor, iconTest, type Icons } from "@/lib/icons";
import { local } from "@/lib/local";
import { keepMade } from "@/lib/made";
import { fontsReady } from "@/lib/paint";
import { CantSave, download, fileName, placeFor, saveFilm } from "@/lib/save";
import { linesOf, makeVoice, MUSIC, musicOf, soundsOf, VOICES, type VoiceNews } from "@/lib/sound";
import { setSetting } from "@/lib/setting";
import { timeFilm } from "@/lib/time";
import SAMPLE from "../examples/sign-in.md?raw";

/** Every file in the folder `examples`. */
const EXAMPLES = Object.values(import.meta.glob<string>("../examples/*.md", { eager: true, query: "?raw", import: "default" })).map((md) => ({ md, title: readFilm(md).title }));

const KEY = "md2video-draft";
const kept = () => {
  if (local) return "";
  try { return localStorage.getItem(KEY) || SAMPLE; } catch { return SAMPLE; }
};
const FORMATS = [["wide", "Wide 16:9"], ["square", "Square 1:1"], ["tall", "Tall 9:16"]] as const;
const THEMES = [["light", "Light"], ["dark", "Dark"]] as const;

function Choice({ name, value, of, onPick }: { name: string; value: string; of: readonly (readonly [string, string])[]; onPick: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{name}</span>
      <select value={value} onChange={(e) => onPick(e.target.value)} className="h-9 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {of.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  );
}

type Work = { what: "voice"; news: VoiceNews; of: number } | { what: "file"; part: number };

export function App() {
  const [md, setMd] = useState(kept);
  /** A moment after the last letter, so that not every letter asks for a picture. */
  const [calm, setCalm] = useState(md);
  useEffect(() => {
    const timer = setTimeout(() => {
      setCalm(md);
      if (!local) try { localStorage.setItem(KEY, md); } catch { /* It is only not kept. */ }
    }, 350);
    return () => clearTimeout(timer);
  }, [md]);
  const film = useMemo(() => readFilm(calm), [calm]);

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
  const [open, setOpen] = useState<"gallery" | "ai" | "versions" | "">("");
  const text = useRef<HTMLTextAreaElement>(null);
  const goTo = (line: number) => {
    const el = text.current;
    if (!el) return;
    const lines = md.split("\n");
    const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
    el.focus();
    el.setSelectionRange(from, from + (lines[line - 1]?.length ?? 0));
    // About in the middle. Long lines take more than one row, so it is not exact.
    el.scrollTop = Math.max(0, (el.scrollHeight * (line - 1)) / lines.length - el.clientHeight / 2);
  };
  /** Behind the scene in which the cursor is. */
  const addScene = (example: string) => {
    const at = text.current?.selectionStart ?? md.length;
    let next = -1;
    let inside = false;
    let from = 0;
    for (const l of md.split("\n")) {
      if (/^ {0,3}(`{3,}|~{3,})/.test(l)) inside = !inside;
      if (!inside && from > at && /^##? /.test(l)) { next = from; break; }
      from += l.length + 1;
    }
    const [a, b] = next < 0 ? [md, ""] : [md.slice(0, next), md.slice(next)];
    setMd(`${a.trimEnd()}\n\n${example.trim()}\n${b && `\n${b}`}`);
    setOpen("");
  };

  const [made, setMade] = useState(0);
  const sounds = useMemo(() => soundsOf(film), [film, made]); // eslint-disable-line react-hooks/exhaustive-deps
  const timed = useMemo(() => timeFilm(film, (l) => sounds.get(l)?.duration), [film, sounds]);
  const [icons, setIcons] = useState<Icons>({});
  const [pictures, setPictures] = useState<{ drawn: Map<number, Drawn>; problems: Map<number, string> }>({ drawn: new Map(), problems: new Map() });
  const [music, setMusic] = useState<AudioBuffer | null>(null);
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
    void Promise.resolve(musicOf(film)).then((v) => gone || setMusic(v), () => gone || setMusic(null));
    return () => void (gone = true);
  }, [film]);
  const ready = useMemo(() => ({ timed, icons, drawn: pictures.drawn, fonts }), [timed, icons, pictures, fonts]);

  const [subtitles, setSubtitles] = useState(true);
  const [work, setWork] = useState<Work | null>(null);
  const [problem, setProblem] = useState("");
  const stop = useRef<AbortController>(undefined);

  /** Has the voice made, if it isn't. False if that was stopped or did not work. */
  const voice = async (signal: AbortSignal) => {
    const all = linesOf(film).length;
    await makeVoice(film, (news) => setWork({ what: "voice", news: { ...news }, of: all }), signal);
    setMade((n) => n + 1);
  };
  const run = async (job: (signal: AbortSignal) => Promise<void>) => {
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
      setWork(null);
    }
  };
  const save = () =>
    run(async (signal) => {
      const name = `${fileName(film.title)}.mp4`;
      const disk = local?.makes ? undefined : await placeFor(name, timed.length).catch((e) => { throw e?.name === "AbortError" ? new CantSave("The video was not made, because no place was chosen for it.") : e; });
      try {
        await voice(signal);
        // All of it is asked for again, although most is known: what the page shows can be of another moment than this film.
        const [parts, icons, sound] = await Promise.all([picturesOf(film), iconsFor(iconNames(film)), musicOf(film)?.catch(() => { throw new CantSave("The music could not be loaded."); }) ?? null, fontsReady()]);
        for (const [id, why] of parts.problems) throw new CantSave(`“${film.scenes[id].title || `Scene ${id + 1}`}”: ${why}`);
        setWork({ what: "file", part: 0 });
        const all = soundsOf(film);
        const now = { timed: timeFilm(film, (l) => all.get(l)?.duration), icons, drawn: parts.drawn, fonts: true };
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

  // `npx md2video make`: no window and nobody who clicks.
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

  const pick = (name: string) => (value: string) => setMd((m) => setSetting(m, name, value));
  const { settings } = film;
  const part = !work ? 0 : work.what === "file" ? work.part : 1 - work.news.left / Math.max(1, work.of);
  const errors = notes.filter((n) => n.level === "error").length;
  const saveText = () => download(new Blob([md], { type: "text/markdown" }), `${fileName(film.title)}.md`);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2.5">
        {!local && <AppSwitcher here="md2video" />}
        <h1 className="font-display text-lg font-extrabold tracking-tight" style={{ fontStretch: "expanded" }}><a href={local ? "https://md2video.cybertechmind.com" : "/"} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src="/logo.svg" alt="" className="size-7" /> md2video</a></h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 xl:ml-auto">
          <Choice name="Format" value={settings.format} of={FORMATS} onPick={pick("format")} />
          <Choice name="Theme" value={settings.theme} of={THEMES} onPick={pick("theme")} />
          <Choice name="Voice" value={settings.voice} of={VOICES} onPick={pick("voice")} />
          <Choice name="Music" value={settings.music} of={MUSIC} onPick={pick("music")} />
          <ThemeToggle />
          <Button onClick={() => void save()} disabled={!!work || drawing || !timed.length} className="bg-video text-white hover:bg-video/85"><Download /> Download MP4</Button>
        </div>
      </header>
      <main className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,2fr)_3fr]">
        <section aria-label="The file" className="flex min-h-0 min-w-0 flex-col border-t lg:border-t-0 lg:border-r">
          <div className="flex flex-wrap items-center gap-1 border-b px-2 py-1.5">
            <Button variant="ghost" size="sm" onClick={() => setOpen("ai")}><Sparkles /> Ask your AI</Button>
            <Button variant="ghost" size="sm" onClick={() => setOpen("gallery")}><Shapes /> Animations</Button>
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
          <textarea ref={text} aria-label="Markdown" value={md} onChange={(e) => setMd(e.target.value)} spellCheck={false} className="h-[45dvh] w-full resize-none bg-muted/40 p-4 font-mono text-[13px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:h-auto lg:min-h-0 lg:flex-1" />
          {!!notes.length && (
            <div className="max-h-44 overflow-y-auto border-t p-2 text-sm">
              <p className="px-2 pb-1 text-xs text-muted-foreground">{errors ? `${errors} to put right` : "Hints"}</p>
              <ul>{notes.map((n: Note, i) => (
                <li key={i}><button type="button" onClick={() => goTo(n.line)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                  {n.level === "error" ? <CircleAlert aria-label="Mistake" className="mt-0.5 size-4 shrink-0 text-destructive" /> : <Info aria-label="Hint" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                  <span className="min-w-0 flex-1">{n.text}</span><span className="shrink-0 text-xs text-muted-foreground tabular-nums">line {n.line}</span>
                </button></li>
              ))}</ul>
            </div>
          )}
        </section>
        <section aria-label="The film" className="order-first flex min-w-0 flex-col gap-3 p-4 lg:order-none lg:min-h-0 lg:p-6">
          <Player ready={ready} sounds={sounds} music={music} subtitles={subtitles} onSubtitles={setSubtitles} busy={!!work} onPlay={() => run(voice)} />
          <div aria-live="polite" className="min-h-10 text-sm">
            {work ? (
              <div className="flex items-center gap-3">
                <Loader2 className="size-4 shrink-0 animate-spin" />
                <span className="shrink-0">{work.what === "file" ? `Making the video: ${Math.round(part * 100)}%` : typeof work.news.loading === "number" ? `Loading the voice, only this once: ${work.news.loading}%` : `Making the voice: ${work.of - work.news.left} of ${work.of} lines`}</span>
                <span className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full bg-video transition-[width]" style={{ width: `${part * 100}%` }} /></span>
                <Button variant="ghost" size="sm" onClick={() => stop.current?.abort(new Error("Stopped"))}><X /> Stop</Button>
              </div>
            ) : problem ? <p role="alert" className="text-destructive">{problem}</p>
              : pictures.problems.size ? <p role="alert" className="text-destructive">{[...pictures.problems].map(([id, why]) => `“${film.scenes[id]?.title || `Scene ${id + 1}`}”: ${why}`).join(" ")}</p>
              : <p className="text-muted-foreground">{drawing ? "Drawing…" : "All of it happens in your browser. Your text is not saved on a server."}</p>}
          </div>
        </section>
      </main>
      {open === "gallery" && <Gallery settings={settings} onPick={addScene} onClose={() => setOpen("")} />}
      {open === "versions" && <Versions md={md} onTake={(m) => { setMd(m); setOpen(""); }} onClose={() => setOpen("")} />}
      {open === "ai" && <AskAi onFilm={(m) => { setMd(m); setOpen(""); }} onClose={() => setOpen("")} />}
    </div>
  );
}
