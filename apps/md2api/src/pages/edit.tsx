import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Problem } from "@/lib/api";
import { type Kind, read } from "@/lib/source";
import { keepDraft } from "@/lib/use-api";

/** The text of the file. What is changed is kept in this browser, and is shown on the other pages. */
export function Edit({ name, kind, text, onChange }: { name: string; kind: Kind; text: string; onChange: () => void }) {
  const [now, setNow] = useState(text);
  const [problems, setProblems] = useState<Problem[]>();
  const [kept, setKept] = useState(true);
  const area = useRef<HTMLTextAreaElement>(null);
  const lines = useRef<HTMLPreElement>(null);
  useEffect(() => {
    let old = false;
    const t = setTimeout(() => void read(now, kind).then((r) => {
      if (old) return;
      setProblems(r.problems.length ? r.problems : undefined);
      if (now !== text) { setKept(keepDraft({ name, kind, text: now })); onChange(); }
    }), 350);
    return () => { old = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  const to = (line: number) => {
    const el = area.current!;
    const start = now.split("\n").slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
    el.focus();
    el.setSelectionRange(start, now.indexOf("\n", start) < 0 ? now.length : now.indexOf("\n", start));
    el.scrollTop = (line - 6) * 21;
  };
  const wrong = new Set(problems?.map((p) => p.line));
  const count = now.split("\n").length;
  return (
    <div className="flex min-h-0 flex-1 shrink! flex-col">
      <div className="relative flex min-h-0 flex-1 overflow-hidden font-mono text-[13px] leading-[21px]">
        <pre ref={lines} aria-hidden className="w-12 shrink-0 overflow-hidden border-r py-3 pr-2.5 text-right text-muted-foreground/70 select-none">{Array.from({ length: count }, (_, i) => <div key={i} className={wrong.has(i + 1) ? "font-bold text-removed" : undefined}>{i + 1}</div>)}<div className="h-40" /></pre>
        <textarea ref={area} value={now} spellCheck={false} aria-label={`The text of ${name}`} aria-invalid={!!problems} onChange={(e) => setNow(e.target.value)} onScroll={(e) => { lines.current!.scrollTop = e.currentTarget.scrollTop; }} onKeyDown={(e) => {
          if (e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
          e.preventDefault();
          document.execCommand("insertText", false, "  ");
        }} wrap="off" className="min-w-0 flex-1 resize-none overflow-auto bg-transparent px-3.5 py-3 whitespace-pre outline-none" />
      </div>
      {problems && <div role="alert" className="max-h-40 shrink-0 overflow-y-auto border-t bg-removed/5 p-3 text-sm">{problems.slice(0, 8).map((p, i) => <button key={i} type="button" onClick={() => to(p.line)} className="flex w-full gap-2 rounded px-1.5 py-1 text-left hover:bg-muted"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-removed" /><span><span className="font-medium">Line {p.line}.</span> {p.message}</span></button>)}</div>}
      {!kept && <p role="alert" className="border-t p-3 text-sm text-destructive">Your browser has no room to keep it. Copy the text before you leave.</p>}
    </div>
  );
}
