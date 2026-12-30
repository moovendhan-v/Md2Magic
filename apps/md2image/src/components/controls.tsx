import { Highlighter } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** The small parts that the panels are made of. */
export const Panel = ({ title, about, children }: { title: string; about?: string; children: ReactNode }) => (
  <div className="h-[60dvh] overflow-y-auto p-4 lg:h-auto lg:min-h-0 lg:flex-1">
    <h2 className="font-display text-base font-extrabold tracking-tight">{title}</h2>
    {about && <p className="mt-1 text-sm text-muted-foreground">{about}</p>}
    <div className="mt-4">{children}</div>
  </div>
);
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section aria-label={title} className="mb-6"><h3 className="mb-2 text-sm font-semibold">{title}</h3>{children}</section>;
export function Group({ title, act, children }: { title: string; act?: ReactNode; children: ReactNode }) {
  return <section aria-label={title} className="border-b px-4 py-3.5 last:border-b-0"><div className="mb-2 flex h-6 items-center justify-between"><h3 className="text-sm font-semibold">{title}</h3>{act}</div>{children}</section>;
}
export const TILE = "cursor-grab rounded-lg border bg-card outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring";
export const chip = (on: boolean) => `h-7 rounded-md border px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-field bg-field text-white" : "hover:bg-muted"}`;
/** One of a few. */
export function Few<T extends string>({ label, value, of, onPick }: { label: string; value: T; of: readonly (readonly [T, string])[]; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg bg-muted p-0.5">
      {of.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)} className={`h-7 min-w-0 flex-1 truncate rounded-md px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${value === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
    </div>
  );
}
export function Slide({ name, value, min, max, step = 1, unit = "", onChange }: { name: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <div className="grid grid-cols-[5.25rem_minmax(0,1fr)_4.25rem] items-center gap-2 py-1 text-xs">
      <span className="truncate text-muted-foreground">{name}</span>
      <input type="range" aria-label={name} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full min-w-0 cursor-pointer accent-brand" />
      <span className="flex h-7 items-center rounded-md border px-1.5 focus-within:ring-2 focus-within:ring-ring"><input type="number" aria-label={`${name}, as a number`} min={min} max={max} step={step} value={Number(value.toFixed(step < 1 ? 1 : 0))} onChange={(e) => { if (e.target.value !== "") onChange(Math.min(max, Math.max(min, Number(e.target.value)))); }} className="w-full min-w-0 [appearance:textfield] bg-transparent text-right tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none" /><span className="pl-0.5 text-muted-foreground">{unit}</span></span>
    </div>
  );
}
/** Words that are written into the file while one types. Its own copy keeps spaces that the file leaves out. */
export function Words({ value, label, onChange, rows = 1, hot, now, onDone }: { value: string; label: string; onChange: (v: string) => void; rows?: number; /** Some of them can get the colour. */ hot?: boolean; /** It is asked for by a click in the image, so one can write at once. */ now?: boolean; onDone?: () => void }) {
  const [mine, setMine] = useState(value);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => setMine((m) => (m.trim() === value.trim() ? m : value)), [value]);
  useEffect(() => { if (now) { field.current!.focus({ preventScroll: true }); field.current!.select(); } }, [now]);
  const put = (v: string) => { setMine(v); onChange(v); };
  const color = () => {
    const el = field.current!;
    const inner = mine.slice(el.selectionStart, el.selectionEnd);
    const [lead, tail] = [inner.length - inner.trimStart().length, inner.length - inner.trimEnd().length];
    let [a, b] = [el.selectionStart + lead, el.selectionEnd - tail];
    // Nothing is chosen: the word at the cursor. All is chosen: the last word.
    if (b <= a) { a = el.selectionStart; b = a; while (a > 0 && /\S/.test(mine[a - 1])) a--; while (b < mine.length && /\S/.test(mine[b])) b++; }
    if (b - a >= mine.trim().length) a = Math.max(a, mine.trimEnd().lastIndexOf(" ") + 1);
    const part = mine.slice(a, b);
    if (!part) return;
    const has = /\*\*/.test(part) || (mine.slice(a - 2, a) === "**" && mine.slice(b, b + 2) === "**");
    put(has ? (/\*\*/.test(part) ? mine.slice(0, a) + part.replaceAll("**", "") + mine.slice(b) : mine.slice(0, a - 2) + part + mine.slice(b + 2)) : `${mine.slice(0, a)}**${part}**${mine.slice(b)}`);
  };
  return (
    <span className="relative block">
      <textarea ref={field} aria-label={label} rows={rows} value={mine} onChange={(e) => put(e.target.value)} onKeyDown={(e) => { if (onDone && (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey))) { e.preventDefault(); e.stopPropagation(); onDone(); } }} className={`field-sizing-content block max-h-48 w-full resize-none rounded-lg border bg-background px-2.5 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${hot ? "pr-9" : ""}`} />
      {hot && <Button variant="ghost" size="icon-xs" onPointerDown={(e) => e.preventDefault()} onClick={color} aria-label="Give the chosen words your colour" title="Choose a word, and give it your colour" className="absolute top-1.5 right-1.5 text-brand [&_svg]:size-4!"><Highlighter /></Button>}
    </span>
  );
}
