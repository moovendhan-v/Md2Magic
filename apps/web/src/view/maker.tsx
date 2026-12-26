import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Scripts, type Showing, VoiceFrame } from "@/components/embed";
import { TopicCard } from "@/components/topics";
import { type Lines, saidIn } from "@/components/tour";
import { canvasOf } from "@/lib/canvas";
import type { ProductId } from "@/lib/products";
import { showOf, stepsIn } from "@/lib/tour";
import { hashOf } from "@/lib/voice-file";
import { VOICES, voices } from "@/lib/voices";

/*
 * Makes the voice of a file without anyone listening, for /voice.mjs, which opens /view?make in a browser on GitHub's
 * computers. The lines are taken from the page itself, so they are the ones that a tour says.
 */
interface Job {
  text: string;
  file: string;
  voice: string;
  /** What was saved before, in Base64. Lines that are still the same are kept. */
  old?: string;
}
interface Made {
  /** In Base64. */
  voice: string;
  lines: number;
  /** How many had to be made now. */
  fresh: number;
}
declare global {
  interface Window {
    md2magicVoice?(job: Job): Promise<Made>;
    /** How far it is, for the log. */
    md2magicProgress?: string;
  }
}

const bytesOf = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const base64Of = async (bytes: Uint8Array<ArrayBuffer>) =>
  new Promise<string>((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done((reader.result as string).split(",")[1]);
    reader.onerror = () => failed(reader.error);
    reader.readAsDataURL(new Blob([bytes]));
  });
type Task = Job & { app: ProductId; done(made: Made): void; failed(why: Error): void };

export function Maker() {
  const [task, setTask] = useState<Task | null>(null);
  useEffect(() => {
    window.md2magicVoice = (job) => new Promise((done, failed) => {
      if (!VOICES.some((g) => g.voices.some(([id]) => id === job.voice))) return failed(new Error(`There is no voice ${job.voice}`));
      voices.choose(job.voice);
      void voices.open(async () => (job.old ? bytesOf(job.old) : null)).then(() =>
        setTask({ ...job, app: /\.arch$/i.test(job.file) ? "arch" : /^---\n[\s\S]*?^app:\s*["']?md2slides/m.test(job.text) ? "slides" : "docs", done, failed }));
    });
    return () => void delete window.md2magicVoice;
  }, []);
  return <><VoiceFrame ahead={null} />{task && <Making key={task.file} task={task} />}</>;
}

function Making({ task }: { task: Task }) {
  const main = useRef<HTMLElement>(null);
  const canvas = useMemo(() => canvasOf({ text: task.text, app: task.app, path: task.file }), [task]);
  const shows = useMemo<Showing[]>(() => canvas.topics.flatMap((t) => t.parts).flatMap((p) => (p.kind === "text" ? [] : [showOf(p)])), [canvas]);
  const [lines, setLines] = useState<Lines | null>(shows.length ? null : new Map());
  const take = useCallback((all: Lines) => setLines(all), []);
  useEffect(() => {
    if (!lines || !main.current) return;
    if (lines.size < new Set(shows.map((s) => `${s.app} ${s.md}`)).size) return task.failed(new Error("md2arch or md2slides did not answer"));
    const all = [...new Set(stepsIn(main.current, canvas, true).flatMap((s) => saidIn(s, lines)))];
    const fresh = all.length - voices.prepared(all).made;
    let over = false;
    const look = () => {
      if (over) return;
      const { made, of } = voices.prepared(all);
      window.md2magicProgress = `${made} of ${of}`;
      if (voices.state.broken) {
        over = true;
        return task.failed(new Error("The voice could not be loaded"));
      }
      if (made < of) return;
      over = true;
      hashOf(task.text).then((hash) => voices.file(all, hash)).then(async ({ bytes }) => task.done({ voice: await base64Of(bytes), lines: all.length, fresh })).catch(task.failed);
    };
    const stop = voices.watch(look);
    voices.want(all, all.length);
    look();
    return () => {
      over = true;
      stop();
    };
  }, [task, canvas, shows, lines]);
  return (
    <>
      {!lines && <Scripts shows={shows} brief onLines={take} />}
      <main ref={main}>{canvas.topics.map((t) => <TopicCard key={t.id} topic={t} present={() => {}} />)}</main>
    </>
  );
}
