"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AuthorCredit } from "@/components/common/author-credit";
import { Icon } from "@/components/common/icon";
import { CONTRIBUTORS, type Contributor } from "@/data";
import { ContributorProfileDialog } from "@/features/community/contributor-profile-dialog";
import { BRAND } from "@/lib/brand";
import { DONATE, FAQ, FEATURES, HERO, PRESENTER, VSCODE, WAYS, WORKFLOW } from "./content";
import { DEMO_DECK_HASH } from "./demo-link";
import { LiveDemo } from "./live-demo";
import { OneSlide } from "./one-slide";
import { FOCUS, Heading, MAIN_BUTTON, Section, SIDE_BUTTON, WIDE } from "./parts";

export const Start = ({ signedIn }: { signedIn: boolean }) => (
  <Link href="/app" className={MAIN_BUTTON}>
    <Icon name={signedIn ? "folder-open" : "github-logo"} className="text-xl" /> {signedIn ? "Open your decks" : "Start with GitHub"}
  </Link>
);

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="pt-14 sm:pt-16">
      <div className={`${WIDE} grid gap-6 pt-8 pb-9 sm:pt-12 sm:pb-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12`}>
        <h1 className="font-display text-[clamp(2.25rem,5.2vw,4rem)] leading-[1.03] font-extrabold tracking-[-0.02em] text-balance">{HERO.title}</h1>
        <div>
          <p className="text-lg leading-relaxed text-zinc-400">{HERO.sub}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Start signedIn={signedIn} />
            <a href={`/v#${DEMO_DECK_HASH}`} className={SIDE_BUTTON}><Icon name="play" /> See a deck</a>
          </div>
        </div>
      </div>
      <LiveDemo />
    </section>
  );
}

export function Film() {
  const film = useRef<HTMLVideoElement>(null);
  // It plays only while it can be seen, and not for people who asked for less movement.
  useEffect(() => {
    const el = film.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped) void el.play().catch(() => {});
      else if (!e.isIntersecting && !el.paused && el.muted) el.pause();
    }, { threshold: 0.4 });
    const choose = () => { stopped = true; };
    el.addEventListener("pointerdown", choose);
    watch.observe(el);
    return () => { watch.disconnect(); el.removeEventListener("pointerdown", choose); };
  }, []);
  return (
    <Section id="film" title="See it work in 90 seconds" text="Write in the text or on the slide, change the design, and present, all in one place.">
      <video ref={film} poster="/images/film.webp" preload="metadata" loop muted playsInline controls aria-label="A walk through the md2slides app" className="aspect-video w-full rounded-2xl border border-zinc-800 bg-black object-cover">
        <source src="https://cdn.jsdelivr.net/gh/moovendhan-v/md2-slides@main/public/demo.mp4" type="video/mp4" />
        <source src="/demo.mp4" type="video/mp4" />
      </video>
    </Section>
  );
}

