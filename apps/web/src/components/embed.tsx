import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { framesOf, productsQuery } from "@/lib/api";
import { productInfo } from "@/lib/products";
import { SILENT, useVoices, voices } from "@/lib/voices";

type App = "arch" | "slides" | "db" | "api";
/** Tells md2db and md2api what is in the file around a database or an API: its text now or in a version, and which versions there are. `path`: another file that belongs to it. */
export type Answer = (what: "text" | "versions", version?: string, path?: string) => Promise<unknown>;
/** The file that is shown. Without it, only the text of a part is known. */
export const FileFrom = createContext<{ name: string; answer: Answer } | undefined>(undefined);
export interface Showing {
  app: App;
  name: string;
  md: string;
  mode: "view" | "present" | "live" | "failure" | "edit";
  /** The slide to begin with. */
  index?: number;
  /** To edit: another number starts again from `md`. */
  turn?: number;
}
type Heard = { type: "md2db:ask" | "md2api:ask"; id: number; what: unknown; version?: unknown; path?: unknown } | { type: "md2magic:touched" } | { type: "md2magic:edited"; source: string; svg: string } | { type: "md2magic:ready" } | { type: "md2magic:size"; height: number } | { type: "md2magic:open"; index: number } | { type: "md2magic:picked"; names: unknown } | { type: "md2magic:shown" } | { type: "md2magic:close" } | { type: "md2magic:played" } | { type: "md2magic:saying"; text: string } | { type: "md2magic:say"; id: number; text: string; voice: string } | { type: "md2magic:unsay"; id: number };
/** It is part of a tour: whether it plays now, and only says the most important. */
export interface Touring {
  play: boolean;
  brief: boolean;
  /** It is recorded, so its buttons are left out: "plain" also without its words, which are shown beside it. */
  film?: "plain" | "captioned";
}

/** How long the app may take to say that it is there. */
const PATIENCE = 20_000;
/** An app that has started, but never says that it is on the screen, is shown after this time. */
const UNSAID = 4000;

/** A diagram or slides, drawn by the app they belong to, in a frame that is only given this text. */
function Frame({ show, tour, marks, onHeard, onLost, className, height }: { show: Showing; tour?: Touring; /** Boxes of the diagram that have something to show here. */ marks?: string[]; onHeard?(m: Heard): void; onLost?(): void; className?: string; height?: number }) {
  const dark = useTheme().resolvedTheme === "dark";
  const status = useQuery(productsQuery).data?.find((p) => p.id === show.app);
  const frame = useRef<HTMLIFrameElement>(null);
  const from = useContext(FileFrom);
  const [ready, setReady] = useState(false);
  const origin = status && framesOf(status);
  const hear = useEffectEvent((e: MessageEvent<Heard>) => {
    if (e.source !== frame.current?.contentWindow || e.origin !== origin || typeof e.data?.type !== "string") return;
    if (e.data.type === "md2magic:ready") setReady(true);
    // The voice is made here, once for all frames.
    const { data, source } = e;
    if (data.type === "md2magic:say" && typeof data.text === "string") return voices.ask({ id: data.id, text: data.text.slice(0, 1000), voice: String(data.voice), win: source as Window, origin });
    if (data.type === "md2magic:unsay") return voices.forget(source as Window, data.id);
    if (data.type === "md2db:ask" || data.type === "md2api:ask") {
      const reply = (more: object) => (source as Window).postMessage({ type: data.type.replace("ask", "answer"), id: data.id, ...more }, origin);
      const version = typeof data.version === "string" ? data.version : undefined;
      const path = typeof data.path === "string" ? data.path : undefined;
      const ask = data.what !== "text" && data.what !== "versions" ? Promise.reject(new Error("That can't be asked")) : from ? from.answer(data.what, version, path) : path ? Promise.reject(new Error("Only the text of this one file is here.")) : Promise.resolve(data.what === "text" ? show.md : []);
      return void ask.then((value) => reply({ value }), (err: Error) => reply({ error: err.message }));
    }
    onHeard?.(e.data);
  });
  const lost = useEffectEvent(() => onLost?.());
  useEffect(() => {
    const listen = (e: MessageEvent) => hear(e);
    addEventListener("message", listen);
    return () => removeEventListener("message", listen);
  }, []);
  const { md, mode, index, turn } = show;
  /** All of a database or an API, with its pages and versions, and not only what the page shows of it. */
  const whole = (show.app === "db" || show.app === "api") && mode === "present";
  const name = whole ? (from?.name ?? (show.app === "db" ? "database.dbml" : "openapi.yaml")) : show.name;
  const { voice, lang } = useVoices();
  const [play, brief, film] = [tour?.play, tour?.brief, tour?.film];
  useEffect(() => {
    if (ready && origin) frame.current?.contentWindow?.postMessage({ type: "md2magic:voice", play, brief, film, ...(lang ? { voice: SILENT, lang } : { voice }) }, origin);
  }, [ready, origin, voice, lang, play, brief, film]);
  useEffect(() => {
    const win = frame.current?.contentWindow;
    return () => void (win && voices.forget(win));
  }, [origin]);
  useEffect(() => {
    if (ready && origin) frame.current?.contentWindow?.postMessage({ type: "md2magic:show", name, md, mode, index, turn, dark, ...(whole && { whole }) }, origin);
  }, [ready, origin, name, md, mode, index, turn, dark, whole]);
  // An older app does not know this, and leaves its boxes as they are.
  const names = JSON.stringify(marks ?? []);
  useEffect(() => {
    if (ready && origin && show.app === "arch" && show.mode === "view") frame.current?.contentWindow?.postMessage({ type: "md2magic:marks", names: JSON.parse(names) }, origin);
  }, [ready, origin, names, show.app, show.mode]);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => lost(), PATIENCE);
    return () => clearTimeout(timer);
  }, [ready]);
  if (!origin) return null;
  return <iframe ref={frame} title={show.name} src={`${origin}/embed`} allow="fullscreen; autoplay; clipboard-write" className={className} style={{ height, colorScheme: dark ? "dark" : "light" }} />;
}

