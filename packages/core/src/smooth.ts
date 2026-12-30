import Lenis from "lenis";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "smooth-scrolling";
const CALM = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
let on: boolean | undefined;

function wanted() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
/** On unless the person turned it off, here or for their whole computer. */
const isSmooth = () => (on ??= wanted()) && !matchMedia(CALM).matches;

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
  const calm = matchMedia(CALM);
  listeners.add(changed);
  addEventListener("storage", elsewhere);
  calm.addEventListener("change", changed);
  return () => {
    listeners.delete(changed);
    removeEventListener("storage", elsewhere);
    calm.removeEventListener("change", changed);
  };
}
export const useIsSmooth = () => useSyncExternalStore(subscribe, isSmooth, () => true);

/** The page glides under the wheel, and to a place within it that a link names (`links`). */
export function useSmooth(here = true, links = true) {
  const smooth = useIsSmooth();
  useEffect(() => {
    if (!here || !smooth) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.13,
      anchors: links,
      allowNestedScroll: true,
      // A diagram that zooms with the wheel has used the event already.
      virtualScroll: ({ event }) => !event.defaultPrevented,
      // While a menu or a dialog is open, what is behind it stays.
      prevent: () => document.body.hasAttribute("data-scroll-locked"),
    });
    return () => lenis.destroy();
  }, [here, links, smooth]);
}