export function Workflow() {
  return (
    <Section id="how" title="Update the file. The deck follows." text="Nothing to export and nothing to upload again. The Markdown in your repository is the presentation.">
      <ol className="space-y-14 sm:space-y-20">
        {WORKFLOW.map((s, i) => (
          <li key={s.title} className={`grid items-center gap-6 lg:gap-12 ${i % 2 ? "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]"}`}>
            <div className={`min-w-0 ${i % 2 ? "lg:order-last" : ""}`}>
              <span aria-hidden className="font-display text-4xl font-extrabold text-zinc-600 tabular-nums">{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">{s.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-zinc-400">{s.text}</p>
              <pre className="mt-5 overflow-x-auto rounded-xl bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed text-zinc-300">{s.code}</pre>
            </div>
            <OneSlide md={s.slide} label={`${s.title}: the slide`} className="rounded-2xl border border-zinc-800" />
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Rest() {
  return (
    <Section id="features" title="Everything a talk needs" text="From the first line to the last question.">
      <div className="grid overflow-hidden rounded-2xl bg-slides-field text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col justify-end p-6 sm:p-10">
          <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{PRESENTER.title}</h3>
          <p className="mt-3 text-lg leading-relaxed">{PRESENTER.text}</p>
        </div>
        <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-2 p-4 pt-0 sm:gap-3 sm:p-8 lg:pl-0" role="img" aria-label="The speaker's window: the slide, the next slide, a clock and the notes">
          <OneSlide md={PRESENTER.now} label="" className="self-start rounded-lg" />
          <div className="grid content-start gap-2 sm:gap-3">
            <OneSlide md={PRESENTER.next} label="" className="rounded-lg" />
            <div className="rounded-lg bg-zinc-950 px-3 py-2 font-mono text-xl tabular-nums sm:px-4 sm:py-3 sm:text-3xl">12:40</div>
          </div>
          <p className="col-span-2 rounded-lg bg-zinc-950 p-4 leading-relaxed text-zinc-200 sm:p-5 sm:text-lg">{PRESENTER.notes}</p>
        </div>
      </div>
      <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([title, text]) => (
          <div key={title} className="border-t border-zinc-800 pt-5">
            <dt className="text-xl font-semibold tracking-tight">{title}</dt>
            <dd className="mt-2 leading-relaxed text-zinc-400">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function VsCode() {
  return (
    <Section id="vscode" title={VSCODE.title} text={VSCODE.sub}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
        <div aria-hidden className="grid overflow-hidden rounded-2xl border border-zinc-800 md:grid-cols-2">
          <pre className="overflow-hidden bg-zinc-900 p-5 font-mono text-[13px] leading-relaxed text-zinc-300 sm:p-6">{VSCODE.code}</pre>
          <div className="grid content-center bg-slides-field p-5 sm:p-6"><OneSlide md={VSCODE.slide} label="" className="rounded-lg" /></div>
        </div>
        <div className="flex flex-col gap-6">
          <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
            {VSCODE.points.map((p) => <li key={p} className="py-3.5">{p}</li>)}
          </ul>
          <div className="flex flex-wrap gap-3">
            <a href={`vscode:extension/${BRAND.vscodeId}`} className={MAIN_BUTTON}>Install in VS Code</a>
            <a href={BRAND.vscode} className={SIDE_BUTTON}>Marketplace <Icon name="arrow-up-right" /></a>
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Contribute (templates, fixes, stars), donate, and the people who made it. */
export function BuiltInTheOpen() {
  const router = useRouter();
  const [person, setPerson] = useState<Contributor | null>(null);
  return (
    <Section id="contribute" title="Free, and built in the open" text="md2slides has the MIT licence. If it saves you an afternoon, give something back.">
      <div className="grid gap-x-10 gap-y-9 md:grid-cols-3">
        {WAYS.map(([title, text, href]) => (
          <a key={title} href={href} className={`group block border-t border-zinc-800 pt-5 ${FOCUS}`}>
            <h3 className="flex items-center gap-1.5 text-xl font-semibold tracking-tight underline-offset-4 group-hover:underline">{title} <Icon name="arrow-up-right" className="text-base text-zinc-400" /></h3>
            <p className="mt-2 leading-relaxed text-zinc-400">{text}</p>
          </a>
        ))}
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">The people behind it</h3>
          <ul className="mt-4 divide-y divide-zinc-800 border-y border-zinc-800">
            {CONTRIBUTORS.map((c) => (
              <li key={c.github}>
                <button type="button" onClick={() => setPerson(c)} className={`flex min-h-14 w-full items-center gap-3 text-left hover:text-blue-300 ${FOCUS}`}>
                  <AuthorCredit name={c.name || c.github} github={c.github} size={32} asText />
                  <span className="ml-auto text-sm text-zinc-400">{c.templates} {c.templates === 1 ? "template" : "templates"}</span>
                </button>
              </li>
            ))}
          </ul>
          <Link href="/contributors" className={`mt-3 inline-flex min-h-11 items-center gap-1.5 rounded font-medium underline-offset-4 hover:underline ${FOCUS}`}>All contributors <Icon name="arrow-right" /></Link>
        </div>
        <div>
          <h3 className="text-xl font-semibold tracking-tight">Support the work</h3>
          <p className="mt-4 leading-relaxed text-zinc-400">Donations pay for hosting, the VS Code extension and new templates.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {DONATE.map(([icon, label, href]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={`flex h-11 items-center gap-2 rounded-lg border border-zinc-800 px-4 font-medium hover:bg-zinc-900 ${FOCUS}`}><Icon name={icon} className="text-lg" /> {label}</a>
            ))}
          </div>
        </div>
      </div>
      <ContributorProfileDialog contributor={person} onClose={() => setPerson(null)} onUseTemplate={() => router.push("/app")} onPreviewTemplate={() => router.push("/app")} />
    </Section>
  );
}

export function Questions() {
  return (
    <section id="faq" className={`${WIDE} grid scroll-mt-4 gap-8 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12`}>
      <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Good to know</h2>
      <div className="divide-y divide-zinc-800 border-y border-zinc-800">{FAQ.map(([q, a]) => <Question key={q} title={q} text={a} />)}</div>
    </section>
  );
}

/** Opens smoothly in every browser, which <details> does not. */
function Question({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`flex w-full items-center justify-between gap-4 rounded py-5 text-left text-lg font-medium ${FOCUS}`}>
          {title} <Icon name="plus" className={`shrink-0 text-xl transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-45" : "text-zinc-400"}`} />
        </button>
      </h3>
      <div id={id} inert={!open} className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden"><p className="max-w-2xl pb-6 leading-relaxed text-zinc-400">{text}</p></div>
      </div>
    </div>
  );
}

export function End({ signedIn }: { signedIn: boolean }) {
  return (
    <section className={`${WIDE} flex flex-wrap items-center justify-between gap-6 py-20 sm:py-28`}>
      <Heading>Your next talk is a text file</Heading>
      <Start signedIn={signedIn} />
    </section>
  );
}