/** md2arch's canvas for one diagram. What is drawn is told, and saved nowhere. */
export function EditFrame({ md, turn, onEdit, onTouch, onLost }: { md: string; turn: number; onEdit(source: string, svg: string): void; onTouch(): void; onLost(): void }) {
  const [there, setThere] = useState(false);
  const { icon: Icon, color } = productInfo("arch")!;
  return (
    <>
      <Frame show={{ app: "arch", name: "Draw a diagram", md, mode: "edit", turn }} className={`block size-full transition-opacity duration-300 ${there ? "" : "opacity-0"}`} onLost={onLost} onHeard={(m) => {
        if (m.type === "md2magic:shown") setThere(true);
        else if (m.type === "md2magic:touched") onTouch();
        else if (m.type === "md2magic:edited" && typeof m.source === "string" && typeof m.svg === "string" && m.source.length < 100_000) onEdit(m.source, m.svg);
      }} />
      {!there && <div role="status" className="absolute inset-0 grid place-items-center"><span className="sr-only">Loading md2arch</span><Icon className={`size-10 animate-pulse motion-reduce:animate-none ${color}`} strokeWidth={1.5} aria-hidden /></div>}
    </>
  );
}

/** Part of the page. It only loads when it is nearly in sight. */
export function Embed({ show, marks, onOpen, onPick, onDrawn }: { show: Showing; /** Boxes that can be clicked, by name, and the names of the one that was. */ marks?: string[]; onPick?(names: string[]): void; onOpen?(index: number): void; onDrawn?(): void }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [height, setHeight] = useState<number>();
  const [lost, setLost] = useState(false);
  const status = useQuery(productsQuery).data?.find((p) => p.id === show.app);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => seen.at(-1)!.isIntersecting && setNear(true), { rootMargin: "700px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const drawn = useEffectEvent(() => onDrawn?.());
  useEffect(() => void (height && drawn()), [height]);
  const app = productInfo(show.app)!;
  if (lost || (status && !status.online)) return <p className="p-6 text-sm text-muted-foreground">{app.name} is not answering right now, so this cannot be drawn. It is still in the file.</p>;
  return (
    <div ref={box} className="relative" style={{ minHeight: height ?? 260 }}>
      {near && <Frame show={show} marks={marks} height={height ?? 260} className={`block w-full transition-opacity duration-300 ${height ? "" : "opacity-0"}`} onLost={() => setLost(true)} onHeard={(m) => {
        if (m.type === "md2magic:size" && m.height > 0) setHeight(Math.min(20_000, m.height));
        else if (m.type === "md2magic:open") onOpen?.(m.index);
        else if (m.type === "md2magic:picked" && Array.isArray(m.names)) onPick?.(m.names.filter((n) => typeof n === "string"));
      }} />}
      {!height && <div role="status" className="absolute inset-0 grid place-items-center"><span className="sr-only">Drawing {show.name}</span><app.icon className={`size-8 animate-pulse motion-reduce:animate-none ${app.color}`} strokeWidth={1.5} aria-hidden /></div>}
    </div>
  );
}

/**
 * Over the whole window: slides, or a diagram step by step. On a tour it leaves room for the bar below. There it opens
 * out of sight before its turn (`ahead`), so that nobody waits for it.
 */
export function PresentFrame({ show, onClose, tour, ahead = false, onPlayed, onSaying }: { show: Showing; onClose(): void; tour?: Touring; ahead?: boolean; onPlayed?(): void; onSaying?(text: string): void }) {
  const box = useRef<HTMLDivElement>(null);
  const [lost, setLost] = useState(false);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!started || shown) return;
    const timer = setTimeout(() => setShown(true), UNSAID);
    return () => clearTimeout(timer);
  }, [started, shown]);
  const touring = !!tour;
  // From here on the keys belong to the app, unless someone is on another button.
  useEffect(() => {
    if (shown && !touring && document.activeElement === box.current) box.current?.querySelector("iframe")?.focus();
  }, [shown, touring]);
  const app = productInfo(show.app)!;
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (ahead) return;
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, [ahead]);
  return (
    <div ref={box} data-present role="dialog" aria-modal={!touring} aria-hidden={ahead || undefined} inert={ahead} aria-label={`Presenting ${show.name}`} tabIndex={-1} className={`fixed inset-x-0 top-0 z-50 bg-background outline-none transition-opacity duration-300 motion-reduce:transition-none ${touring ? "bottom-(--tour)" : "bottom-0"} ${ahead ? "pointer-events-none opacity-0" : ""}`}>
      <Frame show={show} tour={tour} className="size-full" onLost={() => setLost(true)} onHeard={(m) => {
        if (m.type === "md2magic:ready") setStarted(true);
        else if (m.type === "md2magic:shown") setShown(true);
        else if (m.type === "md2magic:close") onClose();
        else if (m.type === "md2magic:played") onPlayed?.();
        else if (m.type === "md2magic:saying") onSaying?.(m.text);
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

/** Out of sight: makes the voice for this page. Shortly after the page has opened, it gets the voice and prepares the words that `ahead` gives. */
export function VoiceFrame({ ahead }: { /** Null while something else is said, or nothing is to be made yet. Another function, for other words. */ ahead: (() => string[]) | null }) {
  const status = useQuery(productsQuery).data?.find((p) => p.id === "arch");
  const frame = useRef<HTMLIFrameElement>(null);
  const { voice } = useVoices();
  const [ready, setReady] = useState(false);
  const origin = status && framesOf(status);
  useEffect(() => {
    if (!origin) return;
    const listen = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win || e.origin !== origin) return;
      if (e.data?.type === "md2magic:ready") {
        voices.attach({ win, origin });
        setReady(true);
      } else if (e.data?.type === "md2magic:made") voices.heard(e.data);
    };
    addEventListener("message", listen);
    return () => {
      removeEventListener("message", listen);
      voices.attach();
    };
  }, [origin]);
  const offline = !!status && !status.online;
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => voices.fail(), offline ? 0 : PATIENCE);
    return () => clearTimeout(timer);
  }, [ready, offline]);
  useEffect(() => {
    const { saveData, type, effectiveType } = (navigator as { connection?: { saveData?: boolean; type?: string; effectiveType?: string } }).connection ?? {};
    if (!ready || !ahead || saveData || type === "cellular" || effectiveType?.includes("2g")) return;
    const timer = setTimeout(() => voices.want(ahead(), 0, true), 2000);
    return () => clearTimeout(timer);
  }, [ready, ahead, voice]);
  return origin ? <iframe ref={frame} title="Voice" src={`${origin}/embed`} aria-hidden tabIndex={-1} className="pointer-events-none fixed bottom-0 left-0 -z-10 size-px opacity-0" /> : null;
}

