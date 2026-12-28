import Lenis from "lenis";
import { useEffect } from "react";

/** The page glides under the wheel, and to a place within it that a link names (`links`). Not for people who asked their computer for less motion. */
export function useSmooth(on = true, links = true) {
  useEffect(() => {
    if (!on) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    const start = () => {
      lenis?.destroy();
      lenis = calm.matches ? undefined : new Lenis({
        autoRaf: true,
        lerp: 0.13,
        anchors: links,
        allowNestedScroll: true,
        // A diagram that zooms with the wheel has used the event already.
        virtualScroll: ({ event }) => !event.defaultPrevented,
        // While a menu or a dialog is open, what is behind it stays.
        prevent: () => document.body.hasAttribute("data-scroll-locked"),
      });
    };
    start();
    calm.addEventListener("change", start);
    return () => {
      calm.removeEventListener("change", start);
      lenis?.destroy();
    };
  }, [on, links]);
}
