import { Frame, Question } from "../LandingPage";
import { Demo } from "./demo";
import { type Need, PDF } from "./needs";
import { Heading, MAIN_BUTTON, Section, SIDE_BUTTON, WIDE } from "./parts";

/** A page for one thing that people look for. The converter on it is the real one. */
export function NeedPage({ need, onLaunchEditor }: { need: Need; onLaunchEditor: (text?: string) => void }) {
  const start = () => onLaunchEditor();
  return (
    <Frame onStart={start}>
      <main>
        <section className={`${WIDE} grid gap-6 pb-10 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12 lg:pb-14`}>
          <h1 className="display text-balance text-[clamp(2.4rem,5.6vw,4.6rem)] !leading-[1.03]">{need.heading}</h1>
          <div>
            <p className="text-lg leading-relaxed text-zinc-400">{need.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={start} className={MAIN_BUTTON}>Paste your Markdown</button>
              <a href="#demo" className={SIDE_BUTTON}>Try it here</a>
            </div>
          </div>
        </section>
        <Demo onOpen={onLaunchEditor} pdf={need.path === PDF.path} />
        <Section title="What you get" text="Change the text above, and the page follows. The app has all designs and Word, PDF and HTML.">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {need.points.map(([name, text]) => (
              <div key={name} className="border-t border-zinc-800 py-6">
                <dt className="text-lg font-semibold">{name}</dt>
                <dd className="mt-1.5 leading-relaxed text-zinc-400">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <section id="faq" className={`${WIDE} grid scroll-mt-4 gap-8 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12`}>
          <h2 className="display text-balance text-3xl sm:text-4xl">Good to know</h2>
          <div className="divide-y divide-zinc-800 border-y border-zinc-800">{need.faq.map(([q, a]) => <Question key={q} title={q} text={a} />)}</div>
        </section>
        <section className={`${WIDE} flex flex-wrap items-center justify-between gap-6 py-20 sm:py-28`}>
          <Heading>Your text is already written</Heading>
          <button type="button" onClick={start} className={MAIN_BUTTON}>Paste your Markdown</button>
        </section>
      </main>
    </Frame>
  );
}
