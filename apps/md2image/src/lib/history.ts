import { useCallback, useRef, useState } from "react";

const MOST = 200;
/** Behind the first letter that is different, and behind what is new there. */
function endOf(was: string, is: string) {
  let a = 0;
  while (a < is.length && is[a] === was[a]) a++;
  let b = 0;
  while (b < is.length - a && b < was.length - a && is[is.length - 1 - b] === was[was.length - 1 - b]) b++;
  return is.length - b;
}
/** The text with what it was before. Letters that are typed quickly are one step. */
export function useHistory(first: () => string) {
  const [{ past, md, next }, set] = useState(() => ({ past: [] as string[], md: first(), next: [] as string[] }));
  const typed = useRef(0);
  const change = useCallback((to: string, typing = false) => {
    const now = Date.now();
    const same = typing && now - typed.current < 700;
    typed.current = typing ? now : 0;
    set((s) => (to === s.md ? s : { past: same && s.past.length ? s.past : [...s.past, s.md].slice(-MOST), md: to, next: [] }));
  }, []);
  const undo = useCallback(() => {
    typed.current = 0;
    set((s) => (s.past.length ? { past: s.past.slice(0, -1), md: s.past.at(-1)!, next: [s.md, ...s.next] } : s));
    return endOf(md, past.at(-1) ?? md);
  }, [md, past]);
  const redo = useCallback(() => {
    typed.current = 0;
    set((s) => (s.next.length ? { past: [...s.past, s.md], md: s.next[0], next: s.next.slice(1) } : s));
    return endOf(md, next[0] ?? md);
  }, [md, next]);
  return { md, change, undo: past.length ? undo : undefined, redo: next.length ? redo : undefined };
}
