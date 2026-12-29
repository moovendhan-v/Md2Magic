import { arch } from "./ask.ts";
import type { Film } from "./film.ts";
import type { Timed } from "./time.ts";

export type Sounds = Map<string, AudioBuffer>;
export const VOICES = [["af_heart", "Heart, American"], ["am_michael", "Michael, American"], ["bf_emma", "Emma, British"], ["bm_george", "George, British"], ["none", "No voice"]] as const;
export const MUSIC = [["none", "No music"], ["calm", "Calm"], ["focus", "Focus"], ["bright", "Bright"]] as const;
export const linesOf = (film: Film) => (film.settings.voice === "none" ? [] : [...new Set(film.scenes.flatMap((s) => s.beats.map((b) => b.text)).filter(Boolean))]);

/** Only for reading sound files: it never plays. */
const reader = () => new OfflineAudioContext(2, 1, 48_000);
const made = new Map<string, AudioBuffer>();
export const soundsOf = (film: Film): Sounds => new Map(linesOf(film).flatMap((l) => (made.has(`${film.settings.voice} ${l}`) ? [[l, made.get(`${film.settings.voice} ${l}`)!]] : [])));

export interface VoiceNews { left: number; loading?: number | null; broken?: boolean }
/** Has the missing lines made in this browser by the voice of md2arch. Ends when all are there. */
export function makeVoice(film: Film, tell: (n: VoiceNews) => void, signal: AbortSignal): Promise<void> {
  const { voice } = film.settings;
  const left = new Set(linesOf(film).filter((l) => !made.has(`${voice} ${l}`)));
  if (!left.size) return Promise.resolve();
  return new Promise((done, fail) => {
    const news: VoiceNews = { left: left.size };
    const end = (then: () => void) => {
      stop();
      signal.removeEventListener("abort", quit);
      then();
    };
    const quit = () => {
      void arch.send({ type: "md2magic:make", lines: [] });
      end(() => fail(signal.reason));
    };
    const stop = arch.hear(async (d) => {
      if (d.type !== "md2magic:made") return;
      if (typeof d.text === "string") {
        if (d.voice !== voice || !left.has(d.text)) return;
        const { text } = d;
        // A line it can't say stays silent, with the time to read it.
        if (d.audio instanceof Blob) made.set(`${voice} ${text}`, await reader().decodeAudioData(await d.audio.arrayBuffer()));
        left.delete(text);
        tell(Object.assign(news, { left: left.size, loading: null }));
        if (!left.size) end(done);
      } else if (d.broken) end(() => fail(new Error("The voice could not be loaded. Are you online?")));
      else if (typeof d.loading === "number") tell(Object.assign(news, { loading: d.loading }));
    });
    signal.addEventListener("abort", quit);
    tell(news);
    arch.send({ type: "md2magic:make", lines: [...left].map((text) => ({ text, voice })) }).catch((e) => end(() => fail(e)));
  });
}

const tracks = new Map<string, Promise<AudioBuffer>>();
export function musicOf(film: Film): Promise<AudioBuffer> | null {
  const id = film.settings.music;
  if (id === "none") return null;
  if (!tracks.has(id)) {
    const track = fetch(`/music/${id}.ogg`).then((r) => r.arrayBuffer()).then((b) => reader().decodeAudioData(b));
    tracks.set(id, track);
    track.catch(() => tracks.delete(id));
  }
  return tracks.get(id)!;
}

/** So that every word stays clear, and what it is when nobody speaks. */
const [BELOW, ALONE] = [0.1, 0.34];

/** Puts the voice and the music in place, from a moment of the film on. Used for playing and for the file. */
export function arrange(ctx: BaseAudioContext, out: AudioNode, timed: Timed, sounds: Sounds, music: AudioBuffer | null, from = 0) {
  const zero = ctx.currentTime - from;
  const nodes: AudioBufferSourceNode[] = [];
  const beats = timed.scenes.flatMap((s) => s.beats).filter((b) => b.text);
  for (const b of beats) {
    const sound = sounds.get(b.text);
    if (!sound || b.from + sound.duration <= from) continue;
    const node = new AudioBufferSourceNode(ctx, { buffer: sound });
    node.connect(out);
    node.start(Math.max(ctx.currentTime, zero + b.from), Math.max(0, from - b.from));
    nodes.push(node);
  }
  if (music) {
    const level = new GainNode(ctx, { gain: 0 });
    level.connect(out);
    const at = (t: number, v: number, slow = 0.25) => level.gain.setTargetAtTime(v, Math.max(ctx.currentTime, zero + t), slow);
    const talks = (t: number) => beats.some((b) => sounds.has(b.text) && t >= b.from - 0.3 && t < b.to);
    at(from, talks(from) ? BELOW : ALONE, 0.12);
    for (const b of beats) {
      if (!sounds.has(b.text)) continue;
      if (b.from - 0.3 > from) at(b.from - 0.3, BELOW);
      if (b.to > from) at(b.to, ALONE, 0.5);
    }
    at(Math.max(from, timed.length - 1.6), 0, 0.45);
    const node = new AudioBufferSourceNode(ctx, { buffer: music, loop: true });
    node.connect(level);
    node.start(ctx.currentTime, from % music.duration);
    nodes.push(node);
  }
  return () => nodes.forEach((n) => { try { n.stop(); } catch { /* It has ended by itself. */ } });
}
