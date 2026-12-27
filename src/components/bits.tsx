import { Check, Copy, KeyRound, Link2 } from "lucide-react";
import { type ComponentProps, type MouseEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { type Address, go, urlOf } from "@/lib/address";
import type { Kind } from "@/lib/diff";

/** A real link, which can be opened in a new tab, but does not load the page again. */
export function To({ to, children, onClick, ...props }: { to: Address } & Omit<ComponentProps<"a">, "href">) {
  return <a href={urlOf(to)} {...props} onClick={(e: MouseEvent<HTMLAnchorElement>) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(to); }}>{children}</a>;
}

export function CopyButton({ text, children, ...props }: { text: string | (() => string | Promise<string>); children: ReactNode } & Omit<ComponentProps<typeof Button>, "children">) {
  const [done, setDone] = useState<"yes" | "no">();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === "string" ? text : await text());
      setDone("yes");
    } catch { setDone("no"); }
    setTimeout(() => setDone(undefined), 2000);
  };
  return <Button {...props} onClick={() => void copy()}>{done === "yes" ? <Check /> : <Copy />} <span aria-live="polite">{done === "yes" ? "Copied" : done === "no" ? "The browser did not allow it" : children}</span></Button>;
}

export const Chip = ({ children, className = "", title }: { children: ReactNode; className?: string; title?: string }) => <span title={title} className={`inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-xs whitespace-nowrap text-muted-foreground ${className}`}>{children}</span>;
export const KeyIcon = ({ pk }: { pk: boolean }) => (pk ? <KeyRound className="size-3.5 shrink-0 text-changed" aria-label="Primary key" /> : <Link2 className="size-3.5 shrink-0 text-db" aria-label="Points to another table" />);
export const Dot = ({ color }: { color?: string }) => <span aria-hidden className="size-2.5 shrink-0 rounded-[3px] bg-muted-foreground/50" style={color ? { background: color } : undefined} />;

const LOOK: Record<Kind, [string, string, string]> = { added: ["+", "text-added", "added"], changed: ["~", "text-changed", "changed"], removed: ["−", "text-removed", "removed"] };
export function Counts({ count }: { count: Record<Kind, number> }) {
  const all = (["added", "changed", "removed"] as const).filter((k) => count[k]);
  return <span className="inline-flex gap-2.5 font-mono text-xs tabular-nums">{all.map((k) => <span key={k} className={LOOK[k][1]} title={`${count[k]} ${count[k] === 1 ? "table" : "tables"} ${LOOK[k][2]}`}><span aria-hidden>{LOOK[k][0]}{count[k]}</span><span className="sr-only">{count[k]} {LOOK[k][2]}</span></span>)}</span>;
}
export const Sign = ({ kind }: { kind: Kind }) => <span className={`w-3 shrink-0 text-center font-mono ${LOOK[kind][1]}`}><span aria-hidden>{LOOK[kind][0]}</span><span className="sr-only">{LOOK[kind][2]}</span></span>;
export const Heading = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold tracking-tight">{children}</h2>{aside}</div>;
