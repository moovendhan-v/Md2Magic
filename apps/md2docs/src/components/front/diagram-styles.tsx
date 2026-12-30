import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { drawArchitecture } from "@/lib/architecture";
import { LOOKS } from "@/lib/architecture/looks";
import { FOCUS, MAIN_BUTTON, Section } from "./parts";

const FILE = "/examples/diagram-styles.md";
const names = Object.entries(LOOKS);

/** Ten ways to draw a system. Each one is drawn here from its text, as in a document. */
export function DiagramStyles({ onOpen }: { onOpen: (text: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [style, setStyle] = useState("dark-glow");
  const [drawn, setDrawn] = useState<Record<string, string>>({});
  useEffect(() => {
    const watch = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: "600px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let on = true;
    (async () => {
      const text = await fetch(FILE).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
      const blocks = [...text.matchAll(/```architecture\nstyle: ([\w-]+)\n[\s\S]*?```/g)];
      for (const [block, name] of blocks) {
        const { svg } = await drawArchitecture(block.replace(/^.*\n|```$/g, ""), { width: 900, height: 900 });
        if (!on) return;
        setDrawn((all) => ({ ...all, [name]: svg.replace("<svg", '<svg aria-hidden="true" style="width:100%;height:100%"') }));
      }
    })().catch(() => {}); // the names and what they are for still help
    return () => { on = false; };
  }, [near]);
  const open = () => fetch(FILE).then((r) => r.text()).then(onOpen, (err) => alert(err.message));
  return (
    <Section id="diagrams" title="Ten styles for a diagram" text="The boxes and arrows stay the same text. One line says how they look, or your AI picks the style from what the document is for.">
      <div ref={box} className="grid gap-3 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div role="group" aria-label="Style" className="grid gap-1 max-lg:grid-cols-2">
          {names.map(([id, l]) => (
            <button key={id} type="button" aria-pressed={id === style} onClick={() => setStyle(id)} className={`min-h-[48px] rounded-lg px-4 py-2 text-left ${FOCUS} ${id === style ? "bg-zinc-50 text-zinc-950" : "hover:bg-zinc-900"}`}>
              <span className="block font-medium">{l.name}</span>
              <span className={`block text-sm max-lg:hidden ${id === style ? "text-zinc-600" : "text-zinc-400"}`}>{l.about}</span>
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-800">
          <div role="img" aria-label={`A diagram in the style ${LOOKS[style].name}`} className="aspect-[4/3] bg-white p-3 sm:p-6 lg:aspect-auto lg:h-0 lg:min-h-[30rem] lg:flex-1" dangerouslySetInnerHTML={{ __html: drawn[style] || "" }} />
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
            <code className="font-mono text-sm text-zinc-400">style: <span className="text-zinc-50">{style}</span></code>
            <button type="button" onClick={open} className={MAIN_BUTTON}>Open all ten <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </Section>
  );
}
