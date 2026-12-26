import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Copy, Play, RotateCcw } from "lucide-react";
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
const fileOf = (source: string) => `---\napp: md2docs\n---\n# My system\n\n## How it works\n\n${block(source)}\n`;
/** A slide shows the picture that md2arch makes, as it does for a diagram in a repository, and is told its shape. */
const slideOf = (svg: string, dark: boolean) => {
  const [width, height] = ["width", "height"].map((side) => Math.round(Number(new RegExp(`<svg[^>]* ${side}="([\\d.]+)"`).exec(svg)?.[1]))) as [number, number];
  // As wide as fits, in the steps that md2slides uses.
  const wide = Math.min(100, Math.max(10, Math.round((30 * width * 20) / (height * 86)) * 5));
  return `---\nmode: ${dark ? "dark" : "light"}\n---\n# How it works\n\n![My system](data:image/svg+xml,${encodeURIComponent(svg).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))})${width && height ? `{ar=${width}:${height}${wide < 100 ? ` w=${wide}` : ""}}` : ""}`;
};

const LOOKS: [ProductId, string][] = [["arch", "Diagram"], ["slides", "Slide"], ["docs", "Document"]];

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
  const box = useRef<HTMLDivElement>(null);
  const status = useQuery(productsQuery).data?.find((p) => p.id === "arch");
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => seen.at(-1)!.isIntersecting && setNear(true), { rootMargin: "700px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const first = useMemo(() => diagramOf(start), [start]);
  const file = fileOf(source);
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
  return (
    <div ref={box} className={`overflow-hidden rounded-2xl p-3 transition-colors duration-500 sm:p-6 ${app.field}`}>
      <div className="flex items-center justify-between gap-2">
        <div role="group" aria-label="Show it as" className="flex rounded-xl bg-black/20 p-1">
          {LOOKS.map(([id, name]) => {
            const Icon = PRODUCTS.find((p) => p.id === id)!.icon;
            return <button key={id} type="button" aria-pressed={look === id} onClick={() => setLook(id)} className={`flex h-10 items-center gap-2 rounded-lg px-3 font-medium outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-white sm:px-4 ${look === id ? "bg-white text-zinc-950" : "hover:bg-black/15"}`}><Icon className="size-4 max-sm:hidden" aria-hidden /> {name}</button>;
          })}
        </div>
        <button type="button" onClick={() => { setTurn(turn + 1); setLook("arch"); }} className="flex h-10 items-center gap-2 rounded-lg px-3 font-medium outline-none hover:bg-black/15 focus-visible:ring-3 focus-visible:ring-current"><RotateCcw className="size-4" aria-hidden /><span className="max-sm:sr-only">Start over</span></button>
      </div>

      <div className="relative mt-3 h-[30rem] overflow-hidden rounded-xl border border-black/20 bg-background text-foreground sm:mt-4 sm:h-[38rem]">
        {gone ? <p className="grid h-full place-items-center p-6 text-center text-muted-foreground">md2arch is not answering right now. Please try again in a moment.</p> : near && (
          // It stays while something else is shown, so that nothing is lost.
          <div className={`absolute inset-0 ${look === "arch" ? "" : "invisible"}`}><EditFrame md={first} turn={turn} onEdit={(source, svg) => setDrawn({ source, svg, dark: document.documentElement.classList.contains("dark") })} onLost={() => setLost(true)} /></div>
        )}
        {look === "slides" && <div className="absolute inset-0 overflow-y-auto p-2 sm:px-20 sm:py-6 lg:px-32"><Embed show={{ app: "slides", name: "My system", md: slideOf(svg, dark), mode: "view" }} onOpen={() => setPlaying({ app: "slides", name: "My system", md: slideOf(svg, dark), mode: "present" })} /></div>}
        {look === "docs" && (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-12">
              <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">My system</h3>
              <div className="mt-6 overflow-hidden rounded-xl border"><Embed show={{ app: "arch", name: "My system", md: diagramOf(source), mode: "view" }} /></div>
              <div className="mt-6"><DocumentText md={"This diagram is a few lines of text in the file:\n\n```\n" + source.trim() + "\n```"} /></div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:mt-4">
        <p className="max-w-xl max-sm:text-sm">This is md2arch itself. Drag icons in, drag a dot to connect, click to rename.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" className="h-11 bg-black/20 px-4 text-current hover:bg-black/30" onClick={() => setPlaying(look === "slides" ? { app: "slides", name: "My system", md: slideOf(svg, dark), mode: "present" } : { app: "arch", name: "My system", md: diagramOf(source), mode: "present" })}><Play /> Present</Button>
          <Button size="lg" aria-label="Copy as text" className="h-11 bg-black/20 px-4 text-current hover:bg-black/30" onClick={() => void copy()}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}</Button>
          <Button size="lg" className="h-11 bg-zinc-950 px-4 text-white hover:bg-zinc-800" onClick={open}>Open as a page <ArrowRight /></Button>
        </div>
      </div>
      {playing && <PresentFrame show={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
