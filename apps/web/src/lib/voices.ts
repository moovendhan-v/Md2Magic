import { useSyncExternalStore } from "react";
import { bestVoice, sayWithDevice, silence, silentFor, voicesHere } from "./device-voice.ts";
import { isEnglish } from "./languages.ts";
import { pack, small, TYPE, unpack } from "./voice-file.ts";

/** The voices of md2arch and md2slides, by the same names. */
export const VOICES = [
  { about: "Natural and full. Downloads about 90 MB once.", voices: [["af_heart", "Heart", "American"], ["am_michael", "Michael", "American"], ["bf_emma", "Emma", "British"], ["bm_george", "George", "British"]] },
  { about: "Natural and quick, for a slower computer. Downloads about 20 MB once.", voices: [["eleanor", "Eleanor", "Calm"], ["otis", "Otis", "Deep"], ["edith", "Edith", "Older, soft"], ["frank", "Frank", "Older, rough"]] },
] as const;
const DEVICE = "device";
const HEART = "af_heart";
/** What a frame is told in another language than English. One that does not know `lang` yet then asks here for it and gets a silence, rather than reading with an English voice. */
export const SILENT = "silent";
const KEY = "md2magic-voice";
/** What reads meanwhile, where the chosen voice would take too long. */
const QUICK = "eleanor";
/** How fast the full voices were made here. A computer that was busy may be quick again the next day. */
const PACE = "md2magic-pace";
const DAY = 86_400_000;
const isFull = (voice: string) => voice.includes("_");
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
  /** What came with the file, or was saved with it. */
  private saved = new Set<string>();
  /** Which text the saved voice was made for. Null without one. */
  savedFor: string | null = null;
  /** Files whose saved voice is on its way. Until it is there, nothing is made. */
  private coming = 0;
  /** Someone chose a voice, so a file does not bring its own. */
  private chosen: boolean;
  private listeners = new Set<() => void>();
  private sent: { keys: string[]; later: boolean } = { keys: [], later: false };
  /** What a component shows: a new object whenever something changed. */
  state: { voice: string; loading: number | null; broken: boolean; speed: number | null; /** The voice that the present one stands in for, and how long that would have taken. */ instead: { voice: string; wait: number } | null; /** Another language than English, which only the device can read. */ lang: string | null; /** It has no voice for that. */ mute: boolean };
  /** The voice for English, while the page is in another language. */
  private usual: string;
  private listening = false;
  private pace: number | null = null;
  /** Someone rather waits for the full voice. */
  private patient = false;
  /** What is made now is for the voice that is stood in for. */
  private spare = false;

  constructor() {
    let voice: string | null = null;
    try {
      voice = localStorage.getItem(KEY);
      const { speed, at } = JSON.parse(localStorage.getItem(PACE) ?? "{}");
      if (speed > 0 && Date.now() - at < DAY) this.pace = speed;
    } catch {} // Private windows may refuse.
    this.chosen = known(voice);
    const first = known(voice) ? voice : HEART;
    this.state = { voice: first, loading: null, broken: false, speed: this.speedOf(first), instead: null, lang: null, mute: false };
    this.usual = first;
  }

  /** The language of what is shown. The natural voices only speak English. */
  speakIn(lang?: string) {
    const other = lang && !isEnglish(lang) ? lang : null;
    if (other === this.state.lang) return;
    if (other) {
      this.back();
      if (!this.state.lang) this.usual = this.state.voice;
    }
    const voice = other ? DEVICE : this.usual;
    this.set({ lang: other, mute: false, voice, broken: false, loading: null, speed: this.speedOf(voice) });
    if (other) this.look();
    this.answer();
  }
  /** Whether the device has a voice for the language. It may find more of them later. */
  private look = () => {
    void voicesHere().then((all) => {
      const mute = !!this.state.lang && !bestVoice(all, this.state.lang);
      if (mute !== this.state.mute) this.set({ mute });
    });
    if (!this.listening && typeof speechSynthesis !== "undefined") speechSynthesis.addEventListener?.("voiceschanged", this.look);
    this.listening = true;
  };

  watch = (tell: () => void) => {
    this.listeners.add(tell);
    return () => void this.listeners.delete(tell);
  };
  private set(patch: Partial<Voices["state"]>) {
    this.state = { ...this.state, ...patch };
    for (const tell of [...this.listeners]) tell();
  }

  private speedOf = (voice: string) => (isFull(voice) ? this.pace : null);

  /** A quick voice reads for now. The chosen one stays the choice, and is made when there is nothing else to make. */
  standIn(wait: number) {
    const { voice, instead } = this.state;
    if (instead || this.patient || !isFull(voice)) return;
    this.set({ voice: QUICK, broken: false, loading: null, speed: null, instead: { voice, wait } });
  }
  canStandIn = () => !this.state.instead && !this.patient && isFull(this.state.voice);
  /** The chosen voice again. `patient`: however long it takes. */
  back(patient = false) {
    const { instead } = this.state;
    if (!instead) return;
    if (patient) this.patient = true;
    this.set({ voice: instead.voice, broken: false, loading: null, speed: this.speedOf(instead.voice), instead: null });
  }
  /** The voice that is stood in for has all of this by now. */
  isBack = (texts: string[]) => {
    const { instead } = this.state;
    return !!instead && texts.length > 0 && texts.every((text) => this.sounds.has(keyOf(text, instead.voice)) || this.bad.has(keyOf(text, instead.voice)));
  };

  choose(voice: string) {
    try {
      localStorage.setItem(KEY, voice);
    } catch {}
    this.own = [];
    this.chosen = true;
    this.usual = voice;
    if (!this.state.lang) this.set({ voice, broken: false, loading: null, speed: this.speedOf(voice), instead: null });
  }

  sound = (text: string) => this.sounds.get(keyOf(text, this.state.voice))?.url;
  /** It can't be said with this voice, so the device has to. */
  fails = (text: string) => this.state.voice === DEVICE || (!this.sound(text) && (this.state.broken || this.bad.has(keyOf(text, this.state.voice))));

  /** Takes the voice that was saved with a file. Where there is none, or it does not play here, it is made as always. */
  async open(get: () => Promise<Uint8Array<ArrayBuffer> | null>) {
    this.coming++;
    this.savedFor = null;
    this.set({});
    try {
      const bytes = new Audio().canPlayType(TYPE) ? await get() : null;
      const file = bytes && unpack(bytes);
      if (file && known(file.voice)) {
        this.savedFor = file.hash;
        for (const [text, audio] of file.lines) this.keep(keyOf(text, file.voice), audio);
        for (const text of file.lines.keys()) this.saved.add(keyOf(text, file.voice));
      }
      const voice = file && known(file.voice) ? file.voice : HEART;
      if (!this.chosen && this.state.lang) this.usual = voice;
      else if (!this.chosen && voice !== this.state.voice) this.set({ voice, speed: this.speedOf(voice) });
    } catch {
      // Then it is made here.
    } finally {
      this.coming--;
      this.answer();
      this.push();
      this.set({});
    }
  }
  /** Whether others get all of this without making it. What can't be said does not count. */
  isSaved = (texts: string[]) => texts.every((text) => this.saved.has(keyOf(text, this.state.voice)) || !this.sound(text));
  /** How many lines were not saved. */
  unsaved = (texts: string[]) => new Set(texts.filter((text) => !this.saved.has(keyOf(text, this.state.voice)))).size;
  /** Whether something of it was saved with this voice. */
  hasSaved = (texts: string[]) => texts.some((text) => this.saved.has(keyOf(text, this.state.voice)));
  /** About how many bytes these lines have once they are saved. */
  weigh = (texts: string[]) => [...new Set(texts)].reduce((sum, text) => {
    const audio = this.sounds.get(keyOf(text, this.state.voice))?.audio;
    return sum + (audio ? (audio.type === TYPE ? audio.size : audio.size * (5000 / 48_000)) : 0);
  }, 0);
  /** These lines as a file, to be saved. */
  async file(texts: string[], hash: string) {
    const { voice } = this.state;
    const lines = new Map<string, Blob>();
    for (const text of new Set(texts)) {
      const sound = this.sounds.get(keyOf(text, voice));
      if (sound) lines.set(text, await small(sound.audio));
    }
    return { bytes: await pack({ voice, hash, lines }), done: () => {
      for (const text of lines.keys()) this.saved.add(keyOf(text, voice));
      this.savedFor = hash;
      this.set({});
    } };
  }
  private keep(key: string, audio: Blob) {
    if (!this.sounds.has(key)) this.sounds.set(key, { audio, url: URL.createObjectURL(audio) });
  }

  private has = (text: string) => this.fails(text) || this.sounds.has(keyOf(text, this.state.voice));
  /** How much of this can be said, and how long until all of it can without a stop. */
  prepared(texts: string[]) {
    const lines = texts.map((text) => ({ text, made: this.has(text) }));
    return { made: lines.filter((l) => l.made).length, of: lines.length, wait: waitFor(lines, this.state.speed) };
  }

  /** How many milliseconds the voice takes for this line, or about how many where it is not made. */
  lengthOf(text: string): Promise<number> {
    const url = this.sound(text);
    if (!url) return Promise.resolve(text.length * LETTER);
    return new Promise((done) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => done(Number.isFinite(audio.duration) ? audio.duration * 1000 : text.length * LETTER);
      audio.onerror = () => done(text.length * LETTER);
      audio.src = url;
    });
  }
  /** About how many milliseconds it takes to say all of this. */
  length = (texts: string[]) => texts.reduce((sum, text) => sum + text.length * LETTER + PAUSE, 0);

  /** What the page itself says next. The first `urgent` lines come before what its frames ask for. `later`: perhaps, so without hurry. */
  want(texts: string[], urgent: number, later = false) {
    this.own = texts;
    this.urgent = urgent;
    this.later = later;
    this.push();
  }

  private push() {
    if (!this.maker || this.coming) return;
    const own = this.state.voice === DEVICE ? [] : this.own.map((text) => ({ text, voice: this.state.voice }));
    const all = [...own.slice(0, this.urgent), ...this.asks.map(({ text, voice }) => ({ text, voice })), ...own.slice(this.urgent), ...(this.state.instead ? own.map(({ text }) => ({ text, voice: this.state.instead!.voice })) : [])];
    const open = [...new Map(all.map((l) => [keyOf(l.text, l.voice), l]))].flatMap(([key, l]) => (this.sounds.has(key) || this.bad.has(key) ? [] : [l]));
    const lines = open.filter((l) => l.voice === open[0].voice);
    this.spare = !!lines.length && lines[0].voice === this.state.instead?.voice;
    const later = this.spare || (this.later && !this.asks.length);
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
      if (audio instanceof Blob) this.keep(key, audio);
      if (bad) this.bad.add(key);
      this.answer();
      this.push();
      return this.set({});
    }
    // How the other voice gets on is no news about the one that reads.
    if (this.spare) return;
    if (typeof speed === "number" && speed !== this.state.speed) {
      this.set({ speed });
      // Without hurry it is made slower than it could be.
      if (isFull(this.state.voice) && !this.sent.later) {
        this.pace = speed;
        try {
          localStorage.setItem(PACE, JSON.stringify({ speed, at: Date.now() }));
        } catch {}
      }
    }
    if (broken && this.state.instead) this.back(true);
    else if (broken) this.fail();
    else if (loading !== undefined && loading !== this.state.loading) {
      const waiting = new Map(this.asks.map((a) => [a.win, a.origin]));
      waiting.forEach((origin, win) => loading !== null && win.postMessage({ type: "md2magic:said", progress: loading }, origin));
      this.set({ loading });
    }
  }
  /** Without a voice, everything is said by the device. */
  fail() {
    if (this.state.broken) return;
    // While a saved voice is on its way, or for lines that are made, there still is one.
    this.set({ broken: true, loading: null });
    this.answer();
  }

  /** A diagram or a deck on the page needs this line. */
  ask(a: Ask) {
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
      if (this.state.lang) {
        a.win.postMessage({ type: "md2magic:said", id: a.id, ...(a.voice === SILENT ? { audio: silence(silentFor(a.text)) } : { error: "Only in English" }) }, a.origin);
        return false;
      }
      const key = keyOf(a.text, a.voice);
      const audio = this.sounds.get(key)?.audio;
      if (!audio && this.state.broken && !this.coming) {
        a.win.postMessage({ type: "md2magic:said", id: a.id, failed: "No voice" }, a.origin);
        return false;
      }
      if (!audio && !this.bad.has(key)) return true;
      a.win.postMessage({ type: "md2magic:said", id: a.id, ...(audio ? { audio } : { error: "Could not be said" }) }, a.origin);
      return false;
    });
  }
}

export const voices = new Voices();
export const useVoices = () => useSyncExternalStore(voices.watch, () => voices.state);

/** One for all, since some browsers only let one play that was started by a click. */
let player: HTMLAudioElement | undefined;
export function unlock() {
  player ??= new Audio();
  const head = new Uint8Array([82, 73, 70, 70, 38, 0, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, 1, 0, 128, 62, 0, 0, 0, 125, 0, 0, 2, 0, 16, 0, 100, 97, 116, 97, 2, 0, 0, 0, 0, 0]);
  player.src = URL.createObjectURL(new Blob([head], { type: "audio/wav" }));
  void player.play().catch(() => {});
  // The same for the voices of the device.
  if (voices.state.lang && typeof speechSynthesis !== "undefined") speechSynthesis.speak(new SpeechSynthesisUtterance(""));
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
    if (!url) return void (stop = sayWithDevice(text, onDone, voices.state.lang));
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
