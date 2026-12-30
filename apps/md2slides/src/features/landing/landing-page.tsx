"use client";

import { Connect } from "./connect";
import { BuiltInTheOpen, End, Film, Hero, Questions, Rest, Start, VsCode, Workflow } from "./sections";
import { LandingFooter } from "./footer";
import { LandingNav } from "./nav";
import { Pains } from "./pains";
import { Templates } from "./templates";
import { Tour } from "./tour";
import { STOPS } from "./tour-stops";
import { useSmooth } from "@/hooks/use-smooth";
import { useSignedIn } from "./use-signed-in";

/** The public landing page at `/` (the editor lives at `/app`). It has the look of all Md2Magic sites. */
export function LandingPage() {
  const signedIn = useSignedIn();
  useSmooth();
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50">
      <LandingNav signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} />
        <Film />
        <Pains />
        <Workflow />
        <Templates />
        <Connect />
        <Rest />
        <VsCode />
        <BuiltInTheOpen />
        <Questions />
        <End signedIn={signedIn} />
      </main>
      <Tour here="md2slides" stops={STOPS}><Start signedIn={signedIn} /></Tour>
      <LandingFooter />
    </div>
  );
}
