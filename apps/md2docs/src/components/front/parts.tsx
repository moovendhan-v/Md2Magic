import type { ReactNode } from "react";

/** The page's width and side space. */
export const WIDE = "mx-auto max-w-7xl px-4 sm:px-8";
export const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-amber-300";
const BIG = `inline-flex h-12 shrink-0 items-center gap-2 rounded-lg px-6 text-base font-medium transition-colors ${FOCUS}`;
export const MAIN_BUTTON = `${BIG} bg-zinc-50 text-zinc-950 hover:bg-zinc-200`;
export const SIDE_BUTTON = `${BIG} border border-zinc-800 text-zinc-50 hover:bg-zinc-900`;
/** On the amber field. */
export const FIELD = "bg-[#f5a81c] text-zinc-950";
export const FIELD_BUTTON = `inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-zinc-950 px-5 font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-70 outline-none focus-visible:ring-[3px] focus-visible:ring-white`;

export const Heading = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`display text-balance text-3xl sm:text-5xl ${className}`}>{children}</h2>
);

/** A part of the page: what it says on the left, why it matters on the right, and then the thing itself. */
export function Section({ id, title, text, children }: { id?: string; title: string; text?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className={`${WIDE} scroll-mt-4 pt-20 sm:pt-28`}>
      <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
        <Heading>{title}</Heading>
        {text && <p className="text-lg leading-relaxed text-zinc-400">{text}</p>}
      </div>
      {children}
    </section>
  );
}
