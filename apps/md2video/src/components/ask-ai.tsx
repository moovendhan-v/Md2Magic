import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { filmIn, promptFor } from "@/lib/prompt";

export function AskAi({ onFilm, onClose }: { onFilm: (md: string) => void; onClose: () => void }) {
  const [topic, setTopic] = useState("");
  const [answer, setAnswer] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const field = "w-full resize-y rounded-xl border bg-muted/40 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const copy = () =>
    navigator.clipboard.writeText(promptFor(topic)).then(() => setCopied("yes"), () => setCopied("no"));
  return (
    <Window title="Let your AI write it" onClose={onClose}>
      <ol className="grid gap-6">
        <li>
          <label htmlFor="topic" className="mb-2 block font-semibold">1. What is your film about?</label>
          <textarea id="topic" autoFocus rows={4} value={topic} onChange={(e) => { setTopic(e.target.value); setCopied(""); }} placeholder="How an order goes through our shop: from the button to the parcel. One minute, for new colleagues." className={field} />
        </li>
        <li>
          <p className="mb-2 font-semibold">2. Give this to ChatGPT, Claude or any other AI</p>
          <Button onClick={() => void copy()} className="bg-video text-white hover:bg-video/85">{copied === "yes" ? <Check /> : <Copy />} {copied === "yes" ? "Copied" : "Copy the request"}</Button>
          <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">{copied === "no" ? "Your browser did not allow to copy it." : "It has your topic and all the rules of the file. You use your own AI, and nothing is sent from here."}</p>
        </li>
        <li>
          <label htmlFor="answer" className="mb-2 block font-semibold">3. Paste the answer here</label>
          <textarea id="answer" rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} spellCheck={false} className={`${field} font-mono`} />
          <Button disabled={!answer.trim()} onClick={() => onFilm(filmIn(answer))} className="mt-2">Show the film</Button>
        </li>
      </ol>
    </Window>
  );
}
