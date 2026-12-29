import { ArrowUpRight, Braces, Database, FileText, GitCommitHorizontal, Network, Presentation } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GitHubIcon } from "@/components/brand";

const FILES = [
  { path: "docs/checkout.md", icon: FileText, field: "bg-docs-field text-zinc-950", saves: ["Explain refunds", "Add the runbook"], text: ["# Checkout", "", "The shop asks the API,", "the API asks the bank."] },
  { path: "talks/launch.md", icon: Presentation, field: "bg-slides-field text-white", saves: ["New closing slide", "Shorter intro"], text: ["# Launch day", "", "---", "", "## What changes"] },
  { path: "arch/system.md", icon: Network, field: "bg-arch-field text-white", saves: ["Add a queue", "Rename the cache"], text: ["```md2arch", "shop -> api", "api -> db", "api -> queue", "```"] },
  { path: "db/shop.dbml", icon: Database, field: "bg-db-field text-white", saves: ["Say why refunds exist", "Add a column"], text: ["Table refunds {", "  id bigint [pk]", "  Note: 'Money that went back.'", "}"] },
  { path: "api/openapi.yaml", icon: Braces, field: "bg-api-field text-white", saves: ["Add an endpoint", "Explain the errors"], text: ["paths:", "  /orders:", "    get:", "      summary: List your orders"] },
];
const SOURCES = [["md2docs", "md2Docs"], ["md2slides", "md2-slides"], ["md2arch", "md2arcch"], ["md2db", "md2db"], ["md2api", "md2api"], ["md2video", "md2video"], ["md2image", "md2image"]];
const EVERY = 1800;

/** Work goes into the repository, one save after the other. Switched off, everything is still there. */
export function Yours() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(true);
  const [inSight, setInSight] = useState(false);
  const [saves, setSaves] = useState(0);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { rootMargin: "-25% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!on || !inSight || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setSaves(saves + 1), EVERY);
    return () => clearTimeout(timer);
  }, [on, inSight, saves]);
  const now = saves % FILES.length;
  const file = FILES[now];
  return (
    <>
      <div ref={box} className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1.25fr)] lg:gap-0">
        <div className={`flex min-w-0 flex-col rounded-2xl p-5 transition-colors duration-500 sm:p-7 ${on ? file.field : "border border-dashed bg-transparent text-foreground"}`}>
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-xl font-bold">Md2Magic</span>
            <button type="button" role="switch" aria-checked={on} aria-label="Md2Magic" onClick={() => setOn(!on)} className="flex h-11 items-center gap-3 rounded-lg px-1 font-medium outline-none focus-visible:ring-3 focus-visible:ring-current">
              <span aria-hidden className="w-7 text-right">{on ? "On" : "Off"}</span>
              <span aria-hidden className={`flex h-8 w-14 rounded-full p-1 transition-colors duration-300 ${on ? "bg-zinc-950" : "bg-zinc-500"}`}><span className={`size-6 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none ${on ? "translate-x-6" : ""}`} /></span>
            </button>
          </div>
          <div className="my-auto grid min-h-52 place-items-center py-6">
            {on ? <file.icon key={saves} aria-hidden strokeWidth={1.25} className={`size-32 sm:size-40 ${saves ? "animate-in zoom-in-75 fade-in-0 duration-500 motion-reduce:animate-none" : ""}`} /> : <p className="animate-in text-center font-display text-3xl font-extrabold tracking-tight text-balance fade-in-0 duration-500 motion-reduce:animate-none sm:text-4xl">Gone. And your files?</p>}
          </div>
          <p className="text-sm">{on ? "It opens the files, and saves them as commits." : "They are where they always were."}</p>
        </div>

        <div aria-hidden className="relative h-10 lg:h-auto">
          <span className={`absolute top-0 left-1/2 h-full border-l-2 border-dashed transition-opacity duration-500 lg:top-1/2 lg:left-0 lg:h-0 lg:w-full lg:border-t-2 lg:border-l-0 ${on ? "border-foreground/40" : "opacity-0"}`} />
          {on && saves > 0 && <span key={saves} className="save absolute grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><GitCommitHorizontal className="size-5" /></span>}
        </div>

        <figure aria-label="Your repository on GitHub" className="min-w-0 rounded-2xl border bg-card p-5 sm:p-7">
          <figcaption className="flex items-center gap-2.5 text-lg font-semibold"><GitHubIcon /> your-name/your-repo</figcaption>
          <ul className="mt-5 divide-y rounded-xl border">
            {FILES.map((f, i) => {
              // How often this file has been saved so far.
              const times = Math.floor((saves + FILES.length - i) / FILES.length) - (i === 0 ? 1 : 0);
              const fresh = on && saves > 0 && i === now;
              return (
                <li key={f.path} className={`flex items-center gap-3 px-4 py-3.5 transition-colors duration-500 ${fresh ? "bg-muted" : ""}`}>
                  <f.icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="truncate font-mono text-sm">{f.path}</span>
                  <span key={times} className={`ml-auto truncate text-sm text-muted-foreground max-sm:hidden ${fresh ? "animate-in fade-in-0 slide-in-from-left-4 duration-500 motion-reduce:animate-none" : ""}`}>{f.saves[times % 2]}</span>
                </li>
              );
            })}
          </ul>
          <pre aria-label={`The text of ${file.path}`} className="mt-3 h-38 overflow-hidden rounded-xl bg-zinc-950 p-4 font-mono text-[13px] leading-6 text-zinc-200">{file.text.join("\n")}</pre>
        </figure>
      </div>

      <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-3">
        <div>
          <dt className="text-xl font-semibold tracking-tight">Plain text</dt>
          <dd className="mt-2 leading-relaxed text-muted-foreground">Every editor opens it, and GitHub shows it. There is nothing to export.</dd>
        </div>
        <div>
          <dt className="text-xl font-semibold tracking-tight">No copy with us</dt>
          <dd className="mt-2 leading-relaxed text-muted-foreground">History, access and backups are those of your repository. Only a page you share is stored here, encrypted, until its link ends.</dd>
        </div>
        <div>
          <dt className="text-xl font-semibold tracking-tight">Open source</dt>
          <dd className="mt-2 leading-relaxed text-muted-foreground">All apps have the MIT licence, so you can run them yourself.</dd>
          <dd className="mt-2 flex flex-wrap gap-x-5">{SOURCES.map(([name, repo]) => <a key={repo} href={`https://github.com/moovendhan-v/${repo}`} className="flex min-h-11 items-center gap-1 rounded font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">{name} <ArrowUpRight className="size-4" aria-hidden /></a>)}</dd>
        </div>
      </dl>
    </>
  );
}
