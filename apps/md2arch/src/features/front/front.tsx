import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppSwitcher } from "@/components/shell/app-switcher";
import { Logo } from "@/components/shell/logo";
import { DEMOS, DOCS, FAQ, FEATURES, PAINS, REPO, VSCODE } from "./content";
import { Demo } from "./demo";
import { DISPLAY, FOCUS, Heading, MAIN_BUTTON, Section, SIDE_BUTTON, WIDE } from "./parts";
import { Player } from "./player";
import { Shelves } from "./shelves";
import { GitHubLink, SmoothToggle } from "./page-buttons";
import { Smooth } from "./smooth";
import { Styles } from "./styles";
import { Drawn, IconWall, Question, YourAi } from "./small";
import { Tour } from "./tour";
import { STOPS } from "./tour-stops";

/** What every page outside of the app has. */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50 [--font-mono:'Geist_Mono_Variable',ui-monospace,monospace] [font-family:'Geist_Variable',ui-sans-serif,system-ui,sans-serif] selection:bg-violet-400 selection:text-zinc-950">
      <Smooth />
      <Nav />
      {children}
      <Footer />
    </div>
  );
}

/** The front page. It has the look of all Md2Magic sites. The app is at /app. */
export function Front() {
  return (
    <Frame>
      <main>
        <section className={`${WIDE} grid gap-6 pt-24 pb-10 sm:pt-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12 lg:pb-14`}>
          <h1 className={`${DISPLAY} text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[1.03] tracking-[-0.022em]`}>Write the arrows. Get the diagram.</h1>
          <div>
            <p className="text-lg leading-relaxed text-zinc-400">A few lines of text become an architecture diagram. Drag it, play it step by step, and keep it next to your code.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/app" className={MAIN_BUTTON}>Draw a diagram</Link>
              <a href={VSCODE} className={SIDE_BUTTON}>Get it for VS Code</a>
            </div>
          </div>
        </section>
        <Demo />
        <Section id="play" title="A diagram that explains itself" text="Press play in a meeting, or send the link. People see what happens first, what happens next, and what happens when something fails.">
          <Player />
        </Section>
        <Section id="styles" title="One diagram, ten styles" text="A proposal, a talk and a runbook should not look the same. Choose a style, or let your AI choose one that fits. It is one line in the text.">
          <Styles />
        </Section>
        <Pains />
        <Shelves />
        <Section id="ai" title="Your AI draws, you decide" text="Agents see the diagram that is open in your browser and propose changes on it. Nothing is changed before you accept it.">
          <YourAi />
        </Section>
        <Section id="features" title="From sketch to repository" text="What you need between the first idea and the page that your team reads.">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([name, text]) => (
              <div key={name} className="border-t border-zinc-800 py-6">
                <dt className="text-lg font-semibold">{name}</dt>
                <dd className="mt-1.5 leading-relaxed text-zinc-400">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <Section id="vscode" title="In the file you are already in" text="The VS Code extension draws the diagrams beside your Markdown and presents them. You need no account.">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
            <div aria-hidden className="grid overflow-hidden rounded-2xl border border-zinc-800 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <pre className="overflow-hidden bg-zinc-900 p-6 font-mono text-[13px] leading-6 text-zinc-300 max-sm:hidden">{`# How we release\n\nEvery push is tested.\n\n\`\`\`md2arch\n${DEMOS[1].source.trim()}\n\`\`\``}</pre>
              <Drawn source={DEMOS[1].source} className="min-h-64 bg-white p-6" />
            </div>
            <div>
              <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
                {["Drawn beside the file as you type", "Steps and live traffic in the editor", "Also in the Markdown preview"].map((t) => <li key={t} className="py-4 font-medium">{t}</li>)}
              </ul>
              <a href={VSCODE} className={`${MAIN_BUTTON} mt-6`}>Install in VS Code <ArrowUpRight className="size-4" /></a>
            </div>
          </div>
        </Section>
        <section id="faq" className={`${WIDE} grid scroll-mt-4 gap-8 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12`}>
          <h2 className={`${DISPLAY} text-3xl sm:text-4xl`}>Good to know</h2>
          <div className="divide-y divide-zinc-800 border-y border-zinc-800">{FAQ.map(([q, a]) => <Question key={q} title={q} text={a} />)}</div>
        </section>
        <section className={`${WIDE} flex flex-wrap items-center justify-between gap-6 py-20 sm:py-28`}>
          <Heading>Your system, in ten lines</Heading>
          <Link href="/app" className={MAIN_BUTTON}>Draw a diagram</Link>
        </section>
      </main>
      <Tour here="md2arch" stops={STOPS}><Link href="/app" className={MAIN_BUTTON}>Draw a diagram</Link></Tour>
    </Frame>
  );
}

const Name = () => <span className="flex items-center gap-2.5 text-zinc-50"><Logo /><span className="font-display text-[17px] font-extrabold tracking-tight">md2arch</span></span>;

function Nav() {
  const links = [["/#play", "Play it"], ["/#styles", "Styles"], ["/#samples", "Samples"], ["/#ai", "Your AI"], ["/#vscode", "VS Code"], [DOCS, "Documentation"], ["/about", "About"]];
  return (
    <nav aria-label="Main" className="absolute inset-x-0 top-0 z-30">
      <div className="flex h-14 items-center gap-1.5 px-3">
        <AppSwitcher />
        <Link href="/" aria-label="md2arch home" className={`rounded-md ${FOCUS}`}><Name /></Link>
        <div className="ml-6 flex gap-6 text-sm text-zinc-400 max-lg:hidden">{links.map(([href, name]) => <a key={href} href={href} className={`rounded hover:text-zinc-50 ${FOCUS}`}>{name}</a>)}</div>
        <div className="flex-1" />
        <SmoothToggle />
        <GitHubLink href={REPO} name="md2arch" />
        <Link href="/app" className={`flex h-10 items-center rounded-lg border border-zinc-800 px-4 text-sm font-medium hover:bg-zinc-900 ${FOCUS}`}>Open app</Link>
      </div>
    </nav>
  );
}

const CHANGE: [string, string][] = [[" ", "api -> db"], ["-", "api -> mail : Paid"], ["+", "api --> bus : Paid"], ["+", "bus --> mail"]];
const FROM = ["main.tf", "k8s/api.yaml", "compose.yml", "schema.prisma", ".github/workflows"];
const PICTURES: Record<(typeof PAINS)[number]["id"], ReactNode> = {
  place: <Drawn source={DEMOS[0].source} className="h-52 rounded-lg bg-white p-3" />,
  old: (
    <div className="overflow-hidden rounded-lg bg-white text-zinc-900">
      <p className="border-b border-zinc-200 px-4 py-2.5 text-sm font-medium">docs/architecture/orders.md</p>
      <div className="py-2 font-mono text-[13px] leading-7">{CHANGE.map(([sign, line]) => <p key={line} className={`px-4 whitespace-pre ${sign === "+" ? "bg-green-100" : sign === "-" ? "bg-red-100" : ""}`}>{sign} {line}</p>)}</div>
    </div>
  ),
  icons: <IconWall className="min-h-44" />,
  code: (
    <ul className="grid gap-2 font-mono text-sm lg:grid-cols-2">
      {FROM.map((f, i) => <li key={f} className={`rounded-lg px-4 py-3 ${i === 0 ? "bg-zinc-950 lg:col-span-2" : "bg-white/15"}`}>{f}</li>)}
    </ul>
  ),
};

function Pains() {
  return (
    <section id="why" className={`${WIDE} scroll-mt-4 pt-20 sm:pt-28`}>
      <Heading className="max-w-4xl">Drawing it should be the easy part</Heading>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {PAINS.map((p, i) => {
          const field = i === 0 || i === 3;
          return (
            <article key={p.id} className={`flex min-w-0 flex-col gap-8 rounded-2xl p-6 sm:p-8 ${field ? "bg-arch-field text-white" : "border border-zinc-800"}`}>
              <div aria-hidden className="grid flex-1 content-center lg:px-8">{PICTURES[p.id]}</div>
              <div>
                <p className={`line-through ${field ? "text-white/85" : "text-zinc-400"}`}>{p.pain}</p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-balance">{p.fix}</h3>
                <p className={`mt-2 leading-relaxed ${field ? "" : "text-zinc-400"}`}>{p.detail}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Footer() {
  const own = [["https://youtu.be/2PVrCLR6hVQ", "Watch the film"], [DOCS, "Documentation"], ["/llms-full.txt", "Syntax reference"], ["/icons.txt", "Icon names"], [`${REPO}/tree/main/packages/mcp`, "MCP server"], ["/utcp.json", "UTCP tools"], [VSCODE, "VS Code"], [REPO, "GitHub"], ["https://github.com/moovendhan-v/Md2Magic/issues/new/choose", "Give feedback"]];
  const suite = [["https://md2magic.cybertechmind.com", "Md2Magic"], ["https://md2docs.cybertechmind.com", "md2docs"], ["https://md2slides.cybertechmind.com", "md2slides"], ["https://md2db.cybertechmind.com", "md2db"], ["https://md2api.cybertechmind.com", "md2api"], ["https://md2video.cybertechmind.com", "md2video"], ["https://md2image.cybertechmind.com", "md2image"]];
  return (
    <footer className="border-t border-zinc-800">
      <div className={`${WIDE} flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-8 text-sm text-zinc-400`}>
        <div className="space-y-2">
          <Name />
          <p>Built by <a href="/about" className="text-zinc-50 underline underline-offset-4">Moovendhan V</a></p>
        </div>
        <div className="space-y-1">
          {([["md2arch", own], ["Md2Magic apps", suite]] as const).map(([name, links]) => (
            <nav key={name} aria-label={name} className="flex flex-wrap gap-x-6 lg:justify-end">{links.map(([href, text]) => <a key={href} href={href} className={`rounded py-2 hover:text-zinc-50 ${FOCUS}`}>{text}</a>)}</nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
