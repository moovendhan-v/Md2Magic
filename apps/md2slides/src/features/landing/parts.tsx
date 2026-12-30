import type { ReactNode } from "react";

/** The page's width and side space. */
export const WIDE = "mx-auto max-w-7xl px-4 sm:px-8";
export const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-blue-400";
const BIG = `inline-flex h-12 shrink-0 items-center gap-2 rounded-lg px-6 text-base font-medium transition-colors ${FOCUS}`;
export const MAIN_BUTTON = `${BIG} bg-zinc-50 text-zinc-950 hover:bg-zinc-200`;
export const SIDE_BUTTON = `${BIG} border border-zinc-800 text-zinc-50 hover:bg-zinc-900`;
/** On the blue field. */
export const FIELD_BUTTON = `${BIG} bg-zinc-950 text-white hover:bg-zinc-800`;

export const Heading = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl ${className}`}>{children}</h2>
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
