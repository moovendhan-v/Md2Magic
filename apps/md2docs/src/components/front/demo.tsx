import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, Download, FileSignature, GitBranch, Pause, Play, RotateCcw, Sigma, TrendingUp } from "lucide-react";
import { parseFrontMatter, setFileLine } from "@/lib/frontMatter";
import { TEMPLATES } from "@/lib/templates";
import { DEMOS, LOOKS, type DemoIcon } from "./content";
import { DocPage, stylesOf } from "./doc-page";
import { FIELD, FIELD_BUTTON, FOCUS, WIDE } from "./parts";

const SHOWN = 5200;
const ICONS: Record<DemoIcon, typeof BookOpen> = { proposal: FileSignature, report: TrendingUp, runbook: BookOpen, paper: Sigma, flow: GitBranch };

/** Markdown on the left, the page it becomes on the right. Both are real, and so is the Word file. */
export function Demo({ onOpen, pdf }: { onOpen: (text: string) => void; /** The page is about PDF, which is made in the editor. */ pdf?: boolean }) {
  const [active, setActive] = useState(0);
  const [texts, setTexts] = useState<Record<number, string>>({});
  /** They follow each other until someone chooses or writes something. */
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = new IntersectionObserver((e) => {
      if (calm) setAuto(false);
      setSeen(e[e.length - 1].isIntersecting);
    }, { rootMargin: "-20% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const running = auto && seen && !held;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((active + 1) % DEMOS.length), SHOWN);
    return () => clearTimeout(timer);
  }, [running, active]);

  const demo = DEMOS[active];
  const text = texts[active] ?? demo.md;
  const write = (md: string) => { setAuto(false); setTexts({ ...texts, [active]: md }); };
  const look = parseFrontMatter(text).template;
  return (
    <div ref={box} id="demo" className="scroll-mt-4">
      <div className={`${WIDE} flex items-center gap-2`}>
        <div role="group" aria-label="What to show" className="flex min-w-0 flex-1 gap-1 sm:gap-2">
          {DEMOS.map((d, i) => {
            const Icon = ICONS[d.icon];
            return (
              <button key={d.name} type="button" aria-pressed={i === active} aria-label={d.name} onClick={() => { setAuto(false); setActive(i); }}
                className={`relative flex h-[52px] min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-t-xl px-1 font-medium transition-colors duration-300 md:flex-none md:px-5 ${FOCUS} focus-visible:ring-inset ${i === active ? `${FIELD} max-md:flex-none max-md:px-4` : "bg-zinc-900 text-zinc-400 hover:text-zinc-50"}`}>
                <Icon className={`h-5 w-5 shrink-0 ${i === active ? "max-sm:hidden" : ""}`} strokeWidth={1.75} /> <span className={`whitespace-nowrap ${i === active ? "" : "max-md:hidden"}`}>{d.name}</span>
                {running && i === active && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left bg-zinc-950" style={{ animation: `front-filling ${SHOWN}ms linear both` }} />}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop switching" : "Switch by itself"} title={auto ? "Stop switching" : "Switch by itself"} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-400 hover:text-zinc-50 ${FOCUS}`}>
          {auto ? <Pause className="h-[18px] w-[18px]" /> : <Play className="h-[18px] w-[18px]" />}
        </button>
      </div>
      <div className={FIELD} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className={`${WIDE} py-5 sm:py-8`}>
          <div className="grid gap-5 lg:h-[34rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
            <div className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl bg-zinc-950 text-zinc-200 ring-white focus-within:ring-[3px]">
              <div className="flex h-11 shrink-0 items-center justify-between pl-5 pr-2 font-mono text-[13px] text-zinc-400">
                {demo.file}
                {text !== demo.md && (
                  <button type="button" onClick={() => setTexts({ ...texts, [active]: demo.md })} className="flex h-8 items-center gap-1.5 rounded-md px-2 font-sans outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white">
                    <RotateCcw className="h-3.5 w-3.5" /> Start over
                  </button>
                )}
              </div>
              <TextBox key={active} label={`${demo.file}, edit it to change the page`} text={text} onChange={write} />
            </div>
            <div role="region" aria-label="The page" tabIndex={0} className="min-h-0 min-w-0 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-white flex flex-col max-lg:aspect-square max-lg:w-full overflow-y-auto overflow-x-hidden [scrollbar-width:none]">
              <DocPage key={active} text={text || "# "} className="my-auto shrink-0 rounded-lg motion-safe:animate-[front-page-in_.5s_cubic-bezier(.22,1,.36,1)_both]" />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <div role="group" aria-label="Design" className="flex flex-wrap items-center gap-1">
              {LOOKS.map((key) => (
                <button key={key} type="button" aria-pressed={look === key} onClick={() => write(setFileLine(text, "template", key))}
                  className={`h-10 rounded-lg px-3 text-[15px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-white ${look === key ? "bg-zinc-950 text-white" : "hover:bg-black/10"}`}>
                  {(TEMPLATES as any)[key].name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pdf ? <button type="button" onClick={() => onOpen(text)} className={FIELD_BUTTON}>Open it and save as PDF <ArrowRight className="h-4 w-4" /></button> : <>
                <button type="button" onClick={() => onOpen(text)} className="flex h-11 items-center gap-1.5 rounded-lg px-3 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-white">Open in the editor <ArrowRight className="h-4 w-4" /></button>
                <SaveWord text={text} name={demo.file.replace(".md", "")} />
              </>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SaveWord({ text, name }: { text: string; name: string }) {
  const [state, setState] = useState<"" | "busy" | "done" | "failed">("");
  const save = async () => {
    setState("busy");
    try {
      const [{ Packer }, { exportDocx }, { browserAssets }, { downloadBlob }, { parseMarkdown }, { getPageGeometry }] = await Promise.all([
        import("docx"), import("@/lib/exportDocx"), import("@/lib/docxAssets"), import("@/lib/exportActions"), import("@/lib/parser"), import("@/lib/page"),
      ]);
      const st = stylesOf(text);
      const doc = await (exportDocx as any)(parseMarkdown(text), st, name, { documentMeta: {}, tocOptions: {}, pageMap: {}, overrides: {}, assets: browserAssets({ contentWidth: getPageGeometry(st.page).contentWidth }) });
      downloadBlob(await Packer.toBlob(doc), `${name}.docx`);
      setState("done");
    } catch (err) {
      console.error(err);
      setState("failed");
    }
    setTimeout(() => setState(""), 2500);
  };
  return (
    <button type="button" disabled={state === "busy"} onClick={save} className={FIELD_BUTTON}>
      {state === "done" ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
      <span aria-live="polite">{{ "": "Save as Word", busy: "Making the file", done: "Saved", failed: "That did not work" }[state]}</span>
    </button>
  );
}

const COLOURS: [RegExp, string][] = [
  [/^#{1,6} /, "text-white font-semibold"],
  [/^:::/, "text-violet-300"],
  [/^```/, "text-violet-300"],
  [/^>/, "text-amber-300"],
  [/^\|/, "text-sky-200"],
  [/^\$\$/, "text-emerald-300"],
];
function colourLines(text: string) {
  const lines = text.split("\n");
  const end = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  let code = false;
  return lines.map((line, i): [string, string] => {
    if (i <= end) return [line, line === "---" ? "text-zinc-600" : "text-sky-300"];
    const fence = line.startsWith("```");
    if (fence) code = !code;
    if (code && !fence) return [line, "text-emerald-200"];
    return [line, COLOURS.find(([re]) => re.test(line))?.[1] || ""];
  });
}

/** A textarea with see-through text over the same text in colour. Both share one grid cell, so they scroll together. */
function TextBox({ label, text, onChange }: { label: string; text: string; onChange: (v: string) => void }) {
  const same = "col-start-1 row-start-1 m-0 px-5 pb-6 font-mono text-base leading-6 whitespace-pre sm:text-sm sm:leading-6";
  return (
    <div className="grid h-72 min-h-0 overflow-auto lg:h-auto lg:flex-1">
      <pre aria-hidden="true" className={same}>
        {colourLines(text).map(([line, colour], i) => (
          <span key={i} className={`block min-h-[24px] motion-safe:animate-[front-line-in_.4s_cubic-bezier(.22,1,.36,1)_both] ${colour}`} style={{ animationDelay: `${Math.min(i, 24) * 25}ms` } as CSSProperties}>{line}</span>
        ))}
      </pre>
      <textarea aria-label={label} value={text} maxLength={6000} onChange={(e) => onChange(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off"
        className={`${same} resize-none overflow-hidden bg-transparent text-transparent caret-white outline-none selection:bg-white/25`} />
    </div>
  );
}
