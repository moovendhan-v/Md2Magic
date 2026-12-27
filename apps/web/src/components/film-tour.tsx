import { Circle, Download, Square, Video, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { canRecord, download, fileName, NoSound, NotThisTab, recordTab, type Recording } from "@/lib/record";

/** The browser's note that the tab is shared moves the page. After this time it is still. */
const SETTLE = 1000;
const TITLE = 2600;
const END = 2800;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** "ask": what will happen is explained. "title" and "end" are the cards around the tour. */
export type Phase = "ask" | "title" | "tour" | "end" | "saving" | "done";

interface Props {
  title: string;
  /** The voice that is heard, or null for the one of the device, which can't be recorded. */
  voice: string | null;
  /** Another voice would rather be used, which has to be waited for. */
  other: { name: string; about: string; use(): void } | null;
  made: number;
  of: number;
  /** Milliseconds of the whole tour, without its pictures. */
  length: number;
  /** The tour has come to its end. */
  over: boolean;
  phase: Phase;
  setPhase(phase: Phase): void;
  /** Goes back to the beginning of the tour. */
  rewind(): void;
  onClose(): void;
}

/** Records the tour while it plays, from a card with the title to one at the end, and downloads it. */
export function FilmTour({ title, voice, other, made, of, length, over, phase, setPhase, rewind, onClose }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const recording = useRef<Recording>(null);
  const [signed, setSigned] = useState(true);
  const [wrong, setWrong] = useState("");
  const [file, setFile] = useState<{ blob: Blob; name: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const ready = !!voice && of > 0 && made === of;
  const live = phase === "title" || phase === "tour" || phase === "end";

  const finish = useEffectEvent(async () => {
    const ended = recording.current;
    if (!ended) return;
    recording.current = null;
    setPhase("saving");
    const blob = await ended.end();
    if (!blob) {
      setWrong("Nothing was recorded. Please try again.");
      return setPhase("ask");
    }
    const made = { blob, name: `${fileName(title)}.${blob.type.includes("mp4") ? "mp4" : "webm"}` };
    setFile(made);
    download(made.blob, made.name);
    setPhase("done");
  });
  const cancel = useEffectEvent(() => {
    const ended = recording.current;
    recording.current = null;
    void ended?.end();
    onClose();
  });

  const start = async () => {
    setWrong("");
    try {
      recording.current = await recordTab(stage.current!, () => void finish());
    } catch (err) {
      return setWrong(err instanceof NotThisTab ? "That was another tab or window. Choose this tab, so that the tour is in the video."
        : err instanceof NoSound ? "The sound was not shared. Leave “Also share tab audio” on, or the video is silent."
        : err instanceof DOMException && err.name === "NotAllowedError" ? "Nothing was recorded, because this tab was not shared."
        : "This browser could not record the tab.");
    }
    rewind();
    setSeconds(0);
    setPhase("title");
  };

  useEffect(() => {
    if (phase !== "title") return;
    let gone = false;
    void (async () => {
      await wait(SETTLE);
      if (gone) return;
      recording.current?.begin();
      await wait(TITLE);
      if (!gone && recording.current) setPhase("tour");
    })();
    return () => void (gone = true);
  }, [phase, setPhase]);
  const ending = phase === "tour" && over;
  useEffect(() => {
    if (ending) signed ? setPhase("end") : void finish();
  }, [ending, signed, setPhase]);
  useEffect(() => {
    if (phase !== "end") return;
    const timer = setTimeout(() => void finish(), END);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [live]);
  // Without the menus and buttons around the text.
  useEffect(() => {
    if (!live) return;
    document.documentElement.dataset.filming = "";
    // No key skips a part. The buttons below still work with them.
    const key = (e: KeyboardEvent) => e.stopImmediatePropagation();
    addEventListener("keydown", key, true);
    return () => {
      delete document.documentElement.dataset.filming;
      removeEventListener("keydown", key, true);
    };
  }, [live]);
  // The page may be left while it records.
  useEffect(() => () => void recording.current?.end(), []);

  return (
    <>
      {/* What is in the video: all above the bar. It also keeps clicks away from the tour. */}
      <div ref={stage} className={`fixed inset-x-0 top-0 bottom-(--tour) isolate z-[59] ${live ? "cursor-none" : "pointer-events-none"}`}>
        <Card show={phase === "title"}>
          <h2 className="font-display text-[clamp(2.25rem,6vw,5.5rem)] leading-[1.03] font-extrabold tracking-[-0.02em] text-balance">{title}</h2>
        </Card>
        <Card show={phase === "end"}>
          <p className="text-[clamp(1rem,1.6vw,1.5rem)] text-zinc-400">Made with</p>
          <p className="mt-4 flex items-center gap-[0.35em] font-display text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold tracking-[-0.02em]"><img src="/logo.svg" alt="" className="size-[1.1em]" /> Md2Magic</p>
          <p className="mt-6 text-[clamp(1.1rem,2vw,1.9rem)] font-medium">md2magic.cybertechmind.com</p>
        </Card>
      </div>
      {live || phase === "saving" ? (
        <div role="group" aria-label="Recording" className="fixed inset-x-0 bottom-0 z-[75] flex h-(--tour) items-center gap-3 border-t bg-card px-3 sm:px-5">
          <Circle className="size-3 shrink-0 animate-pulse fill-red-500 text-red-500 motion-reduce:animate-none" aria-hidden />
          <p className="min-w-0 flex-1 text-sm"><span role="status" className="font-medium">{phase === "saving" ? "Saving the video" : "Recording"}</span> <span className="tabular-nums">{clock(seconds)}</span> <span className="text-muted-foreground max-sm:hidden">Keep this tab in front, and its window as large as it is.</span></p>
          <Button variant="outline" disabled={!live} onClick={() => void finish()}><Square className="fill-current" /> Stop and save</Button>
          <Button variant="ghost" disabled={!live} onClick={() => cancel()}><X /> Cancel</Button>
        </div>
      ) : (
        <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
            <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
              <Dialog.Title className="font-display text-xl font-bold tracking-tight text-balance">{phase === "done" ? "Your video is ready" : "Download the tour as a video"}</Dialog.Title>
              {phase === "done" && file ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground"><span className="font-medium break-all text-foreground">{file.name}</span>, {clock(seconds)}, {(file.blob.size / 1e6).toFixed(1)} MB. It is in your downloads.</p>
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <Button variant="outline" onClick={() => download(file.blob, file.name)}><Download /> Download again</Button>
                    <Button onClick={onClose}>Done</Button>
                  </div>
                </>
              ) : !canRecord() ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">This browser can't record its own tab. Open this page in Chrome or Edge on a computer to get the video.</p>
                  <div className="mt-5 flex justify-end"><Button onClick={onClose}>OK</Button></div>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">The tour plays once from beginning to end, and is recorded with its voice. Nothing is uploaded.</p>
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-muted/50 p-3 text-sm">
                    <dt className="text-muted-foreground">Takes</dt><dd>{of ? `about ${Math.max(1, Math.round(length / 60_000))} min, as long as the video` : "as long as the tour"}</dd>
                    <dt className="text-muted-foreground">Voice</dt><dd role="status" className="tabular-nums">{!voice ? "The one of this device can't be recorded" : ready ? `${voice}, ready` : of ? `${voice}, ${made} of ${of} lines are ready` : `${voice}, getting ready`}</dd>
                    {other && <dd className="col-start-2 text-muted-foreground">{other.about} <button type="button" className="rounded font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" onClick={other.use}>Use {other.name}</button></dd>}
                  </dl>
                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
                    <li>Press <b>Start recording</b>. Your browser asks to share this tab.</li>
                    <li>Allow it, and leave the tab's sound on.</li>
                    <li>Keep this tab in front until the video is saved.</li>
                  </ol>
                  <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="size-4 shrink-0 accent-blue-500" checked={signed} onChange={(e) => setSigned(e.target.checked)} />
                    End with “Made with Md2Magic”
                  </label>
                  {wrong && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">{wrong}</p>}
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button disabled={!ready} onClick={() => void start()}><Video /> Start recording</Button>
                  </div>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}

function Card({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div aria-hidden={!show} className={`absolute inset-0 grid content-center bg-zinc-950 px-[8%] text-white transition-opacity duration-500 ${show ? "" : "pointer-events-none opacity-0"}`}>
      <div>{children}</div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 grid h-3 grid-cols-3"><i className="bg-docs-field" /><i className="bg-slides-field" /><i className="bg-arch-field" /></div>
    </div>
  );
}
