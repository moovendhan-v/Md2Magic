import { arch } from "./ask.ts";
import { isOwnMusic, type Film } from "./film.ts";
import { clipKey, clipSounds } from "./media.ts";
import { keepOwn, ownFile } from "./own.ts";
import { goesOn, type Timed } from "./time.ts";

export type Sounds = Map<string, AudioBuffer>;
export const linesOf = (film: Film) => (film.settings.voice === "none" ? [] : [...new Set(film.scenes.flatMap((s) => s.beats.map((b) => b.text)).filter(Boolean))]);

/** Only for reading sound files: it never plays. */
const reader = () => new OfflineAudioContext(2, 1, 48_000);
const made = new Map<string, AudioBuffer>();
export const soundsOf = (film: Film): Sounds => new Map([...linesOf(film).flatMap((l): [string, AudioBuffer][] => (made.has(`${film.settings.voice} ${l}`) ? [[l, made.get(`${film.settings.voice} ${l}`)!]] : [])), ...clipSounds(film)]);

/** Lines that a voice can't say. They stay silent, with the time to read them. */
const silent = new Set<string>();
/** The lines that still have to be made. */
export const missingOf = (film: Film) => new Set(linesOf(film).filter((l) => !made.has(`${film.settings.voice} ${l}`) && !silent.has(`${film.settings.voice} ${l}`)));

export interface VoiceNews { left: number; loading?: number | null; /** Milliseconds for one letter. */ speed?: number }
/**
 * Has the missing lines made in this browser by the voice of md2arch, those after the line `from` of the file first.
 * Ends when all are there. `later`: without hurry, for what may be played soon.
 */
export function makeVoice(film: Film, tell: (n: VoiceNews) => void, signal: AbortSignal, { from = 0, later = false } = {}): Promise<void> {
  const { voice } = film.settings;
  const missing = missingOf(film);
  const beats = film.scenes.flatMap((s) => s.beats).filter((b) => missing.has(b.text));
  const left = new Set([...beats.filter((b) => b.line >= from), ...beats].map((b) => b.text));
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
        if (!(d.audio instanceof Blob)) silent.add(`${voice} ${text}`);
        else made.set(`${voice} ${text}`, await reader().decodeAudioData(await d.audio.arrayBuffer()));
        left.delete(text);
        tell(Object.assign(news, { left: left.size, loading: null }));
        if (!left.size) end(done);
      } else if (d.broken) end(() => fail(new Error("The voice could not be loaded. Are you online?")));
      else if (typeof d.loading === "number" || typeof d.speed === "number") tell(Object.assign(news, { loading: typeof d.loading === "number" ? d.loading : null }, typeof d.speed === "number" && { speed: d.speed }));
    });
    if (signal.aborted) return quit();
    signal.addEventListener("abort", quit);
    tell(news);
    arch.send({ type: "md2magic:make", lines: [...left].map((text) => ({ text, voice })), later }).catch((e) => end(() => fail(e)));
  });
}

/** Own music gets as loud as the tracks that are here, so that the voice stays clear above it. */
const LOUD = 0.085;
function evened(sound: AudioBuffer) {
  const all = Array.from({ length: sound.numberOfChannels }, (_, i) => sound.getChannelData(i));
  let [sum, most, n] = [0, 0, 0];
  for (const data of all) for (let i = 0; i < data.length; i += 7) { sum += data[i] ** 2; most = Math.max(most, Math.abs(data[i])); n++; }
  const by = Math.min(LOUD / Math.max(1e-4, Math.sqrt(sum / Math.max(1, n))), 0.9 / Math.max(1e-4, most), 12);
  for (const data of all) for (let i = 0; i < data.length; i++) data[i] *= by;
  return sound;
}
const decoded = async (file: Blob) => {
  if (file.size > 80_000_000) throw new Error("This file is larger than 80 MB.");
  return evened(await reader().decodeAudioData(await file.arrayBuffer()).catch(() => { throw new Error("This is not a sound file that your browser can read."); }));
};
/** Loads music of your own, or says why that does not work. */
export async function tryMusic(id: string) {
  const track = Promise.resolve(tracks.get(id) ?? ownFile(id).then(decoded));
  await track;
  tracks.set(id, track);
}
/** Keeps a sound file from the computer, and gives back its name. */
export async function addMusic(file: File) {
  const track = await decoded(file);
  const id = await keepOwn(file);
  if (!isOwnMusic(id)) throw new Error("The name of the file has to end with .mp3, .m4a, .ogg, .wav or .flac.");
  tracks.set(id, Promise.resolve(track));
  return id;
}
const tracks = new Map<string, Promise<AudioBuffer>>();
export function musicOf(film: Film): Promise<AudioBuffer> | null {
  const id = film.settings.music;
  if (id === "none") return null;
  if (!tracks.has(id)) {
    const track = isOwnMusic(id) ? ownFile(id).then(decoded) : fetch(`/music/${id}.ogg`).then((r) => r.arrayBuffer()).then((b) => reader().decodeAudioData(b));
    tracks.set(id, track);
    track.catch(() => tracks.delete(id));
  }
  return tracks.get(id)!;
}

