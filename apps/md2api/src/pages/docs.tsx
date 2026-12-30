import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AppSwitcher } from "@/components/apps";
import { CopyButton } from "@/components/bits";
import { ThemeToggle } from "@/components/theme";
import guide from "../../docs/guide.md?raw";

const slug = (s: string) => s.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
const PARTS = [...guide.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
const textOf = (n: unknown): string => (typeof n === "string" ? n : Array.isArray(n) ? n.map(textOf).join("") : typeof n === "object" && n && "props" in n ? textOf((n as { props: { children?: unknown } }).props.children) : "");

export function Docs() {
  useEffect(() => {
    document.title = "Docs · md2api";
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <div>
      <header className="sticky top-0 z-10 border-b bg-background"><div className="flex h-14 items-center gap-1.5 px-3"><AppSwitcher here="md2api" /><a href="/" className="flex items-center gap-2.5 font-semibold"><ArrowLeft className="size-4 text-muted-foreground" /><img src="/logo.svg" alt="" className="size-7" /> md2api</a><span className="ml-1 text-muted-foreground">Docs</span><span className="ml-auto" /><ThemeToggle /></div></header>
      <div className="mx-auto grid max-w-6xl gap-x-14 px-5 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="On this page" className="self-start py-8 max-lg:pb-0 lg:sticky lg:top-14 lg:max-h-[calc(100dvh-3.5rem)] lg:overflow-y-auto"><ul className="space-y-0.5 text-sm max-lg:flex max-lg:flex-wrap max-lg:gap-1.5">{PARTS.map((p) => <li key={p}><a href={`#${slug(p)}`} className="block rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground max-lg:border">{p}</a></li>)}</ul></nav>
        <main className="document min-w-0 max-w-[76ch] py-8 pb-24 [&_h2]:scroll-mt-20 [&_h2]:border-t [&_h2]:pt-8">
          <Markdown remarkPlugins={[remarkGfm]} components={{
            h2: ({ node: _, children }) => <h2 id={slug(textOf(children))}>{children}</h2>,
            table: ({ node: _, ...p }) => <div className="overflow-x-auto"><table {...p} /></div>,
            pre: ({ node: _, children }) => <div className="relative"><pre tabIndex={0}>{children}</pre><CopyButton variant="ghost" size="sm" className="absolute top-1.5 right-1.5 bg-muted" text={() => textOf(children).trimEnd()}>Copy</CopyButton></div>,
          }}>{guide}</Markdown>
        </main>
      </div>
    </div>
  );
}
