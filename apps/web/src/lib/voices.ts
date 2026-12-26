import { useSyncExternalStore } from "react";

/** The voices of md2arch and md2slides, by the same names. */
export const VOICES = [
  { about: "Natural and full. Downloads about 90 MB once.", voices: [["af_heart", "Heart", "American"], ["am_michael", "Michael", "American"], ["bf_emma", "Emma", "British"], ["bm_george", "George", "British"]] },
  { about: "Natural and quick, for a slower computer. Downloads about 20 MB once.", voices: [["eleanor", "Eleanor", "Calm"], ["otis", "Otis", "Deep"], ["edith", "Edith", "Older, soft"], ["frank", "Frank", "Older, rough"]] },
] as const;
const DEVICE = "device";
const KEY = "md2magic-voice";
const known = (v: unknown): v is string => v === DEVICE || VOICES.some((g) => g.voices.some(([id]) => id === v));
export const nameOf = (voice: string) => VOICES.flatMap((g) => [...g.voices]).find(([id]) => id === voice)?.[1] ?? "This device";

interface Ask {
  id: number;
  text: string;
  voice: string;
  win: Window;
  origin: string;
}
type Made = { loading?: number | null; broken?: boolean; speed?: number | null; text?: string; voice?: string; audio?: Blob; bad?: boolean };

const keyOf = (text: string, voice: string) => `${voice} ${text}`;
/** Making a line may take longer than the ones before it did. */
const SAFE = 1.4;
/** Milliseconds to say a letter, and the pause after a line. */
const LETTER = 60;
const PAUSE = 400;

/**
 * How long to wait, in milliseconds, until all of these can be said without a stop: each has to be made by the time the
 * ones before it are said. `speed` is the milliseconds to make one letter; null, while that is unknown, waits for all.
 */
export function waitFor(lines: { text: string; made: boolean }[], speed: number | null): number | null {
  let [work, said, wait] = [0, 0, 0];
  for (const { text, made } of lines) {
    if (!made) {
      if (speed === null) return null;
      work += text.length * speed * SAFE;
      wait = Math.max(wait, work - said);
    }
    said += text.length * LETTER + PAUSE;
  }
  return wait;
}

/**
 * One voice for the whole page. A hidden frame of md2arch makes it, and the diagrams and slides on the page get theirs
 * from here too, so the model is downloaded and held in memory once.
 */
class Voices {
  private maker?: { win: Window; origin: string };
  private sounds = new Map<string, { audio: Blob; url: string }>();
  private bad = new Set<string>();
  private asks: Ask[] = [];
  private own: string[] = [];
  private urgent = 0;
  private later = false;
  private listeners = new Set<() => void>();
  private sent: { keys: string[]; later: boolean } = { keys: [], later: false };
  /** What a component shows: a new object whenever something changed. */
  state: { voice: string; loading: number | null; broken: boolean; speed: number | null };

  constructor() {
    let voice: string | null = null;
    try {
      voice = localStorage.getItem(KEY);
    } catch {} // Private windows may refuse.
    this.state = { voice: known(voice) ? voice : "af_heart", loading: null, broken: false, speed: null };
  }

  watch = (tell: () => void) => {
    this.listeners.add(tell);
    return () => void this.listeners.delete(tell);
  };
  private set(patch: Partial<Voices["state"]>) {
    this.state = { ...this.state, ...patch };
    for (const tell of [...this.listeners]) tell();
  }

  choose(voice: string) {
    try {
      localStorage.setItem(KEY, voice);
    } catch {}
    this.own = [];
    this.set({ voice, broken: false, loading: null, speed: null });
  }

  sound = (text: string) => this.sounds.get(keyOf(text, this.state.voice))?.url;
  /** It can't be said with this voice, so the device has to. */
  fails = (text: string) => this.state.voice === DEVICE || this.state.broken || this.bad.has(keyOf(text, this.state.voice));

  private has = (text: string) => this.fails(text) || this.sounds.has(keyOf(text, this.state.voice));
  /** How much of this can be said, and how long until all of it can without a stop. */
  prepared(texts: string[]) {
    const lines = texts.map((text) => ({ text, made: this.has(text) }));
    return { made: lines.filter((l) => l.made).length, of: lines.length, wait: waitFor(lines, this.state.speed) };
  }

  /** What the page itself says next. The first `urgent` lines come before what its frames ask for. `later`: perhaps, so without hurry. */
  want(texts: string[], urgent: number, later = false) {
    this.own = texts;
    this.urgent = urgent;
    this.later = later;
    this.push();
  }

