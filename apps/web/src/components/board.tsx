import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Copy, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DocumentText } from "@/components/document-text";
import { EditFrame, Embed, PresentFrame, type Showing } from "@/components/embed";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/api";
import { PRODUCTS, type ProductId } from "@/lib/products";

const START = (direction: string) => `direction ${direction}
shop "Shop" [icon: users]
group cloud "Cloud" [icon: cloud, color: #8b5cf6] {
  api "Checkout API" [icon: api]
  orders "Orders" [icon: postgres]
}

1. shop -> api : buy
2. api -> orders`;
const block = (source: string) => `\`\`\`md2arch\n${source.trim()}\n\`\`\``;
const diagramOf = (source: string) => `## My system\n\n${block(source)}`;
/** What is in a drawing, in words. */
function read(source: string) {
  const names = new Map<string, { name: string; icon: string }>();
  const steps: { from: string; to: string; says: string }[] = [];
  for (const line of source.split("\n").map((l) => l.trim())) {
    const arrow = /^(?:\d+\.\s*)?([\w-]+)\s*(?:<?-+>|<-+)\s*([\w-]+)(?:\s*:\s*([^[]+))?/.exec(line);
    if (arrow) {
      steps.push({ from: arrow[1], to: arrow[2], says: (arrow[3] ?? "").trim() });
      continue;
    }
    const part = /^([\w-]+)(?:\s+"([^"]*)")?\s*\[([^\]]*)\]$/.exec(line) ?? /^([\w-]+)\s+"([^"]*)"$/.exec(line);
    if (part) names.set(part[1], { name: plain(part[2] || part[1]), icon: /icon:\s*([\w-]+)/.exec(part[3] ?? "")?.[1] ?? "" });
  }
  const nameOf = (id: string) => names.get(id)?.name ?? id;
  return { parts: [...names.values()], steps: steps.map((s) => ({ from: nameOf(s.from), to: nameOf(s.to), says: plain(s.says) })) };
}
/** Without what means something on a slide. */
const plain = (text: string) => text.replace(/[|`*_[\]<>]/g, " ").replace(/\s+/g, " ").trim();
const SYMBOLS: [RegExp, string][] = [[/user|people/, "users"], [/postgres|mysql|mongo|aurora|rds|dynamo|database|redis|cache/, "database"], [/sqs|sns|queue|kafka|rabbit|event/, "queue"], [/s3|bucket|storage/, "folder"], [/globe|browser|cloudfront/, "globe"], [/phone|mobile/, "device-mobile"], [/lambda|function/, "lightning"]];
const few = (n: number, one: string) => `${one}${n === 1 ? "" : "s"}`;

/** A small deck about the drawing. A slide shows the picture that md2arch makes, as it does in a repository. */
function slidesOf(source: string, picture?: string) {
  const { parts, steps } = read(source);
  const code = source.trim().split("\n").filter(Boolean);
  return [
    "# My system\nDrawn once, told in slides",
    picture && `## How it works\n\n${picture}`,
    parts.length > 0 && `## The parts\n\n:::cards cols=${parts.length < 3 ? parts.length : 3} style=accent\n${parts.slice(0, 6).map((p) => `- ${SYMBOLS.find(([like]) => like.test(p.icon))?.[1] ?? "package"} | ${p.name}`).join("\n")}\n:::`,
    steps.length > 0 && `## Step by step\n\n:::flow style=steps\n${steps.slice(0, 5).map((s) => `- arrow-right | ${s.from} → ${s.to}${s.says ? ` | ${s.says}` : ""}`).join("\n")}\n:::`,
    `## In numbers\n\n:::stats style=big\n- ${parts.length} | ${few(parts.length, "part")}\n- ${steps.length} | ${few(steps.length, "step")}\n- 1 | file for all of it\n:::`,
    `## It is only text\n\n\`\`\`text\n${code.slice(0, 7).join("\n")}${code.length > 7 ? "\n…" : ""}\n\`\`\``,
  ].filter(Boolean).join("\n\n---\n\n");
}
/** The picture for a slide, which is told its shape. */
const pictureOf = (svg: string) => {
  const [width, height] = ["width", "height"].map((side) => Math.round(Number(new RegExp(`<svg[^>]* ${side}="([\\d.]+)"`).exec(svg)?.[1]))) as [number, number];
  // As wide as fits, in the steps that md2slides uses.
  const wide = Math.min(100, Math.max(10, Math.round((30 * width * 20) / (height * 86)) * 5));
  return `![My system](data:image/svg+xml,${encodeURIComponent(svg).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))})${width && height ? `{ar=${width}:${height}${wide < 100 ? ` w=${wide}` : ""}}` : ""}`;
};
const deckOf = (source: string, svg: string, dark: boolean) => `---\naccent: "#8b5cf6"\nmode: ${dark ? "dark" : "light"}\n---\n${slidesOf(source, svg && pictureOf(svg))}`;
const fileOf = (source: string) => `---\napp: md2docs\n---\n# My system\n\n## How it works\n\n${block(source)}\n\n## Talk\n\n\`\`\`\`md2slides\n${slidesOf(source)}\n\`\`\`\`\n`;

const LOOKS: [ProductId, string][] = [["arch", "Diagram"], ["slides", "Slides"], ["docs", "Document"]];

/** How long each is shown while they follow each other. */
const SHOWN = 2000;

/** md2arch's own canvas. What is drawn there is shown as a slide by md2slides, and as a document. */
export function Board() {
  // Phones are tall and narrow.
  const [start] = useState(() => START(matchMedia("(max-width: 639px)").matches ? "down" : "right"));
  const [{ source, svg, dark }, setDrawn] = useState({ source: start, svg: "", dark: true });
  const [turn, setTurn] = useState(0);
  const [look, setLook] = useState<ProductId>("arch");
  const [playing, setPlaying] = useState<Showing | null>(null);
  const [copied, setCopied] = useState(false);
  const [near, setNear] = useState(false);
  const [lost, setLost] = useState(false);
  /** They follow each other until someone chooses one or draws something. */
  const [auto, setAuto] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [inSight, setInSight] = useState(false);
  const [held, setHeld] = useState(false);
  /** Which have been drawn, so that none of them is shown while it loads. */
  const [drawn, setSeen] = useState<ProductId[]>([]);
  const ready = (id: ProductId) => setSeen((all) => (all.includes(id) ? all : [...all, id]));
  const box = useRef<HTMLDivElement>(null);
  /** The drawing as md2arch writes it, before anyone changed it. */
  const first = useRef("");
  const status = useQuery(productsQuery).data?.find((p) => p.id === "arch");
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => seen.at(-1)!.isIntersecting && setNear(true), { rootMargin: "700px" });
    const see = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { rootMargin: "-35% 0px" });
    if (box.current) {
      watch.observe(box.current);
      see.observe(box.current);
    }
    return () => {
      watch.disconnect();
      see.disconnect();
    };
  }, []);
  // What happens inside of a frame is not heard here, except that it takes the focus.
  useEffect(() => {
    // The frame has it a moment later.
    const look = () => setTimeout(() => document.activeElement instanceof HTMLIFrameElement && box.current?.contains(document.activeElement) && setAuto(false));
    window.addEventListener("blur", look);
    return () => window.removeEventListener("blur", look);
  }, []);
  const running = auto && inSight && !held && !playing && LOOKS.every(([id]) => drawn.includes(id));
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setLook(LOOKS[(LOOKS.findIndex(([id]) => id === look) + 1) % LOOKS.length][0]), SHOWN);
    return () => clearTimeout(timer);
  }, [running, look]);

  const begin = useMemo(() => diagramOf(start), [start]);
  const file = fileOf(source);
  const deck = useMemo(() => deckOf(source, svg, dark), [source, svg, dark]);
  const open = () => {
    try {
      sessionStorage.setItem("md2magic:draft", file);
      location.href = "/view?draft";
    } catch {
      location.href = "/view";
    }
  };
  const copy = async () => {
    setCopied(await navigator.clipboard.writeText(file).then(() => true, () => false));
    setTimeout(() => setCopied(false), 2000);
  };
  const app = PRODUCTS.find((p) => p.id === look)!;
  const gone = lost || (!!status && !status.online);
  /** While they follow each other, all are there. Later only what is looked at, so that drawing stays quick. */
  const has = (id: ProductId) => look === id || (auto && near && !!svg);
  const layer = (id: ProductId) => `absolute inset-0 transition-[opacity,visibility] duration-500 motion-reduce:transition-none ${look === id ? "" : "pointer-events-none invisible opacity-0"}`;
  return (
    <div ref={box} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)} className={`overflow-hidden rounded-2xl p-3 transition-colors duration-500 sm:p-6 ${app.field}`}>
      <div className="flex items-center justify-between gap-2">
        <div role="group" aria-label="Show it as" className="flex rounded-xl bg-black/20 p-1">
          {LOOKS.map(([id, name]) => {
            const Icon = PRODUCTS.find((p) => p.id === id)!.icon;
            return <button key={id} type="button" aria-pressed={look === id} onClick={() => { setAuto(false); setLook(id); }} className={`relative flex h-10 overflow-hidden items-center gap-2 rounded-lg px-2 font-medium outline-none transition-colors duration-300 max-sm:text-[15px] focus-visible:ring-3 focus-visible:ring-white sm:px-4 ${look === id ? "bg-white text-zinc-950" : "hover:bg-black/15"}`}><Icon className="size-4 max-sm:hidden" aria-hidden /> {name}{running && look === id && <span aria-hidden className="filling absolute inset-x-0 bottom-0 h-0.5 origin-left bg-current" style={{ animationDuration: `${SHOWN}ms` }} />}</button>;
          })}
        </div>
        <div className="flex shrink-0">
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop switching" : "Switch by itself"} title={auto ? "Stop switching" : "Switch by itself"} className="grid size-10 place-items-center rounded-lg max-sm:w-8 outline-none hover:bg-black/15 focus-visible:ring-3 focus-visible:ring-current">{auto ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}</button>
        <button type="button" onClick={() => { setAuto(false); setTurn(turn + 1); setLook("arch"); }} className="flex h-10 items-center gap-2 rounded-lg px-2 font-medium outline-none hover:bg-black/15 focus-visible:ring-3 focus-visible:ring-current sm:px-3"><RotateCcw className="size-4" aria-hidden /><span className="max-sm:sr-only">Start over</span></button>
        </div>
      </div>

      <div onPointerDown={() => setAuto(false)} className="relative mt-3 h-[30rem] overflow-hidden rounded-xl border border-black/20 bg-background text-foreground sm:mt-4 sm:h-[38rem]">
        {gone ? <p className="grid h-full place-items-center p-6 text-center text-muted-foreground">md2arch is not answering right now. Please try again in a moment.</p> : near && (
          // It stays while something else is shown, so that nothing is lost.
          <div className={layer("arch")}><EditFrame md={begin} turn={turn} onEdit={(source, svg) => { if (svg) ready("arch"); if (first.current && source !== first.current) setAuto(false); first.current ||= source; setDrawn({ source, svg, dark: document.documentElement.classList.contains("dark") }); }} onTouch={() => setAuto(false)} onLost={() => setLost(true)} /></div>
        )}
        {has("slides") && <div className={`${layer("slides")} overflow-y-auto grid content-center p-1 sm:p-4 `}><Embed onDrawn={() => ready("slides")} show={{ app: "slides", name: "My system", md: deck, mode: "view" }} onOpen={(index) => { setAuto(false); setPlaying({ app: "slides", name: "My system", md: deck, mode: "present", index }); }} /></div>}
        {has("docs") && (
          <div className={`${layer("docs")} overflow-y-auto`}>
            <div className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-12">
              <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">My system</h3>
              <div className="mt-6 overflow-hidden rounded-xl border"><Embed onDrawn={() => ready("docs")} show={{ app: "arch", name: "My system", md: diagramOf(source), mode: "view" }} /></div>
              <div className="mt-6"><DocumentText md={"This diagram is a few lines of text in the file:\n\n```\n" + source.trim() + "\n```"} /></div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:mt-4">
        <p className="max-w-xl max-sm:text-sm">This is md2arch itself. Drag icons in, drag a dot to connect, click to rename. The slides and the document follow.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" className="h-11 bg-black/20 px-4 text-current hover:bg-black/30" onClick={() => setPlaying(look === "slides" ? { app: "slides", name: "My system", md: deck, mode: "present" } : { app: "arch", name: "My system", md: diagramOf(source), mode: "present" })}><Play /> Present</Button>
          <Button size="lg" aria-label="Copy as text" className="h-11 bg-black/20 px-4 text-current hover:bg-black/30" onClick={() => void copy()}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}</Button>
          <Button size="lg" className="h-11 bg-zinc-950 px-4 text-white hover:bg-zinc-800" onClick={open}>Open as a page <ArrowRight /></Button>
        </div>
      </div>
      {playing && <PresentFrame show={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
