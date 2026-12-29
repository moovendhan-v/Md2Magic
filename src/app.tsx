import { Download, Loader2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Player } from "@/components/player";
import { Button } from "@/components/ui/button";
import { picturesOf, type Drawn } from "@/lib/ask";
import { readFilm } from "@/lib/film";
import { iconsFor, type Icons } from "@/lib/icons";
import { fontsReady } from "@/lib/paint";
import { CantSave, download, fileName, saveFilm } from "@/lib/save";
import { linesOf, makeVoice, MUSIC, musicOf, soundsOf, VOICES, type VoiceNews } from "@/lib/sound";
import { setSetting } from "@/lib/setting";
import { timeFilm } from "@/lib/time";
import SAMPLE from "../examples/sign-in.md?raw";

const KEY = "md2video-draft";
const kept = () => {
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
      try { localStorage.setItem(KEY, md); } catch { /* It is only not kept. */ }
    }, 350);
    return () => clearTimeout(timer);
  }, [md]);
  const film = useMemo(() => readFilm(calm), [calm]);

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
    void iconsFor([...new Set(film.scenes.flatMap((s) => s.items.flatMap((i) => (i.icon ? [i.icon] : []))))]).then((v) => gone || setIcons(v), () => {});
    void picturesOf(film).then((v) => {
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
  const newest = useRef({ film, ready, music });
  useEffect(() => void (newest.current = { film, ready, music }));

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
      await voice(signal);
      setWork({ what: "file", part: 0 });
      const all = soundsOf(film);
      const now = { ...newest.current.ready, timed: timeFilm(film, (l) => all.get(l)?.duration) };
      download(await saveFilm(now, all, newest.current.music, (part) => setWork({ what: "file", part }), signal, subtitles), `${fileName(film.title)}.mp4`);
    });

  const pick = (name: string) => (value: string) => setMd((m) => setSetting(m, name, value));
  const { settings } = film;
  const part = !work ? 0 : work.what === "file" ? work.part : 1 - work.news.left / Math.max(1, work.of);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2.5">
        <h1 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight" style={{ fontStretch: "expanded" }}><img src="/logo.svg" alt="" className="size-7" /> md2video</h1>
        <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
          <Choice name="Format" value={settings.format} of={FORMATS} onPick={pick("format")} />
          <Choice name="Theme" value={settings.theme} of={THEMES} onPick={pick("theme")} />
          <Choice name="Voice" value={settings.voice} of={VOICES} onPick={pick("voice")} />
          <Choice name="Music" value={settings.music} of={MUSIC} onPick={pick("music")} />
          <Button onClick={() => void save()} disabled={!!work || drawing || !timed.length} className="bg-video text-white hover:bg-video/85"><Download /> Download MP4</Button>
        </div>
      </header>
      <main className="grid min-h-0 flex-1 lg:grid-cols-[minmax(20rem,2fr)_3fr]">
        <textarea aria-label="Markdown" value={md} onChange={(e) => setMd(e.target.value)} spellCheck={false} className="h-[45dvh] resize-none border-t bg-muted/40 p-4 font-mono text-[13px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:h-auto lg:border-t-0 lg:border-r" />
        <div className="order-first flex min-w-0 flex-col gap-3 p-4 lg:order-none lg:min-h-0 lg:p-6">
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
        </div>
      </main>
    </div>
  );
}
