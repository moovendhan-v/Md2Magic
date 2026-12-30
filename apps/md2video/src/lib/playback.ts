import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { arrange, canPlay, type Sounds } from "./sound.ts";
import { sceneAt, type Timed } from "./time.ts";

/** The same moment in a film whose times moved, because a line of the voice was made or the text was changed. */
function moved(was: Timed, is: Timed, t: number) {
  if (!was.scenes.length || !is.scenes.length || t <= 0) return 0;
  const i = Math.min(sceneAt(was, t), is.scenes.length - 1);
  const [a, b] = [was.scenes[i], is.scenes[i]];
  if (was.film === is.film) {
    const k = a.beats.findLastIndex((x) => x.from <= t);
    if (k >= 0) return b.beats[k].from + t - a.beats[k].from;
  }
  return Math.min(b.from + Math.max(0, t - a.from), Math.max(b.from, b.to - 0.05));
}

export interface Playback {
  timed: Timed;
  /** Someone wants it to play. It may still wait for the voice. */
  plays: boolean;
  waits: boolean;
  /** The moment, now and then: for the clock. `watch` hears of every picture. */
  shown: number;
  toggle(): void;
  pause(): void;
  /** `look`: show the scene as it is once all of it is there. */
  seek(t: number, look?: boolean): void;
  go(by: number): void;
  /** Calls `then` for each picture with the moment, and the moment of the picture that is shown. */
  watch(then: (at: number, picture: number) => void): () => void;
  /** The line of the file that is played now. */
  line(): number;
}

/** Plays while the voice is still being made: it begins once enough is ready, and waits where a line is missing. */
export function usePlayback({ timed, sounds, music, missing, speed, onPlay }: { timed: Timed; sounds: Sounds; music: AudioBuffer | null; missing: Set<string>; speed?: number; onPlay: () => void }): Playback {
  const [plays, setPlays] = useState(false);
  const [waits, setWaits] = useState(false);
  const [shown, setShown] = useState(0);
  const at = useRef(0);
  const look = useRef(false);
  const audio = useRef<AudioContext>(undefined);
  const sound = useRef<ReturnType<typeof arrange>>(undefined);
  const now = useRef({ timed, sounds, music, missing, speed });
  const hears = useRef(new Set<(at: number, picture: number) => void>());

  const tell = useCallback(() => {
    const { timed } = now.current;
    const s = timed.scenes[sceneAt(timed, at.current)];
    // Before it began, the first scene is shown as it is once all of it is there.
    const picture = at.current === 0 && !sound.current ? Math.min(3, (timed.scenes[0]?.to ?? 1) * 0.9) : look.current && s ? Math.max(s.from, s.to - 0.9) : at.current;
    hears.current.forEach((h) => h(at.current, Math.min(picture, Math.max(0, timed.length - 0.001))));
  }, []);
  const silence = () => {
    sound.current?.stop();
    sound.current = undefined;
  };

  useLayoutEffect(() => {
    const was = now.current.timed;
    now.current = { timed, sounds, music, missing, speed };
    if (was !== timed) {
      const to = moved(was, timed, at.current);
      // What sounds goes on, unless its own place moved.
      if (Math.abs(to - at.current) > 0.005) silence();
      at.current = to;
      setShown(to);
    }
    sound.current?.put(timed, sounds, music);
    tell();
  }, [timed, sounds, music, missing, speed, tell]);

  useEffect(() => {
    if (!plays) return;
    const ctx = (audio.current ??= new AudioContext());
    let frame = 0;
    let told = -1;
    let waiting = false;
    const wait = (is: boolean) => { if (is !== waiting) setWaits((waiting = is)); };
    void ctx.resume();
    const step = () => {
      frame = requestAnimationFrame(step);
      const { timed, sounds, music, missing, speed } = now.current;
      if (!sound.current) {
        // A browser may need a moment until it lets the sound begin.
        if (ctx.state !== "running") return;
        if (!canPlay(timed, missing, at.current, speed)) return wait(true);
        wait(false);
        look.current = false;
        sound.current = arrange(ctx, ctx.destination, timed, sounds, music, at.current);
      }
      // The sound leads, and the picture follows it.
      const before = at.current;
      at.current = Math.min(timed.length, sound.current.at());
      const open = missing.size ? timed.scenes.flatMap((s) => s.beats).find((b) => missing.has(b.text) && b.from >= before - 0.01 && b.from <= at.current) : undefined;
      if (open) {
        at.current = open.from;
        silence();
      }
      tell();
      if (Math.abs(at.current - told) > 0.1 || at.current === timed.length) setShown((told = at.current));
      if (at.current >= timed.length) setPlays(false);
    };
    step();
    return () => {
      cancelAnimationFrame(frame);
      silence();
      setWaits(false);
    };
  }, [plays, tell]);
  useEffect(() => () => {
    void audio.current?.close();
    audio.current = undefined;
  }, []);

  return useMemo(() => {
    const seek = (t: number, then = false) => {
      at.current = Math.min(now.current.timed.length, Math.max(0, t));
      look.current = then;
      silence();
      setShown(at.current);
      tell();
    };
    return {
      timed, plays, waits, shown, seek,
      pause: () => setPlays(false),
      toggle: () => {
        if (plays) return setPlays(false);
        // Made during the click, or a browser would not let it sound.
        audio.current ??= new AudioContext();
        if (at.current >= now.current.timed.length - 0.05) at.current = 0;
        look.current = false;
        setPlays(true);
        onPlay();
      },
      go: (by) => {
        const { timed } = now.current;
        const i = sceneAt(timed, at.current);
        // Back goes to the beginning of a scene first.
        seek(timed.scenes[Math.min(timed.scenes.length - 1, Math.max(0, by < 0 && at.current - timed.scenes[i].from > 1.5 ? i : i + by))]?.from ?? 0);
      },
      watch: (h) => {
        hears.current.add(h);
        tell();
        return () => void hears.current.delete(h);
      },
      line: () => {
        const s = now.current.timed.scenes[sceneAt(now.current.timed, at.current)];
        return s?.beats.find((b) => b.to > at.current)?.line ?? s?.line ?? 0;
      },
    };
  }, [timed, plays, waits, shown, onPlay, tell]);
}
