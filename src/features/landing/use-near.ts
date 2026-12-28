import { useEffect, useRef, useState } from "react";

/** True once the element is close to the visible part of the page. */
export function useNear<T extends HTMLElement>(margin = "600px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const watch = new IntersectionObserver((seen) => seen.some((e) => e.isIntersecting) && setNear(true), { rootMargin: margin });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}