/** Something that is heard over the music. `at`: the second of a video at which it begins. */
interface Heard { text: string; from: number; to: number; at?: number }
/** So that every word stays clear, and what it is when nobody speaks. */
const [BELOW, ALONE] = [0.1, 0.34];

/** How much of the voice is ready before a film with missing lines begins, in seconds. */
const AHEAD = 10;
/** Whether it can play from a moment on, although some lines are not made yet. `speed`: milliseconds for one letter. */
export function canPlay(timed: Timed, missing: Set<string>, at: number, speed?: number) {
  const open = timed.scenes.flatMap((s) => s.beats).filter((b) => missing.has(b.text) && b.to > at);
  if (!open.length || open[0].from - at >= AHEAD) return true;
  if (!speed || open[0].from - at < 0.4) return false;
  // Each line has to be there before its turn, with some time to spare.
  let ready = 0;
  return open.every((b) => (ready += b.text.length * speed * 1.3) <= (b.from - at) * 1000);
}

/**
 * Puts the voice and the music in place, from a moment of the film on. Used for playing and for the file. `put` takes a
 * film in which more lines are made, and what sounds goes on meanwhile.
 */
export function arrange(ctx: BaseAudioContext, out: AudioNode, first: Timed, firstSounds: Sounds, firstMusic: AudioBuffer | null, start = 0) {
  const zero = ctx.currentTime - start;
  const voices = new Map<string, AudioBufferSourceNode>();
  const level = new GainNode(ctx, { gain: 0 });
  level.connect(out);
  let track: AudioBufferSourceNode | undefined;
  const end = (n?: AudioBufferSourceNode) => { try { n?.stop(); } catch { /* It has ended by itself. */ } };
  const put = (timed: Timed, sounds: Sounds, music: AudioBuffer | null) => {
    const from = ctx.currentTime - zero;
    // What a video says itself is heard where nobody speaks over it.
    const beats: Heard[] = timed.scenes.flatMap((s, i): Heard[] => {
      const said = s.beats.filter((b) => b.text);
      return said.length || !s.media || !sounds.has(clipKey(s.media.src)) ? said : [{ text: clipKey(s.media.src), from: s.from + (goesOn(timed.scenes, i) ? 0 : 0.4), to: s.to, at: s.media.at }];
    });
    const keyOf = (b: Heard) => `${b.from.toFixed(3)} ${b.at === undefined ? "" : b.to.toFixed(3)} ${b.text}`;
    const keys = new Set(beats.map(keyOf));
    for (const [key, node] of voices) if (!keys.has(key)) { end(node); voices.delete(key); }
    for (const b of beats) {
      const sound = sounds.get(b.text);
      if (!sound || voices.has(keyOf(b)) || (b.at === undefined ? b.from + sound.duration : b.to) <= from) continue;
      const node = new AudioBufferSourceNode(ctx, { buffer: sound, loop: b.at !== undefined });
      node.connect(out);
      node.start(Math.max(ctx.currentTime, zero + b.from), ((b.at ?? 0) + Math.max(0, from - b.from)) % sound.duration);
      if (b.at !== undefined) node.stop(zero + b.to);
      voices.set(keyOf(b), node);
    }
    if (track && track.buffer !== music) { end(track); track = undefined; }
    if (!music) return;
    level.gain.cancelScheduledValues(ctx.currentTime);
    const at = (t: number, v: number, slow = 0.25) => level.gain.setTargetAtTime(v, Math.max(ctx.currentTime, zero + t), slow);
    const talks = (t: number) => beats.some((b) => sounds.has(b.text) && t >= b.from - 0.3 && t < b.to);
    at(from, talks(from) ? BELOW : ALONE, 0.12);
    for (const b of beats) {
      if (!sounds.has(b.text)) continue;
      if (b.from - 0.3 > from) at(b.from - 0.3, BELOW);
      if (b.to > from) at(b.to, ALONE, 0.5);
    }
    at(Math.max(from, timed.length - 1.6), 0, 0.45);
    if (track) return;
    track = new AudioBufferSourceNode(ctx, { buffer: music, loop: true });
    track.connect(level);
    track.start(ctx.currentTime, from % music.duration);
  };
  put(first, firstSounds, firstMusic);
  return { put, at: () => ctx.currentTime - zero, stop: () => { voices.forEach(end); end(track); } };
}
