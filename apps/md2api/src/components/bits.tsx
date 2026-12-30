import { Check, Copy } from "lucide-react";
import { type ComponentProps, type MouseEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { type Address, go, urlOf } from "@/lib/address";
import type { Kind } from "@/lib/diff";

/** A real link, which can be opened in a new tab, but does not load the page again. */
export function To({ to, children, onClick, ...props }: { to: Address } & Omit<ComponentProps<"a">, "href">) {
  return <a href={urlOf(to)} {...props} onClick={(e: MouseEvent<HTMLAnchorElement>) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }}>{children}</a>;
}
export function CopyButton({ text, children, label, ...props }: { text: string | (() => string); children?: ReactNode; label?: string } & Omit<ComponentProps<typeof Button>, "children">) {
  const [done, setDone] = useState<"yes" | "no">();
  const copy = async () => {
    try { await navigator.clipboard.writeText(typeof text === "string" ? text : text()); setDone("yes"); } catch { setDone("no"); }
    setTimeout(() => setDone(undefined), 2000);
  };
  const said = done === "yes" ? "Copied" : done === "no" ? "The browser did not allow it" : undefined;
  return <Button {...props} aria-label={children ? undefined : (said ?? label)} title={children ? undefined : (said ?? label)} onClick={() => void copy()}>{done === "yes" ? <Check /> : <Copy />}{children && <span aria-live="polite">{said ?? children}</span>}</Button>;
}
export const Chip = ({ children, className = "", title }: { children: ReactNode; className?: string; title?: string }) => <span title={title} className={`inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-xs whitespace-nowrap text-muted-foreground ${className}`}>{children}</span>;

const SHORT: Record<string, string> = { DELETE: "DEL", OPTIONS: "OPT" };
const COLORS: Record<string, string> = { GET: "text-get", POST: "text-post", PUT: "text-put", PATCH: "text-put", DELETE: "text-delete" };
/** The method. Its colour only helps to find it again, and the word says it. */
export const Method = ({ method, className = "", short }: { method: string; className?: string; short?: boolean }) => <span className={`shrink-0 font-mono font-semibold ${COLORS[method] ?? "text-muted-foreground"} ${className}`}>{short ? (SHORT[method] ?? method) : method}</span>;
/** A path, where the values in it can be seen. */
export const Path = ({ path }: { path: string }) => <>{path.split(/(\{[^}]+\})/).map((p, i) => (i % 2 ? <span key={i} className="text-api">{p}</span> : <span key={i}>{p.split("/").map((x, n) => <span key={n}>{n > 0 && <>/<wbr /></>}{x}</span>)}</span>))}</>;

const LOOK: Record<Kind, [string, string, string]> = { added: ["+", "text-added", "added"], changed: ["~", "text-changed", "changed"], removed: ["−", "text-removed", "removed"] };
export function Counts({ count }: { count: Record<Kind, number> }) {
  const all = (["added", "changed", "removed"] as const).filter((k) => count[k]);
  return <span className="relative inline-flex gap-2.5 font-mono text-xs tabular-nums">{all.map((k) => <span key={k} className={LOOK[k][1]} title={`${count[k]} ${count[k] === 1 ? "endpoint" : "endpoints"} ${LOOK[k][2]}`}><span aria-hidden>{LOOK[k][0]}{count[k]}</span><span className="sr-only">{count[k]} {LOOK[k][2]}</span></span>)}</span>;
}
export const Sign = ({ kind }: { kind: Kind }) => <span className={`relative w-3 shrink-0 text-center font-mono ${LOOK[kind][1]}`}><span aria-hidden>{LOOK[kind][0]}</span><span className="sr-only">{LOOK[kind][2]}</span></span>;
export const Heading = ({ children, aside, id }: { children: ReactNode; aside?: ReactNode; id?: string }) => <div id={id} className="mt-10 mb-3 flex scroll-mt-6 flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold tracking-tight">{children}</h2>{aside}</div>;
export const field = "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";
