import { lettersIn } from "./languages.ts";

/* The voices of the reader's device. md2arch and md2slides choose among them in the same way. */

/** Voices made with a neural network name themselves so; older ones sound like a machine. */
const NATURAL = [/natural|neural/i, /premium/i, /enhanced|siri/i, /google|online/i];
const ROBOT = /espeak|compact|eloquence|albert|zarvox|trinoids|bells|bubbles|cellos|jester|organ|whisper|wobble|superstar|bad news|good news|boing|bahh/i;

/** The voice that sounds most like a person, in this language. Null: there is none. */
export function bestVoice<V extends Pick<SpeechSynthesisVoice, "name" | "lang" | "default">>(voices: V[], language: string): V | null {
  // Some devices write it with "_", or have an older code of the language.
  const code = (l: string) => l.replaceAll("_", "-").toLowerCase().replace(/^iw\b/, "he").replace(/^in\b/, "id").replace(/^no\b/, "nb");
  const [wanted, base] = [code(language), code(language).split("-")[0]];
  const score = (v: V) => {
    const at = NATURAL.findIndex((r) => r.test(v.name));
    return (at < 0 ? 0 : 40 - at * 8) + (code(v.lang) === wanted ? 5 : 0) + (v.default ? 1 : 0) - (ROBOT.test(v.name) ? 30 : 0);
  };
  const own = voices.filter((v) => code(v.lang).split("-")[0] === base);
  return own.length ? own.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;
}

const canSpeak = () => typeof speechSynthesis !== "undefined";
/** A browser finds its voices a moment after it is asked for the first time. */
const FOUND = 1500;
let looked = false;
export function voicesHere(): Promise<SpeechSynthesisVoice[]> {
  const now = canSpeak() ? speechSynthesis.getVoices() : [];
  if (now.length || looked || !canSpeak()) return Promise.resolve(now);
  return new Promise((done) => {
    const over = () => {
      looked = true;
      clearTimeout(timer);
      speechSynthesis.removeEventListener?.("voiceschanged", over);
      done(speechSynthesis.getVoices());
    };
    const timer = setTimeout(over, FOUND);
    speechSynthesis.addEventListener?.("voiceschanged", over);
  });
}

/** How long a text is shown that nobody says. */
export const silentFor = (text: string) => 1500 + lettersIn(text) * 60;

/** Says it with a voice of this device. In a `lang` that it has no voice for, it is silent for about as long. Returns how to stop. */
export function sayWithDevice(text: string, done: () => void, lang?: string | null): () => void {
  let timer: ReturnType<typeof setTimeout>;
  let words: SpeechSynthesisUtterance | undefined;
  let over = false;
  const silent = () => void (timer = setTimeout(done, silentFor(text)));
  const speak = (voice?: SpeechSynthesisVoice) => {
    const said = (words = new SpeechSynthesisUtterance(text));
    if (voice) [said.voice, said.lang] = [voice, voice.lang.replaceAll("_", "-")];
    let begun = false;
    said.onstart = () => void (begun = true);
    said.onend = done;
    // A voice that does not start must not rush through the tour.
    said.onerror = () => (begun || !lang ? done() : silent());
    // Some browsers drop what is said right after stopping what came before.
    timer = setTimeout(() => speechSynthesis.speak(said), 80);
  };
  if (!canSpeak()) silent();
  else if (!lang) speak();
  else void voicesHere().then((all) => {
    if (over) return;
    const voice = bestVoice(all, lang);
    if (voice) speak(voice);
    else silent();
  });
  return () => {
    over = true;
    clearTimeout(timer);
    if (!words) return;
    words.onend = words.onerror = null;
    speechSynthesis.cancel();
  };
}

/** A sound in which nothing is heard, as a WAV. */
export function silence(ms: number): Blob {
  const [size, rate] = [Math.round(ms * 8), 8000];
  const bytes = new Uint8Array(44 + size).fill(128);
  const view = new DataView(bytes.buffer);
  const word = (at: number, s: string) => bytes.set(new TextEncoder().encode(s), at);
  word(0, "RIFF");
  view.setUint32(4, 36 + size, true);
  word(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  word(36, "data");
  view.setUint32(40, size, true);
  return new Blob([bytes], { type: "audio/wav" });
}
