import "@fontsource-variable/archivo/wdth.css";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/common/icon";
import { BRAND } from "@/lib/brand";
import { FOCUS, WIDE } from "./parts";

const LINKS = [
  ["/#how", "How it works"],
  ["/#templates", "Templates"],
  ["/#ai", "Your AI"],
  ["/#features", "Features"],
  ["/#vscode", "VS Code"],
  ["/playground", "Diagram playground"],
  ["https://md2magic.cybertechmind.com/docs/slides", "Documentation"],
];

export function LandingNav({ signedIn }: { signedIn: boolean }) {
  return (
    <nav className="absolute inset-x-0 top-0 z-30 text-zinc-50" aria-label="Main">
      <div className={`${WIDE} flex h-14 items-center gap-2 sm:h-16`}>
        <Link href="/" aria-label={`${BRAND.name} home`} className={`rounded-md text-base ${FOCUS}`}>
          <Logo size={28} wordmark />
        </Link>
        <div className="ml-6 flex gap-6 text-sm text-zinc-400 max-lg:hidden">
          {LINKS.map(([href, name]) => <Link key={href} href={href} className={`rounded hover:text-zinc-50 ${FOCUS}`}>{name}</Link>)}
        </div>
        <div className="flex-1" />
        <a href={BRAND.repo} className={`grid size-10 place-items-center rounded-lg text-xl text-zinc-400 hover:text-zinc-50 ${FOCUS}`} aria-label="md2slides on GitHub" title="md2slides on GitHub">
          <Icon name="github-logo" />
        </a>
        <Link href="/app" className={`flex h-10 items-center rounded-lg border border-zinc-800 px-4 text-sm font-medium hover:bg-zinc-900 ${FOCUS}`}>
          {signedIn ? "Open app" : "Sign in"}
        </Link>
      </div>
    </nav>
  );
}
