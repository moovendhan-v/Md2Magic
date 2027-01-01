import { useId, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, Plus } from "lucide-react";
import { STARTERS, starterText } from "@/lib/starters";
import { TEMPLATES } from "@/lib/templates";
import { GitHubLink, SmoothToggle } from "@/components/front/page-buttons";
import { useSmooth } from "@/lib/smooth";
import { AppSwitcher } from "./AppSwitcher";
import { AI, AI_PROMPT, AI_RESULT, DEMOS, DOCS, FAQ, FEATURES, LOOKS, LOOK_TEXT, PAINS, REPO, STEPS, VSCODE } from "./front/content";
import { Demo } from "./front/demo";
import { DiagramStyles } from "./front/diagram-styles";
import { DocPage } from "./front/doc-page";
import { FIELD, FOCUS, Heading, MAIN_BUTTON, Section, SIDE_BUTTON, WIDE } from "./front/parts";
import { Tour } from "./front/tour";
import { STOPS } from "./front/tour-stops";

/** What every page outside of the app has. */
export function Frame({ onStart, children }: { onStart: () => void; children: ReactNode }) {
  useSmooth();
  return (
    <div className="front-page min-h-[100dvh] bg-zinc-950 font-sans text-base text-zinc-50 selection:bg-amber-300 selection:text-zinc-950">
      <Nav onStart={onStart} />
      {children}
      <Footer />
    </div>
  );
}

/** The front page. It has the look of all Md2Magic sites. `onLaunchEditor` opens the app, with a text if it gets one. */
export default function LandingPage({ onLaunchEditor }: { onLaunchEditor: (text?: string) => void }) {
  const start = () => onLaunchEditor();
  return (
    <Frame onStart={start}>
      <main>
        <section className={`${WIDE} grid gap-6 pb-10 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12 lg:pb-14`}>
          <h1 className="display text-balance text-[9vw] sm:text-[clamp(2.4rem,5.6vw,4.6rem)] !leading-[1.03]">Write Markdown. Send documents.</h1>
          <div>
            <p className="text-lg leading-relaxed text-zinc-400">Plain text in your repository becomes a designed Word or PDF file, with diagrams, tables and your own look.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={start} className={MAIN_BUTTON}>Start writing</button>
              <a href={VSCODE} className={SIDE_BUTTON}>Get it for VS Code</a>
            </div>
          </div>
        </section>
        <Demo onOpen={onLaunchEditor} />
        <Pains />
        <How />
        <Looks />
        <DiagramStyles onOpen={onLaunchEditor} />
        <Starters onOpen={onLaunchEditor} />
        <YourAi />
        <Section id="features" title="Made for documents people read" text="Small things that a finished document needs, each written as a line of text.">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([name, text]) => (
              <div key={name} className="border-t border-zinc-800 py-6">
                <dt className="text-lg font-semibold">{name}</dt>
                <dd className="mt-1.5 leading-relaxed text-zinc-400">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <VsCode />
        <section id="faq" className={`${WIDE} grid scroll-mt-4 gap-8 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12`}>
          <h2 className="display text-balance text-3xl sm:text-4xl">Good to know</h2>
          <div className="divide-y divide-zinc-800 border-y border-zinc-800">{FAQ.map(([q, a]) => <Question key={q} title={q} text={a} />)}</div>
        </section>
        <section className={`${WIDE} flex flex-wrap items-center justify-between gap-6 py-20 sm:py-28`}>
          <Heading>Your next document is a text file</Heading>
          <button type="button" onClick={start} className={MAIN_BUTTON}>Start writing</button>
        </section>
      </main>
      <Tour here="md2docs" stops={STOPS}><button type="button" onClick={start} className={MAIN_BUTTON}>Start writing</button></Tour>
    </Frame>
  );
}

const Name = () => (
  <span className="flex items-center gap-2.5">
    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f5a81c] text-zinc-950"><FileText className="h-4 w-4" /></span>
    <span className="display text-[17px]">md2docs</span>
  </span>
);

