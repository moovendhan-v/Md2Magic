"use client";

import { About } from "@/features/landing/about";
import { LandingFooter } from "@/features/landing/footer";
import { LandingNav } from "@/features/landing/nav";
import { useSignedIn } from "@/features/landing/use-signed-in";
import { useSmooth } from "@/hooks/use-smooth";

export function AboutPage() {
  const signedIn = useSignedIn();
  useSmooth();
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50">
      <LandingNav signedIn={signedIn} />
      <About />
      <LandingFooter />
    </div>
  );
}
