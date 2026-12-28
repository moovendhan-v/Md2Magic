import { AppLogo } from "@/components/brand/logo";
import { AppSwitcher } from "./app-switcher";

/** The corner that every page of the app begins with. */
export const BootHead = () => (
  <div className="flex h-8 shrink-0 items-center gap-1.5">
    <AppSwitcher />
    <AppLogo />
  </div>
);

const Ghost = ({ className }: { className: string }) => <div className={`rounded-lg bg-muted ${className}`} />;

/** The dashboard's outline while the repositories load, so that nothing jumps when they are there. */
export function DashboardOutline({ label }: { label: string }) {
  return (
    <div className="flex h-dvh overflow-hidden bg-background max-[760px]:flex-col">
      <span role="status" className="sr-only">{label}</span>
      <div className="flex w-64 shrink-0 flex-col border-r border-border p-3 max-[760px]:h-14 max-[760px]:w-full max-[760px]:border-r-0 max-[760px]:border-b">
        <BootHead />
        <div aria-hidden className="mt-4 flex animate-pulse flex-col gap-2 motion-reduce:animate-none max-[760px]:hidden">
          <Ghost className="mb-2 h-9" />
          <Ghost className="h-8 w-4/5" /><Ghost className="h-8 w-3/5" /><Ghost className="h-8 w-2/3" />
          <Ghost className="mt-6 h-4 w-24" /><Ghost className="h-7 w-3/4" /><Ghost className="h-7 w-2/3" />
        </div>
      </div>
      <div aria-hidden className="mx-auto w-full max-w-[1240px] flex-1 animate-pulse px-4 pt-5 motion-reduce:animate-none md:px-12 md:pt-9">
        <p className="display text-[34px] text-muted-foreground/60 md:text-[40px]">Decks</p>
        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="h-44 rounded-[14px] bg-slides-field/40" />
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-44 rounded-[14px] bg-muted max-lg:nth-[n+3]:hidden" />)}
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="aspect-video rounded-xl bg-muted" />)}
        </div>
      </div>
    </div>
  );
}
