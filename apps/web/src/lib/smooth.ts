import { useRouterState } from "@tanstack/react-router";
import Lenis from "lenis";
import { type RefObject, useEffect, useSyncExternalStore } from "react";

const KEY = "md2magic-smooth";
const listeners = new Set<() => void>();
const wide = "(min-width: 1024px)";
const calm = "(prefers-reduced-motion: reduce)";

function wanted() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
let on = wanted();
/** On unless the person turned it off, here or for their whole computer. */
export const isSmooth = () => on && !matchMedia(calm).matches;

export function setSmooth(to: boolean) {
  on = to;
  try {
    localStorage.setItem(KEY, to ? "on" : "off");
  } catch { /* It holds until the page is left. */ }
  for (const l of listeners) l();
}

function subscribe(changed: () => void) {
  const elsewhere = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    on = wanted();
    changed();
  };
  const asks = [matchMedia(calm), matchMedia(wide)];
  listeners.add(changed);
  addEventListener("storage", elsewhere);
  for (const m of asks) m.addEventListener("change", changed);
  return () => {
    listeners.delete(changed);
    removeEventListener("storage", elsewhere);
    for (const m of asks) m.removeEventListener("change", changed);
  };
}
export const useIsSmooth = () => useSyncExternalStore(subscribe, isSmooth);

/** The wheel and links within the page glide. `part` is what scrolls beside a list on a large screen; without it, the page. */
export function useSmooth(part?: RefObject<HTMLElement | null>) {
  const smooth = useIsSmooth();
  const large = useSyncExternalStore(subscribe, () => matchMedia(wide).matches);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const el = part?.current;
    // On a small screen the part is as long as its content, and the page scrolls.
    if (!smooth || (part && (!el || !large))) return;
    const lenis = new Lenis({
      ...(el && { wrapper: el, content: el.firstElementChild as HTMLElement }),
      autoRaf: true,
      lerp: 0.13,
      anchors: true,
      allowNestedScroll: true,
      // While a menu or a dialog is open, what is behind it stays.
      prevent: () => document.body.hasAttribute("data-scroll-locked"),
    });
    return () => lenis.destroy();
  }, [part, smooth, large, path]);
}
