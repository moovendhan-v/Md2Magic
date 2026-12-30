import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { To } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { type Address, go } from "@/lib/address";
import { pickVoice, readingTime, spoken, type Step } from "@/lib/tour";

const QUIET = "md2db:quiet";
const GAP = 600;
const speech = () => ("speechSynthesis" in window ? window.speechSynthesis : undefined);

/** Says a text with a voice of the device, or waits as long as it takes to read. Gives what stops it. */
function say(text: string, quiet: boolean, done: () => void): () => void {
  let timer = 0;
  let over = false;
  const synth = speech();
  const end = () => { if (over) return; over = true; clearTimeout(timer); timer = window.setTimeout(done, GAP); };
  const voice = quiet ? undefined : pickVoice(synth?.getVoices() ?? [], text, navigator.language);
  if (!synth || !voice) timer = window.setTimeout(end, readingTime(text));
  else {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.onend = end;
    u.onerror = () => { if (over) return; clearTimeout(timer); timer = window.setTimeout(end, readingTime(text)); };
    synth.cancel();
    synth.speak(u);
    // Some browsers never say that they are done.
    timer = window.setTimeout(end, readingTime(text) * 2 + 5000);
  }
  return () => { over = true; clearTimeout(timer); if (voice) synth?.cancel(); };
}

/** Goes through the tables in the diagram. Which one it is at is in the address, so choosing a table goes there. */
export function Tour({ steps, address }: { steps: Step[]; address: Address }) {
  // A page that nobody has clicked in yet may not speak.
  const [plays, setPlays] = useState(() => navigator.userActivation?.hasBeenActive ?? false);
  const [quiet, setQuiet] = useState(() => { try { return !!localStorage.getItem(QUIET); } catch { return false; } });
  const [voices, setVoices] = useState(() => speech()?.getVoices().length ?? 0);
  const found = steps.findIndex((s) => s.table === address.table);
  const at = found < 0 ? 0 : found;
  const step = steps[at];
  const last = at === steps.length - 1;
  const text = spoken(step);
  const [over, setOver] = useState(false);

  const to = (i: number) => { setOver(false); go({ ...address, table: steps[i].table }, true); };
  const next = useEffectEvent(() => { if (last) { setPlays(false); setOver(true); } else to(at + 1); });
  const close = () => go({ ...address, tour: undefined }, true);
  const toggle = () => { if (over) { to(0); setPlays(true); } else setPlays(!plays); };

  useEffect(() => {
    // The list of voices comes later in some browsers.
    const synth = speech();
    if (!synth) return;
    const came = () => setVoices(synth.getVoices().length);
    came();
    // Not in older versions of Safari.
    synth.addEventListener?.("voiceschanged", came);
    return () => synth.removeEventListener?.("voiceschanged", came);
  }, []);
  const heard = voices > 0 && !!pickVoice(speech()?.getVoices() ?? [], text, navigator.language);
  useEffect(() => (plays ? say(text, quiet, next) : undefined), [plays, quiet, heard, at, text]);

  const key = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [role=menu]")) return;
    if (e.key === "ArrowRight" && !last) to(at + 1);
    else if (e.key === "ArrowLeft" && at) to(at - 1);
    else if (e.key === "Escape") close();
    else if (e.key === " " && !(e.target as Element).closest?.("button, a, [role=button]")) toggle();
    else return;
    e.preventDefault();
  });
  useEffect(() => { const k = (e: KeyboardEvent) => key(e); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);

  return (
    <section aria-label="Tour" className="absolute inset-x-3 bottom-3 mx-auto max-w-2xl overflow-hidden rounded-xl border bg-background shadow-lg">
      <div aria-hidden className="h-1 bg-muted"><div className="h-full bg-db transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${((at + 1) / steps.length) * 100}%` }} /></div>
      <div className="max-h-[32dvh] min-h-24 overflow-y-auto px-4 pt-3" aria-live={plays && heard && !quiet ? "off" : "polite"}>
        <h2 className="font-semibold [overflow-wrap:anywhere]">{step.table ? <To to={{ ...address, view: "wiki" }} className="underline-offset-4 hover:underline" title="Open the table">{step.title}</To> : step.title}</h2>
        <p className="mt-1 text-pretty">{step.text}</p>
      </div>
      <div className="flex items-center gap-1 p-2">
        <Button size="icon" variant="ghost" aria-label="Back" disabled={!at} onClick={() => to(at - 1)}><ChevronLeft /></Button>
        <Button onClick={toggle} className="min-w-24">{over ? <><RotateCcw /> Again</> : plays ? <><Pause /> Pause</> : <><Play /> Play</>}</Button>
        <Button size="icon" variant="ghost" aria-label="Next" disabled={last} onClick={() => to(at + 1)}><ChevronRight /></Button>
        <span className="ml-1 text-sm text-muted-foreground tabular-nums">{at + 1} of {steps.length}</span>
        {heard && <Button size="icon" variant="ghost" className="ml-auto" aria-label="Voice" aria-pressed={!quiet} title={quiet ? "Turn the voice on" : "Turn the voice off"} onClick={() => { setQuiet(!quiet); try { if (quiet) localStorage.removeItem(QUIET); else localStorage.setItem(QUIET, "1"); } catch { /* It is asked again next time. */ } }}>{quiet ? <VolumeX /> : <Volume2 />}</Button>}
        <Button size="icon" variant="ghost" className={heard ? "" : "ml-auto"} aria-label="End the tour" title="End the tour" onClick={close}><X /></Button>
      </div>
    </section>
  );
}
