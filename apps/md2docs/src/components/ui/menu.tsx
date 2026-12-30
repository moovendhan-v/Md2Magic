import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* A button with a menu below it (or above, with `up`). Arrow keys, Escape and a click elsewhere work as expected. */
export function Menu({ label, title, button, className = "", panel = "", up = false, side = "right", onOpen, children }: {
  label: string; title?: string; button: (open: boolean) => ReactNode; className?: string; panel?: string; up?: boolean;
  side?: "left" | "right" | "center"; onOpen?: () => void; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])];
  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const close = () => {
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Tab") return setOpen(false);
    if (e.key === "Escape") { e.stopPropagation(); return close(); }
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all.at(to % all.length)?.focus();
  };
  return (
    <div ref={root} className="relative flex shrink-0" onKeyDown={onKeyDown}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label} title={title} className={className}
        onClick={() => { if (!open) onOpen?.(); setOpen(!open); }}>
        {button(open)}
      </button>
      {open && (
        <div role="menu" aria-label={label} onClick={(e) => (e.target as HTMLElement).closest('[role="menuitem"]') && setOpen(false)}
          className={cn("absolute z-50 min-w-[200px] rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-2xl",
            up ? "bottom-full mb-2" : "top-full mt-1.5",
            side === "left" ? "left-0" : side === "center" ? "left-1/2 -translate-x-1/2" : "right-0", panel)}>
          {children}
        </div>
      )}
    </div>
  );
}

const ROW = "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm outline-none hover:bg-muted focus:bg-muted";

export function MenuItem({ icon, note, end, danger, checked, className, children, ...props }: {
  icon?: ReactNode; note?: string; end?: ReactNode; danger?: boolean; checked?: boolean; children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" role={checked === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={checked} tabIndex={-1}
      className={cn(ROW, danger && "text-destructive", className)} {...props}>
      {icon && <span className={cn("shrink-0", !danger && "text-muted-foreground")}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cn("block", note && "font-medium")}>{children}</span>
        {note && <span className="block text-[13px] leading-snug text-muted-foreground">{note}</span>}
      </span>
      {end}
    </button>
  );
}
export const MenuLine = () => <div className="mx-1 my-1.5 h-px bg-border" />;
