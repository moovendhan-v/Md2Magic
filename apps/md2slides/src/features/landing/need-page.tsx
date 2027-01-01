"use client";

import { useSmooth } from "@/hooks/use-smooth";
import { LandingFooter } from "./footer";
import { LiveDemo } from "./live-demo";
import { LandingNav } from "./nav";
import { Section, WIDE } from "./parts";
import { End, Questions, Start } from "./sections";
import { useSignedIn } from "./use-signed-in";

const POINTS: [string, string][] = [
  ["Three dashes start a slide", "Write --- on a line of its own between two slides. What does not fit goes on to the next one by itself."],
  ["Present it", "With your notes, a timer, a pen, and your phone as the remote."],
  ["PDF", "One slide on each page, as it looks on the screen."],
  ["PowerPoint", "Each slide is a sharp picture, with your notes below it. Good to present and to send. Change the words in the Markdown."],
  ["One HTML file", "The whole presentation in a file that works without internet."],
  ["A link", "The deck is packed into the link. Nothing is stored on a server."],
];
const FAQ: [string, string][] = [
  ["Can I edit the slides in PowerPoint?", "Not the words: each slide is a picture there, so that it looks the same everywhere. Boxes and arrows of architecture diagrams can be changed. Edit the rest in the Markdown."],
  ["Can I start from a PowerPoint file?", "Yes. Drop a .pptx into the app. You see what it becomes, and what could not be taken over, before anything is created."],
  ["How do I use my own colours?", "A few lines at the top of the file choose the theme, the accent colour and the style."],
  ["Can an AI write the deck?", "Yes. Give it the syntax reference at /llms-full.txt, or install the plugin for Claude Code."],
  ["Is it free?", "Yes. md2slides is open source under the MIT licence, and there is nothing to buy."],
];

/** For people who look for a way from Markdown to slides. The demo on it is the real engine. */
export function NeedPage() {
  const signedIn = useSignedIn();
  useSmooth();
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50">
      <LandingNav signedIn={signedIn} />
      <main>
        <section className={`${WIDE} grid gap-6 pt-24 pb-10 sm:pt-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12 lg:pb-14`}>
          <h1 className="font-display text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[1.03] font-extrabold tracking-[-0.022em] text-balance">Markdown to slides</h1>
          <div>
            <p className="text-lg leading-relaxed text-zinc-400">Write plain text and present it as designed slides. Save the same deck as PDF, PowerPoint or one HTML file.</p>
            <div className="mt-6"><Start signedIn={signedIn} /></div>
          </div>
        </section>
        <LiveDemo />
        <Section title="What you get" text="One text file, and every form that a talk needs.">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {POINTS.map(([name, text]) => (
              <div key={name} className="border-t border-zinc-800 py-6">
                <dt className="text-lg font-semibold">{name}</dt>
                <dd className="mt-1.5 leading-relaxed text-zinc-400">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <Questions items={FAQ} />
        <End signedIn={signedIn} />
      </main>
      <LandingFooter />
    </div>
  );
}