  private push() {
    if (!this.maker) return;
    const own = this.state.voice === DEVICE ? [] : this.own.map((text) => ({ text, voice: this.state.voice }));
    const all = [...own.slice(0, this.urgent), ...this.asks.map(({ text, voice }) => ({ text, voice })), ...own.slice(this.urgent)];
    const open = [...new Map(all.map((l) => [keyOf(l.text, l.voice), l]))].flatMap(([key, l]) => (this.sounds.has(key) || this.bad.has(key) ? [] : [l]));
    const lines = open.filter((l) => l.voice === open[0].voice);
    const later = this.later && !this.asks.length;
    const keys = lines.map((l) => keyOf(l.text, l.voice));
    // It goes through the list by itself, so only another list has to be sent.
    const left = this.sent.keys.filter((key) => !this.sounds.has(key) && !this.bad.has(key));
    if (this.sent.later === later && left.length === keys.length && left.every((key, i) => key === keys[i])) return;
    this.sent = { keys, later };
    this.maker.win.postMessage({ type: "md2magic:make", lines, later }, this.maker.origin);
  }

  /** The frame that makes the voices is there, or is gone. */
  attach(maker?: { win: Window; origin: string }) {
    this.maker = maker;
    this.sent = { keys: [], later: false };
    this.push();
  }

  heard({ loading, broken, speed, text, voice, audio, bad }: Made) {
    if (text !== undefined && voice !== undefined) {
      const key = keyOf(text, voice);
      if (audio instanceof Blob && !this.sounds.has(key)) this.sounds.set(key, { audio, url: URL.createObjectURL(audio) });
      if (bad) this.bad.add(key);
      this.answer();
      this.push();
      return this.set({});
    }
    if (typeof speed === "number" && speed !== this.state.speed) this.set({ speed });
    if (broken) this.fail();
    else if (loading !== undefined && loading !== this.state.loading) {
      const waiting = new Map(this.asks.map((a) => [a.win, a.origin]));
      waiting.forEach((origin, win) => loading !== null && win.postMessage({ type: "md2magic:said", progress: loading }, origin));
      this.set({ loading });
    }
  }
  /** Without a voice, everything is said by the device. */
  fail() {
    if (this.state.broken) return;
    for (const a of this.asks) a.win.postMessage({ type: "md2magic:said", id: a.id, failed: "No voice" }, a.origin);
    this.asks = [];
    this.set({ broken: true, loading: null });
  }

  /** A diagram or a deck on the page needs this line. */
  ask(a: Ask) {
    if (this.state.broken) return a.win.postMessage({ type: "md2magic:said", id: a.id, failed: "No voice" }, a.origin);
    this.asks.push(a);
    this.answer();
    this.push();
  }
  forget(win: Window, id?: number) {
    this.asks = this.asks.filter((a) => a.win !== win || (id !== undefined && a.id !== id));
    this.push();
  }
  private answer() {
    this.asks = this.asks.filter((a) => {
      const key = keyOf(a.text, a.voice);
      const audio = this.sounds.get(key)?.audio;
      if (!audio && !this.bad.has(key)) return true;
      a.win.postMessage({ type: "md2magic:said", id: a.id, ...(audio ? { audio } : { error: "Could not be said" }) }, a.origin);
      return false;
    });
  }
}

export const voices = new Voices();
export const useVoices = () => useSyncExternalStore(voices.watch, () => voices.state);

function sayWithDevice(text: string, done: () => void) {
  if (typeof speechSynthesis === "undefined") {
    const wait = setTimeout(done, 1500 + text.length * 60);
    return () => clearTimeout(wait);
  }
  const words = new SpeechSynthesisUtterance(text);
  words.onend = words.onerror = done;
  const wait = setTimeout(() => speechSynthesis.speak(words), 80);
  return () => {
    clearTimeout(wait);
    words.onend = words.onerror = null;
    speechSynthesis.cancel();
  };
}

/** One for all, since some browsers only let one play that was started by a click. */
let player: HTMLAudioElement | undefined;
export function unlock() {
  player ??= new Audio();
  const head = new Uint8Array([82, 73, 70, 70, 38, 0, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, 1, 0, 128, 62, 0, 0, 0, 125, 0, 0, 2, 0, 16, 0, 100, 97, 116, 97, 2, 0, 0, 0, 0, 0]);
  player.src = URL.createObjectURL(new Blob([head], { type: "audio/wav" }));
  void player.play().catch(() => {});
}

/** Says it as soon as it is made. `onWait` hears whether that takes long. Returns how to stop. */
export function say(text: string, onDone: () => void, onWait: (waiting: boolean) => void): () => void {
  let stop = () => {};
  let begun = false;
  const slow = setTimeout(() => onWait(true), 400);
  const look = () => {
    if (begun) return;
    const url = voices.sound(text);
    if (!url && !voices.fails(text)) return;
    begun = true;
    clearTimeout(slow);
    onWait(false);
    if (!url) return void (stop = sayWithDevice(text, onDone));
    const audio = (player ??= new Audio());
    audio.onended = onDone;
    audio.src = url;
    audio.play().catch(() => audio.onended && (stop = sayWithDevice(text, onDone)));
    stop = () => {
      audio.onended = null;
      audio.pause();
    };
  };
  const unwatch = voices.watch(look);
  look();
  return () => {
    begun = true;
    clearTimeout(slow);
    unwatch();
    onWait(false);
    stop();
  };
}
