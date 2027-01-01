import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { BRAND } from "@/lib/brand";
import { WIDE } from "./parts";

const LINKS = [
  ["https://youtu.be/2PVrCLR6hVQ", "Watch the film"],
  ["https://md2magic.cybertechmind.com/docs/slides", "Documentation"],
  ["/markdown-to-slides", "Markdown to slides"],
  ["/playground", "Diagram playground"],
  ["/contributors", "Contributors"],
  ["/llms-full.txt", "Syntax reference"],
  [`${BRAND.source}/plugins/md2slides`, "Claude plugin"],
  [`${BRAND.source}/packages/mcp`, "MCP server"],
  ["/utcp.json", "UTCP tools"],
  [BRAND.vscode, "VS Code"],
  [BRAND.source, "GitHub"],
  ["https://github.com/moovendhan-v/Md2Magic/issues/new/choose", "Give feedback"],
];
const SUITE = [
  ["https://md2magic.cybertechmind.com", "Md2Magic"],
  ["https://md2docs.cybertechmind.com", "md2docs"],
  ["https://md2arch.cybertechmind.com", "md2arch"],
  ["https://md2db.cybertechmind.com", "md2db"],
  ["https://md2api.cybertechmind.com", "md2api"],
  ["https://md2video.cybertechmind.com", "md2video"],
  ["https://md2image.cybertechmind.com", "md2image"],
];

const Links = ({ name, links }: { name: string; links: string[][] }) => (
  <nav aria-label={name} className="flex flex-wrap gap-x-6 lg:justify-end">
    {links.map(([href, text]) => <Link key={href} href={href} prefetch={false} className="py-2 hover:text-zinc-50">{text}</Link>)}
  </nav>
);

export function LandingFooter() {
  return (
    <footer className="border-t border-zinc-800">
      <div className={`${WIDE} flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-8 text-sm text-zinc-400`}>
        <div className="space-y-2">
          <Logo size={28} wordmark />
          <p>Built by <Link href="/about" className="text-zinc-50 underline underline-offset-4">{BRAND.author.name}</Link></p>
        </div>
        <div className="max-w-3xl space-y-1">
          <Links name="md2slides" links={LINKS} />
          <Links name="Md2Magic apps" links={SUITE} />
        </div>
      </div>
    </footer>
  );
}
