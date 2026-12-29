import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** A list that scrolls, with the numbers of its pages below. The number follows the scrolling, and the next row looks in. */
export function Paged({ children, count, className = "" }: { children: ReactNode; /** How many things are in the list. */ count: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  /** Where each page begins. */
  const [pages, setPages] = useState<number[]>([0]);
  const [page, setPage] = useState(0);
  const look = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top - el.scrollTop;
    const rows = [...new Set([...el.querySelectorAll("li")].map((li) => Math.round(li.getBoundingClientRect().top - top)))].sort((a, b) => a - b);
    const starts = [0];
    rows.forEach((row, i) => {
      const end = rows[i + 1] ?? el.scrollHeight;
      // A page holds the rows that are seen as a whole.
      if (row > starts.at(-1)! && end - starts.at(-1)! > el.clientHeight + 8) starts.push(Math.max(0, row - 8));
    });
    setPages((was) => (was.join() === starts.join() ? was : starts));
    const down = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
    setPage(down ? starts.length - 1 : Math.max(0, starts.findLastIndex((s) => s <= el.scrollTop + 40)));
  }, []);
  useEffect(() => {
    const el = box.current!;
    look();
    const seen = new ResizeObserver(look);
    seen.observe(el);
    [...el.children].forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, [look, count]);
  const go = (to: number) => box.current!.scrollTo({ top: pages[to], behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  // Never more than seven numbers: the first, the last, and those around this one.
  const shown = pages.map((_, i) => i).filter((i) => pages.length <= 7 || i === 0 || i === pages.length - 1 || Math.abs(i - page) <= (page < 3 || page > pages.length - 4 ? 3 : 1));
  return (
    <>
      <div ref={box} onScroll={look} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${className}`}><div>{children}</div></div>
      {pages.length > 1 && (
        <nav aria-label="Pages" className="flex shrink-0 items-center justify-center gap-0.5 border-t px-2 py-1">
          <Button variant="ghost" size="icon-xs" onClick={() => go(page - 1)} disabled={!page} aria-label="The page before"><ChevronLeft /></Button>
          {shown.map((i, k) => (
            <span key={i} className="flex items-center">
              {k > 0 && i - shown[k - 1] > 1 && <span className="px-0.5 text-xs text-muted-foreground">…</span>}
              <button type="button" onClick={() => go(i)} aria-current={i === page ? "page" : undefined} aria-label={`Page ${i + 1}`} className={`h-6 min-w-6 rounded-md px-1.5 text-xs tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring ${i === page ? "bg-field font-semibold text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{i + 1}</button>
            </span>
          ))}
          <Button variant="ghost" size="icon-xs" onClick={() => go(page + 1)} disabled={page >= pages.length - 1} aria-label="The next page"><ChevronRight /></Button>
        </nav>
      )}
    </>
  );
}
