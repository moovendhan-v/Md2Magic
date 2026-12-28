"use client";

import { Icon } from "@/components/common/icon";
import { AppSwitcher } from "@/components/shell/app-switcher";
import { SignInPanel } from "./sign-in-panel";

/** Split-screen GitHub sign-in: hero on the left, sign-in on the right. `notice` says why the user is back here. */
export function AuthScreen({ notice }: { notice?: string }) {
  return (
    <div className="relative grid min-h-dvh bg-background md:grid-cols-2">
      <div className="absolute top-3 left-3 z-10 flex h-8 items-center gap-1.5 md:[&_button]:text-white">
        <AppSwitcher />
        <span className="flex items-center gap-2.5"><span className="grid size-7 place-items-center rounded-lg bg-slides-field text-white md:bg-white md:text-slides-field"><Icon name="presentation" className="text-base" /></span><span className="display text-[17px] text-white">md2slides</span></span>
      </div>
      <section
        className="relative hidden flex-col justify-between bg-slides-field p-10 text-white md:flex"
      >
        <span aria-hidden />
        <div className="flex max-w-md flex-col gap-4">
          <h1 className="display text-[52px] text-balance">Your decks are Markdown. Your history is Git.</h1>
          <p className="text-[15px] leading-relaxed text-white/85">Sign in with GitHub to open repositories, edit slides and push changes as commits.</p>
        </div>
        <p className="text-xs text-white/75">Your GitHub token stays in an encrypted, http-only cookie and is only used server-side.</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <SignInPanel notice={notice} />
      </section>
    </div>
  );
}