export const scriptKey = (show: Showing) => `${show.app} ${show.md}`;
/** An app that does not answer is not waited for. The tour gets its words when it opens. */
const ANSWER = 10_000;

/** Out of sight: asks the apps what a tour says in these diagrams and slides, so that all of it can be made before it begins. */
export function Scripts({ shows, brief, lang, onLines }: { shows: Showing[]; brief: boolean; /** Another language than English. */ lang?: string | null; onLines(lines: Map<string, string[]>): void }) {
  const products = useQuery(productsQuery).data;
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const done = useEffectEvent(onLines);
  const known = !!products;
  const apps = [...new Set(shows.map((s) => s.app))].flatMap((id) => products?.filter((p) => p.id === id && p.online) ?? []);
  useEffect(() => {
    if (!known) return;
    const lines = new Map<string, string[]>();
    const open = new Set(shows.flatMap((s, i) => (apps.some((p) => p.id === s.app) ? [i] : [])));
    const look = () => !open.size && done(lines);
    const listen = (e: MessageEvent) => {
      const app = apps.find((p) => frames.current.get(p.id)?.contentWindow === e.source && framesOf(p) === e.origin);
      if (!app) return;
      if (e.data?.type === "md2magic:ready") {
        shows.forEach((s, id) => s.app === app.id && (e.source as Window).postMessage({ type: "md2magic:lines", id, md: s.md, brief, ...(lang && { lang }) }, e.origin));
      } else if (e.data?.type === "md2magic:lines" && open.has(e.data.id) && shows[e.data.id].app === app.id && Array.isArray(e.data.lines)) {
        open.delete(e.data.id);
        lines.set(scriptKey(shows[e.data.id]), e.data.lines.filter((l: unknown) => typeof l === "string"));
        look();
      }
    };
    addEventListener("message", listen);
    const timer = setTimeout(() => {
      open.clear();
      look();
    }, open.size ? ANSWER : 0);
    return () => {
      removeEventListener("message", listen);
      clearTimeout(timer);
    };
  }, [shows, brief, lang, known]); // eslint-disable-line
  return apps.map((p) => <iframe key={`${p.id}${brief}${lang}`} ref={(el) => void (el ? frames.current.set(p.id, el) : frames.current.delete(p.id))} title="Script" src={`${framesOf(p)}/embed`} aria-hidden tabIndex={-1} className="pointer-events-none fixed bottom-0 left-0 -z-10 size-px opacity-0" />);
}
