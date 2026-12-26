import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/api";
import { productInfo } from "@/lib/products";

type App = "arch" | "slides";
export interface Showing {
  app: App;
  name: string;
  md: string;
  mode: "view" | "present" | "live";
  /** The slide to begin with. */
  index?: number;
}
type Heard = { type: "md2magic:ready" } | { type: "md2magic:size"; height: number } | { type: "md2magic:open"; index: number } | { type: "md2magic:shown" } | { type: "md2magic:close" };

/** How long the app may take to say that it is there. */
const PATIENCE = 20_000;
/** An app that has started, but never says that it is on the screen, is shown after this time. */
const UNSAID = 4000;

/** A diagram or slides, drawn by the app they belong to, in a frame that is only given this text. */
function Frame({ show, onHeard, onLost, className, height }: { show: Showing; onHeard?(m: Heard): void; onLost?(): void; className?: string; height?: number }) {
  const dark = useTheme().resolvedTheme === "dark";
  const status = useQuery(productsQuery).data?.find((p) => p.id === show.app);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const origin = status && new URL(status.url).origin;
  const hear = useEffectEvent((e: MessageEvent<Heard>) => {
    if (e.source !== frame.current?.contentWindow || e.origin !== origin || typeof e.data?.type !== "string") return;
    if (e.data.type === "md2magic:ready") setReady(true);
    onHeard?.(e.data);
  });
  const lost = useEffectEvent(() => onLost?.());
  useEffect(() => {
    const listen = (e: MessageEvent) => hear(e);
    addEventListener("message", listen);
    return () => removeEventListener("message", listen);
  }, []);
  const { name, md, mode, index } = show;
  useEffect(() => {
    if (ready && origin) frame.current?.contentWindow?.postMessage({ type: "md2magic:show", name, md, mode, index, dark }, origin);
  }, [ready, origin, name, md, mode, index, dark]);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => lost(), PATIENCE);
    return () => clearTimeout(timer);
  }, [ready]);
  if (!origin) return null;
  return <iframe ref={frame} title={show.name} src={`${origin}/embed`} allow="fullscreen; autoplay" className={className} style={{ height, colorScheme: dark ? "dark" : "light" }} />;
}

/** Part of the page. It only loads when it is nearly in sight. */
export function Embed({ show, onOpen }: { show: Showing; onOpen?(index: number): void }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [height, setHeight] = useState<number>();
  const [lost, setLost] = useState(false);
  const status = useQuery(productsQuery).data?.find((p) => p.id === show.app);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "700px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const app = productInfo(show.app)!;
  if (lost || (status && !status.online)) return <p className="p-6 text-sm text-muted-foreground">{app.name} is not answering right now, so this cannot be drawn. It is still in the file.</p>;
  return (
    <div ref={box} className="relative" style={{ minHeight: height ?? 260 }}>
      {near && <Frame show={show} height={height ?? 260} className={`block w-full transition-opacity duration-300 ${height ? "" : "opacity-0"}`} onLost={() => setLost(true)} onHeard={(m) => {
        if (m.type === "md2magic:size" && m.height > 0) setHeight(Math.min(20_000, m.height));
        else if (m.type === "md2magic:open") onOpen?.(m.index);
      }} />}
      {!height && <div role="status" className="absolute inset-0 grid place-items-center"><span className="sr-only">Drawing {show.name}</span><app.icon className={`size-8 animate-pulse motion-reduce:animate-none ${app.color}`} strokeWidth={1.5} aria-hidden /></div>}
    </div>
  );
}

/** Over the whole window: slides, or a diagram step by step. */
export function PresentFrame({ show, onClose }: { show: Showing; onClose(): void }) {
  const box = useRef<HTMLDivElement>(null);
  const [lost, setLost] = useState(false);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!started || shown) return;
    const timer = setTimeout(() => setShown(true), UNSAID);
    return () => clearTimeout(timer);
  }, [started, shown]);
  // From here on the keys belong to the app, unless someone is on another button.
  useEffect(() => {
    if (shown && document.activeElement === box.current) box.current?.querySelector("iframe")?.focus();
  }, [shown]);
  const app = productInfo(show.app)!;
  const close = useEffectEvent(onClose);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, []);
  return (
    <div ref={box} role="dialog" aria-modal aria-label={`Presenting ${show.name}`} tabIndex={-1} className="fixed inset-0 z-50 bg-background outline-none">
      <Frame show={show} className="size-full" onLost={() => setLost(true)} onHeard={(m) => {
        if (m.type === "md2magic:ready") setStarted(true);
        else if (m.type === "md2magic:shown") setShown(true);
        else if (m.type === "md2magic:close") onClose();
      }} />
      {!shown && !lost && (
        <div className="absolute inset-0 grid place-items-center bg-background">
          <Button variant="ghost" size="sm" className="absolute top-2 right-3" onClick={onClose}><X /> Close</Button>
          <div role="status" className="grid justify-items-center gap-4 text-sm text-muted-foreground">
            <app.icon className={`size-10 animate-pulse motion-reduce:animate-none ${app.color}`} strokeWidth={1.5} aria-hidden />
            Opening {show.name}…
          </div>
        </div>
      )}
      {lost && <div className="absolute inset-0 grid place-content-center gap-3 bg-background text-center text-sm"><p>{app.name} is not answering right now.</p><button type="button" className="underline" onClick={onClose}>Close</button></div>}
    </div>
  );
}
