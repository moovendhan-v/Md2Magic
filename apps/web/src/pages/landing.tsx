import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play, Plus } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { AppSwitcher } from "@/components/app-switcher";
import { GitHubIcon, Logo } from "@/components/brand";
import { WhatsNew } from "@/components/whats-new";
import { WhyTables } from "@/components/why-tables";
import { Yours } from "@/components/yours";
import { Board } from "@/components/board";
import { Film } from "@/components/film";
import { Intro } from "@/components/intro";
import { Learn } from "@/components/learn";
import { Pains } from "@/components/pains";
import { SiteTour } from "@/components/site-tour";
import { TaskFlow } from "@/components/taskflow";
import { Playground } from "@/components/playground";
import { Together } from "@/components/together";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { meQuery, productsQuery } from "@/lib/api";
import { PRODUCTS, SITES, TASKFLOW, type SuiteId } from "@/lib/products";

const STEPS = [
  ["Write it, or let an AI write it", "Plain Markdown in your repository. Your AI tool learns the format from one text file, llms.txt."],
  ["Open it", "The file becomes one page: its text, slides, diagrams and databases, topic by topic."],
  ["Present it", "Slides with notes and a phone remote, diagrams step by step or with live traffic."],
  ["Share it", "One link, with a password if you like. People need no account to read, listen and present."],
];

const SHOWS = [
  { src: "/_md2magic/shots/steps.webp", alt: "A diagram of a notification system. The camera is close to one step, and a list beside it shows what is said in each.", title: "A diagram that walks you through", text: "Auto zoom goes to where each step happens. The list beside it shows every word that is said, and a click plays a step again." },
  { src: "/_md2magic/shots/file.webp", alt: "A file with its topics on the left, and text and a diagram on the canvas.", title: "Text, slides and diagrams on one page", text: "Topics on the left, the whole story on the right. Press Take a tour, and it is read aloud from top to end." },
];

const PROMISES = [
  ["Your token stays safe", "Your GitHub access stays encrypted on the server. It never reaches your browser."],
  ["The voice stays with you", "Speech is made on your own computer. The text that is read aloud is not sent anywhere."],
];