function Nav({ onStart }: { onStart: () => void }) {
  const links = [["/#how", "How it works"], ["/#designs", "Designs"], ["/#ai", "Your AI"], ["/#vscode", "VS Code"], [DOCS, "Documentation"], ["/about", "About"]];
  return (
    <nav aria-label="Main" className="absolute inset-x-0 top-0 z-30">
      <div className="flex h-14 items-center gap-1.5 px-3">
        {/* The menu has the dark colours of this page. */}
        <span className="dark"><AppSwitcher /></span>
        <a href="/" aria-label="md2docs home" className={`rounded-md ${FOCUS}`}><Name /></a>
        <div className="ml-6 flex gap-6 text-sm text-zinc-400 max-lg:hidden">
          {links.map(([href, name]) => <a key={href} href={href} className={`rounded hover:text-zinc-50 ${FOCUS}`}>{name}</a>)}
        </div>
        <div className="flex-1" />
        <SmoothToggle />
        <GitHubLink href={REPO} name="md2docs" />
        <button type="button" onClick={onStart} className={`flex h-10 items-center rounded-lg border border-zinc-800 px-4 text-sm font-medium hover:bg-zinc-900 ${FOCUS}`}>Open app</button>
      </div>
    </nav>
  );
}

const PAPER = "rounded-lg shadow-lg shadow-black/30";
const DIAGRAM = DEMOS[0].md.split("\n").slice(0, 5).join("\n") + "\n" + DEMOS[0].md.slice(DEMOS[0].md.indexOf("```arch"), DEMOS[0].md.indexOf("::: steps"));
const COMMITS = [["9f2c1ab", "Add the new prices", "today"], ["41d07e8", "Shorter summary", "Tue"], ["c3b8f10", "Version for the client", "12 May"]];
const PICTURES = {
  word: (
    <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)] items-center gap-4">
      <pre className="overflow-hidden rounded-lg bg-zinc-950 p-4 font-mono text-[13px] leading-6 text-zinc-200">{"## By region\n\n| Region | Orders |\n| --- | ---: |\n| North | 4,210 |\n| South | 3,180 |"}</pre>
      <div className={`overflow-hidden bg-white text-zinc-900 ${PAPER}`}>
        <div className="bg-[#185abd] px-3 py-1.5 text-xs font-medium text-white">report.docx</div>
        <div className="p-3 font-serif text-sm sm:p-4">
          <p className="mb-2 text-lg font-bold text-[#7c2d12]">By region</p>
          {[["Region", "Orders"], ["North", "4,210"], ["South", "3,180"]].map(([a, b], i) => <p key={a} className={`flex justify-between border-b border-[#e7d8c9] py-1 ${i ? "" : "font-bold text-[#7c2d12]"}`}><span>{a}</span><span>{b}</span></p>)}
        </div>
      </div>
    </div>
  ),
  git: (
    <ul className="overflow-hidden rounded-lg bg-white text-[13px] text-zinc-900">
      {COMMITS.map(([id, what, when], i) => (
        <li key={id} className={`flex items-center gap-3 px-4 py-3.5 ${i === 2 ? "bg-amber-100" : ""}`}>
          <span className="font-mono text-[#8f4a00]">{id}</span> <span className="min-w-0 flex-1 truncate font-medium">{what}</span> <span className="text-zinc-600">{when}</span>
        </li>
      ))}
    </ul>
  ),
  diagram: <div className="overflow-hidden rounded-lg"><div className="-mb-[41%]"><DocPage text={DIAGRAM} /></div></div>,
  brand: (
    <div className="grid grid-cols-3 gap-3">
      {["forest", "crimson", "corporate"].map((t) => <div key={t} className={`aspect-[6/7] overflow-hidden ${PAPER}`}><DocPage text={LOOK_TEXT} template={t} /></div>)}
    </div>
  ),
};

