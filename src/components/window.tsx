import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** A window over the page. The browser keeps the keyboard inside, and closes it with Escape. */
export function Window({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => el.current?.showModal(), []);
  return (
    <dialog ref={el} aria-label={title} onClose={onClose} onClick={(e) => e.target === el.current && el.current.close()} className={`m-auto max-h-[88dvh] w-[min(94vw,var(--w))] overflow-hidden rounded-2xl border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/60 ${wide ? "[--w:76rem]" : "[--w:44rem]"}`}>
      <div className="flex max-h-[88dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>
          <Button variant="ghost" size="icon" onClick={() => el.current?.close()} aria-label="Close"><X /></Button>
        </div>
        <div className="min-h-0 overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}