const QUESTIONS: [string, ReactNode][] = [
  ["Do I have to learn a new language?", <>If you know Markdown, you know most of it. Slides are headings and lists, and a diagram is lines such as <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">api -&gt; db</code>. Each app has an editor that shows the result while you type.</>],
  ["What can people with a shared link do?", "Read the file, take the tour, present its diagrams and slides, and look into its databases. They can't change anything or see the rest of your repository. You can end a link at any time."],
  ["Does it work with my AI tool?", "Yes. ChatGPT, Claude, Codex and others can read the format from llms.txt. With the skill they also give you a link to a finished page. For tools that call other tools there is one MCP server that reaches all apps, databases and APIs too, and the same for UTCP."],
  ["What happens to my files if I stop using it?", "Nothing. They are Markdown files in your repository, and GitHub shows their text like that of any other."],
];

export function Landing() {
  const signedIn = !!useQuery(meQuery).data?.user;
  const products = useQuery(productsQuery).data;
  const linkTo = (id: SuiteId) => {
    const site = SITES.find((s) => s.info.id === id);
    if (site) return site.see;
    const p = products?.find((s) => s.id === id);
    return signedIn ? p?.startUrl : p?.url;
  };
  const start = (className?: string) => (
    <Button size="lg" className={className} asChild>
      {signedIn ? <Link to="/dashboard">Open dashboard <ArrowRight /></Link> : <Link to="/login"><GitHubIcon /> Sign in with GitHub</Link>}
    </Button>
  );

  return (
    <>
      <header className="flex h-14 items-center gap-1.5 px-3">
        <AppSwitcher />
        <Logo />
        <nav aria-label="Page" className="ml-6 flex gap-6 text-sm text-muted-foreground max-lg:hidden">
          <a href="#why" className="hover:text-foreground">Why</a>
          <a href="#learn" className="hover:text-foreground">Learn with AI</a>
          <a href="#databases" className="hover:text-foreground max-xl:hidden">Databases</a>
          <a href="#new" className="hover:text-foreground max-xl:hidden">APIs</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#yours" className="hover:text-foreground">No lock-in</a>
          <a href="#apps" className="hover:text-foreground">Apps</a>
          <a href="#tasks" className="hover:text-foreground max-xl:hidden">Tasks</a>
          <Link to="/docs" className="hover:text-foreground">Documentation</Link>
          <Link to="/about" className="hover:text-foreground max-xl:hidden">About</Link>
        </nav>
        <span className="flex-1" />
        <ThemeToggle />
        <Button variant="ghost" size="icon" className="max-sm:hidden md:size-10 md:[&_svg]:size-5" asChild><a href="https://github.com/moovendhan-v/Md2Magic" aria-label="Md2Magic on GitHub" title="Md2Magic on GitHub"><GitHubIcon className="size-5" /></a></Button>
        <Button variant="outline" className="h-10 px-4" asChild>{signedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}</Button>
      </header>

      <main>
        <section>
          <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-10 pb-10 sm:px-8 sm:pt-18 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12 lg:pb-14">
            <h1 className="font-display text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[1.03] font-extrabold tracking-[-0.022em] text-balance">
              Write plain text. Show everything.
            </h1>
            <div>
              <p className="text-lg leading-relaxed text-muted-foreground">Seven free apps turn files in your GitHub repository into documents, decks, diagrams, database and API docs, films and images.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {start("h-12 px-6 text-base")}
                <Button size="lg" variant="outline" className="h-12 px-6 text-base" asChild><a href="#film"><Play className="fill-current" /> Watch the film</a></Button>
              </div>
            </div>
          </div>
          <div id="playground"><Playground linkTo={linkTo} /></div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-8 sm:pt-28">
          <div id="film" className="mb-8 grid scroll-mt-6 gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">See all of it in one film</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Ask Claude Code for a page, take the tour, change a diagram, export the slides to PowerPoint, and see why every table exists.</p>
          </div>
          <Intro />
        </section>

        <section id="why" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <h2 className="max-w-4xl font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Explaining a system should not take three tools</h2>
          <Pains />
        </section>

        <section id="learn" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Ask your AI anything. Get a page that teaches it.</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">With the Md2Magic skill, your AI writes a lesson with diagrams and slides, and gives you a link. Open it, and let it be read to you.</p>
          </div>
          <Learn />
        </section>

        <section id="how" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">From a text file to a talk</h2>
          <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden className="font-display text-4xl font-extrabold text-muted-foreground/60 tabular-nums">{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-balance">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 space-y-14 sm:mt-20 sm:space-y-20">
            {SHOWS.map((s, i) => (
              <figure key={s.src} className={`grid items-center gap-6 lg:gap-12 ${i % 2 ? "lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]"}`}>
                <figcaption className={i % 2 ? "lg:order-last" : ""}>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-balance">{s.title}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{s.text}</p>
                </figcaption>
                <Film src={s.src.replace(".webp", ".mp4")} poster={s.src} alt={s.alt} />
              </figure>
            ))}
          </div>
        </section>

        <section id="together" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Draw it once, show it everywhere</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">A diagram you put into a deck or a document stays linked. Change it once, and watch both follow.</p>
          </div>
          <Together />
        </section>

        <section id="try" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Your turn: drag a system together</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Draw on the real canvas. What you draw is a diagram, a slide and a document at the same time.</p>
          </div>
          <Board />
          <p className="mt-6 text-muted-foreground">Is it running already? <a href="/view?from=code" className="text-foreground underline underline-offset-4">Draw it from Docker Compose, Kubernetes, Terraform or OpenAPI files</a>. They stay on your computer.</p>
        </section>

        <section id="databases" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Know why every table is there</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">md2db turns DBML or SQL into docs that people read. Click a table to see its reason, and a version to see what changed.</p>
          </div>
          <WhyTables />
        </section>

        <section id="new" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">The API changed. Your AI knows what to do.</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">md2api compares the versions of your OpenAPI file in Git. You see what to update and what you can use now, and your AI gets it as a plan.</p>
          </div>
          <WhatsNew />
        </section>

        <section id="apps" className="scroll-mt-4">
          <h2 className="mx-auto max-w-7xl px-4 pt-20 pb-10 font-display text-3xl font-extrabold tracking-tight text-balance sm:px-8 sm:pt-28 sm:text-5xl">Pick the app that fits the job</h2>
          <div className="grid lg:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article key={p.id} className={`flex flex-col px-4 py-10 sm:px-8 sm:py-14 xl:px-12 ${p.field}`}>
                <p.icon className="size-12" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-8 font-display text-3xl font-extrabold tracking-tight">{p.name}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed">{p.text}</p>
                <ul className="mt-7 mb-9 max-w-md divide-y divide-current/25 border-y border-current/25">
                  {p.points.map((t) => <li key={t} className="py-3">{t}</li>)}
                </ul>
                {linkTo(p.id) && (
                  <a href={linkTo(p.id)} className="mt-auto flex h-12 items-center gap-2 self-start rounded-lg bg-zinc-950 px-5 font-medium text-white outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-current">
                    Open {p.name} <ArrowRight className="size-4" aria-hidden />
                  </a>
                )}
              </article>
            ))}
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-4">
            {SITES.map(({ info, see, open }) => (
              <article key={info.id} className={`flex flex-col px-4 py-10 sm:px-8 sm:py-14 xl:px-12 ${info.field}`}>
                <info.icon className="size-12" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-8 font-display text-3xl font-extrabold tracking-tight">{info.name}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed">{info.text}</p>
                <ul className="mt-7 mb-9 max-w-md divide-y divide-current/25 border-y border-current/25">
                  {info.points.map((t) => <li key={t} className="py-3">{t}</li>)}
                </ul>
                <a href={see} className="mt-auto flex h-12 items-center gap-2 self-start rounded-lg bg-zinc-950 px-5 font-medium text-white outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-current">
                  {open} <ArrowRight className="size-4" aria-hidden />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="tasks" className="scroll-mt-4">
          <TaskFlow />
        </section>

        <section id="yours" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">No lock-in. Your GitHub is the database.</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Everything is a file in your own repository. Switch Md2Magic off and see what you lose.</p>
          </div>
          <Yours />
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {PROMISES.map(([title, text]) => (
              <div key={title}>
                <dt className="text-xl font-semibold tracking-tight">{title}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-20 grid gap-8 sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Good to know</h2>
            <div className="divide-y border-y">
              {QUESTIONS.map(([q, a]) => (
                <Question key={q} title={q}>{a}</Question>
              ))}
            </div>
          </div>
          <div className="mt-20 flex flex-wrap items-center justify-between gap-6 sm:mt-28">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Start with a file you already have</h2>
            {start("h-12 px-6 text-base")}
          </div>
        </section>
      </main>
      <SiteTour>{start("h-12 px-6 text-base")}</SiteTour>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-8">
          <div className="space-y-2">
            <Logo />
            <p>Built by <Link to="/about" className="text-foreground underline underline-offset-4">Moovendhan V</Link></p>
          </div>
          <nav aria-label="Apps" className="flex flex-wrap gap-6">
            <Link to="/docs" className="py-2 hover:text-foreground">Documentation</Link>
            {PRODUCTS.map((p) => linkTo(p.id) && <a key={p.id} href={linkTo(p.id)} className="py-2 hover:text-foreground">{p.name}</a>)}
            {SITES.map(({ info, href }) => <a key={info.id} href={href} className="py-2 hover:text-foreground">{info.name}</a>)}
            <a href={TASKFLOW} className="py-2 hover:text-foreground">TaskFlow</a>
            <a href="https://github.com/moovendhan-v/Md2Magic/issues/new/choose" className="py-2 hover:text-foreground">Give feedback</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

/** Opens smoothly in every browser, which <details> does not. */
function Question({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full cursor-pointer items-center justify-between gap-4 rounded py-5 text-left text-lg font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {title} <span className={`grid size-8 shrink-0 place-items-center rounded-full transition-all duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none ${open ? "rotate-[135deg] bg-primary text-primary-foreground" : "text-muted-foreground"}`}><Plus className="size-5" aria-hidden /></span>
        </button>
      </h3>
      <div id={id} inert={!open} className={`grid transition-[grid-template-rows] duration-400 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className={`max-w-2xl pb-6 leading-relaxed text-muted-foreground transition-all duration-400 motion-reduce:transition-none ${open ? "delay-100" : "translate-y-3 opacity-0"}`}>{children}</p>
        </div>
      </div>
    </div>
  );
}