function Pains() {
  return (
    <section id="why" className={`${WIDE} scroll-mt-4 pt-20 sm:pt-28`}>
      <Heading className="max-w-4xl">Nobody wants to format the same document twice</Heading>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {PAINS.map((p, i) => {
          const field = i === 0 || i === 3;
          return (
            <article key={p.id} className={`flex min-w-0 flex-col gap-8 rounded-2xl p-6 sm:p-8 ${field ? FIELD : "border border-zinc-800"}`}>
              <div aria-hidden="true" className="grid flex-1 content-center lg:px-8">{PICTURES[p.id]}</div>
              <div>
                <p className={`line-through ${field ? "text-zinc-950/80" : "text-zinc-400"}`}>{p.pain}</p>
                <h3 className="display mt-1 text-balance text-2xl">{p.fix}</h3>
                <p className={`mt-2 leading-relaxed ${field ? "" : "text-zinc-400"}`}>{p.detail}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function How() {
  return (
    <Section id="how" title="One file, from draft to client" text="No export folder and no second copy. The Markdown in your repository is the document.">
      <ol className="grid gap-10 lg:grid-cols-3 lg:gap-8">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col border-t border-zinc-800 pt-6">
            <span aria-hidden="true" className="display text-3xl text-[#f5a81c]">{i + 1}</span>
            <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
            <p className="mb-5 mt-1.5 flex-1 leading-relaxed text-zinc-400">{s.text}</p>
            <pre className="min-h-[8.5rem] overflow-x-auto rounded-xl bg-zinc-900 p-5 font-mono text-sm leading-6 text-zinc-300">{s.code}</pre>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Looks() {
  return (
    <Section id="designs" title={`One word changes the design`} text={`There are ${Object.keys(TEMPLATES).length} built-in designs. Move things around in the designer, or take over the look of a Word file you already have.`}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
        {LOOKS.map((t) => (
          <figure key={t} className="min-w-0">
            <div aria-hidden="true" className="aspect-[5/4] overflow-hidden rounded-lg bg-white"><DocPage text={LOOK_TEXT} template={t} /></div>
            <figcaption className="mt-3 font-mono text-[13px] text-zinc-400">template: <span className="text-zinc-50">{t}</span></figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function Starters({ onOpen }: { onOpen: (text: string) => void }) {
  return (
    <section id="templates" className={`mt-20 scroll-mt-4 sm:mt-28 ${FIELD}`}>
      <div className={`${WIDE} py-14 sm:py-20`}>
        <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
          <Heading>Start from a finished one</Heading>
          <p className="text-lg leading-relaxed">Open a document that is already good, and put your own words in. You need no account for it.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {STARTERS.map((s) => (
            <button key={s.id} type="button" onClick={() => starterText(s.id).then(onOpen, (err) => alert(err.message))}
              className="group flex min-w-0 flex-col overflow-hidden rounded-xl bg-zinc-950 px-4 pt-4 text-left text-white outline-none focus-visible:ring-[3px] focus-visible:ring-white max-sm:last:hidden">
              <span className="font-semibold">{s.name}</span>
              <span className="mb-4 text-sm text-zinc-400">{s.about}</span>
              <img src={`/examples/${s.id}.webp`} alt="" loading="lazy" className="mt-auto w-full translate-y-1.5 rounded-t bg-white transition-transform duration-200 group-hover:translate-y-0 motion-reduce:transform-none" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function YourAi() {
  const [way, setWay] = useState(AI[0]);
  return (
    <Section id="ai" title="Let your AI write it" text="An assistant writes the Markdown, and md2docs makes the document. It can use every block and diagram on this page.">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`flex min-w-0 flex-col gap-5 overflow-hidden rounded-2xl px-5 pt-5 sm:px-8 sm:pt-8 ${FIELD}`}>
          <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-3 font-medium">{AI_PROMPT}</p>
          <div role="img" aria-label="The runbook as a finished page" className="aspect-[6/5] overflow-hidden rounded-t-xl lg:mr-10"><DocPage text={AI_RESULT} /></div>
        </div>
        <div className="flex min-w-0 flex-col rounded-2xl border border-zinc-800 p-5 sm:p-8">
          <div role="group" aria-label="How to connect" className="flex gap-1 rounded-xl border border-zinc-800 p-1">
            {AI.map((w) => <button key={w.id} type="button" aria-pressed={w === way} onClick={() => setWay(w)} className={`min-h-[40px] flex-1 rounded-lg px-3 text-sm font-medium ${FOCUS} ${w === way ? "bg-zinc-50 text-zinc-950" : "text-zinc-400 hover:text-zinc-50"}`}>{w.name}</button>)}
          </div>
          <p className="mt-5 leading-relaxed text-zinc-400">{way.about}</p>
          <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-lg bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed text-zinc-200 [overflow-wrap:anywhere]">{way.code}</pre>
          <CopyButton key={way.id} text={way.code} />
        </div>
      </div>
    </Section>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <button type="button" onClick={copy} className={`mt-4 flex h-11 items-center gap-2 self-start rounded-lg bg-zinc-50 px-5 font-medium text-zinc-950 hover:bg-zinc-200 ${FOCUS}`}>
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function VsCode() {
  return (
    <Section id="vscode" title="Pages next to your code" text="The same pages, designs and exports as on the web, in VS Code. It works offline and without an account.">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <div aria-hidden="true" className="grid overflow-hidden rounded-2xl border border-zinc-800 sm:grid-cols-2">
          <pre className="overflow-hidden bg-zinc-900 p-6 font-mono text-[13px] leading-6 text-zinc-300 max-sm:hidden">{DEMOS[1].md.split("\n").slice(3, 21).join("\n")}</pre>
          <div className="min-w-0 bg-zinc-800 px-6 pt-6"><div className="aspect-[4/5] w-full sm:h-full sm:max-h-[26rem] overflow-hidden rounded-t-lg"><DocPage text={DEMOS[1].md} /></div></div>
        </div>
        <div>
          <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
            {["Preview beside the file", "Save as Word, PDF or HTML with a right-click", "Your team's design from the project folder"].map((t) => <li key={t} className="py-4 font-medium">{t}</li>)}
          </ul>
          <a href={VSCODE} className={`${MAIN_BUTTON} mt-6`}>Install in VS Code <ArrowUpRight className="h-4 w-4" /></a>
          <p className="mt-6 text-zinc-400">In a terminal:</p>
          <code className="mt-2 block rounded-lg bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed text-zinc-200 [overflow-wrap:anywhere]">npx -y @cybertechmind/md2magic-docs report.md -o report.docx</code>
        </div>
      </div>
    </Section>
  );
}

/** Opens smoothly in every browser, which <details> does not. */
export function Question({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`flex w-full items-center justify-between gap-4 rounded py-5 text-left text-lg font-medium ${FOCUS}`}>
          {title} <Plus className={`h-5 w-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-45" : "text-zinc-400"}`} />
        </button>
      </h3>
      <div id={id} className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
        <div className="overflow-hidden"><p className="max-w-2xl pb-6 leading-relaxed text-zinc-400">{text}</p></div>
      </div>
    </div>
  );
}

function Footer() {
  const own = [["/markdown-to-word", "Markdown to Word"], ["/markdown-to-pdf", "Markdown to PDF"], ["/about", "About"], ["https://youtu.be/2PVrCLR6hVQ", "Watch the film"], [DOCS, "Documentation"], ["/llms-full.txt", "Syntax reference"], ["https://md2magic.cybertechmind.com/docs/command-line", "GitHub Action"], [VSCODE, "VS Code"], [REPO, "GitHub"], ["https://github.com/moovendhan-v/Md2Magic/issues/new/choose", "Give feedback"]];
  const suite = [["https://md2magic.cybertechmind.com", "Md2Magic"], ["https://md2slides.cybertechmind.com", "md2slides"], ["https://md2arch.cybertechmind.com", "md2arch"], ["https://md2db.cybertechmind.com", "md2db"], ["https://md2api.cybertechmind.com", "md2api"], ["https://md2video.cybertechmind.com", "md2video"], ["https://md2image.cybertechmind.com", "md2image"]];
  return (
    <footer className="border-t border-zinc-800">
      <div className={`${WIDE} flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-8 text-sm text-zinc-400`}>
        <div className="space-y-2">
          <span className="text-zinc-50"><Name /></span>
          <p>Built by <a href="https://profile.cybertechmind.com" className="text-zinc-50 underline underline-offset-4">Moovendhan V</a></p>
        </div>
        <div className="min-w-0 space-y-1 lg:max-w-[75%]">
          {[["md2docs", own], ["Md2Magic apps", suite]].map(([name, links]) => (
            <nav key={name as string} aria-label={name as string} className="flex flex-wrap gap-x-6 lg:justify-end">
              {(links as string[][]).map(([href, text]) => <a key={href} href={href} className={`rounded py-2 hover:text-zinc-50 ${FOCUS}`}>{text}</a>)}
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
