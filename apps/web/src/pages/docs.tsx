import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, FileText, Menu, Search } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Components } from "react-markdown";
import { Logo } from "@/components/brand";
import { DocumentText } from "@/components/document-text";
import { PresentFrame, type Showing } from "@/components/embed";
import { SampleView } from "@/components/file-part";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { meQuery } from "@/lib/api";
import { DOCS, GROUPS, idOf, search } from "@/lib/docs";

const words = (node: ReactNode): string => (typeof node === "string" ? node : Array.isArray(node) ? node.map(words).join("") : node && typeof node === "object" && "props" in node ? words((node.props as { children?: ReactNode }).children) : "");

function DocLink({ href = "", children }: { href?: string; children?: ReactNode }) {
  const page = /^([\w-]+)\.md(?:#(.+))?$/.exec(href);
  if (page) return <Link to="/docs/$page" params={{ page: page[1] }} hash={page[2]}>{children}</Link>;
  if (href.startsWith("#")) return <a href={href}>{children}</a>;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
const PARTS: Components = {
  a: DocLink,
  h2: ({ children }) => <h2 id={idOf(words(children))} data-section className="scroll-mt-20"><a href={`#${idOf(words(children))}`} className="no-underline!">{children}</a></h2>,
};

export function DocsPage() {
  const { page } = useParams({ strict: false }) as { page?: string };
  const at = DOCS.findIndex((d) => d.id === (page ?? "start"));
  const doc = DOCS[at];
  const signedIn = !!useQuery(meQuery).data?.user;
  const [menu, setMenu] = useState(false);
  const [showing, setShowing] = useState<Showing | null>(null);
  const [active, setActive] = useState("");
  const preview = useCallback((source: string) => <SampleView source={source} present={setShowing} />, []);

  useEffect(() => {
    document.title = `${doc?.title ?? "Page not found"} · Md2Magic documentation`;
    setMenu(false);
    return () => { document.title = "Md2Magic"; };
  }, [doc]);
  // The section that is being read is marked in the list beside the page.
  useEffect(() => {
    const mark = () => setActive([...document.querySelectorAll<HTMLElement>("[data-section]")].filter((s) => s.getBoundingClientRect().top < 140).at(-1)?.id ?? "");
    mark();
    addEventListener("scroll", mark, { passive: true });
    return () => removeEventListener("scroll", mark);
  }, [doc]);

  return (
    <div className="min-h-dvh">
      <a href="#page" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to the text</a>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-3 sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-expanded={menu} aria-controls="pages" aria-label="All pages" onClick={() => setMenu(!menu)}><Menu /></Button>
          <Logo short />
          <span className="text-sm text-muted-foreground max-sm:hidden">Documentation</span>
          <span className="flex-1" />
          <Finder />
          <ThemeToggle />
          <Button variant="outline" className="max-sm:hidden" asChild>{signedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}</Button>
        </div>
      </header>
      <div className="mx-auto max-w-[90rem] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
        <nav id="pages" aria-label="Documentation" className={`px-3 py-6 sm:px-6 lg:sticky lg:top-14 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:border-r lg:pr-3 ${menu ? "border-b" : "hidden"}`}>
          {GROUPS.map((g) => (
            <div key={g.name} className="mb-6">
              <p className="mb-1.5 px-2.5 text-sm font-semibold">{g.name}</p>
              <ul>{g.docs.map((d) => <li key={d.id}><Link to="/docs/$page" params={{ page: d.id }} aria-current={d === doc ? "page" : undefined} className={`block rounded-lg px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:py-2.5 ${d === doc ? "bg-accent font-medium" : "text-muted-foreground hover:text-foreground"}`}>{d.title}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
        <main id="page" className="min-w-0 px-4 pt-8 pb-20 sm:px-8 lg:px-12 lg:pt-10">
          <div className="docs mx-auto max-w-3xl">
            {doc ? (
              <>
                <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{doc.title}</h1>
                  <CopyPage raw={doc.raw} href={`/docs/${doc.id}.md`} />
                </div>
                <DocumentText key={doc.id} md={doc.text} parts={PARTS} preview={preview} />
                <nav aria-label="Next pages" className="mt-14 grid gap-3 border-t pt-6 sm:grid-cols-2">
                  {DOCS[at - 1] ? <Turn to={DOCS[at - 1]} back /> : <span className="max-sm:hidden" />}
                  {DOCS[at + 1] && <Turn to={DOCS[at + 1]} />}
                </nav>
              </>
            ) : (
              <div className="space-y-4">
                <h1 className="font-display text-3xl font-extrabold tracking-tight">This page does not exist</h1>
                <Button asChild><Link to="/docs">Go to the first page</Link></Button>
              </div>
            )}
          </div>
        </main>
        {doc && (
          <nav aria-label="On this page" className="sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto py-10 pr-6 max-xl:hidden">
            <p className="mb-2 text-sm font-semibold">On this page</p>
            <ul className="border-l text-sm">{doc.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined} className={`-ml-px block border-l py-1 pl-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${active === s.id ? "border-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{s.title}</a></li>)}</ul>
          </nav>
        )}
      </div>
      {showing && <PresentFrame show={showing} onClose={() => setShowing(null)} />}
    </div>
  );
}

function Turn({ to, back }: { to: (typeof DOCS)[number]; back?: boolean }) {
  return (
    <Link to="/docs/$page" params={{ page: to.id }} className={`rounded-xl border px-4 py-3 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 ${back ? "" : "sm:text-right"}`}>
      <span className="text-xs text-muted-foreground">{back ? "Before" : "Next"}</span>
      <span className={`flex items-center gap-2 font-medium ${back ? "" : "sm:justify-end"}`}>{back && <ArrowLeft className="size-4" aria-hidden />}{to.title}{!back && <ArrowRight className="size-4" aria-hidden />}</span>
    </Link>
  );
}

/** The page as Markdown, for an AI tool. */
function CopyPage({ raw, href }: { raw: string; href: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { location.href = href; }
  };
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="sm" onClick={() => void copy()} title="Copy this page as Markdown, for an AI tool">{copied ? <Check /> : <Copy />} <span aria-live="polite">{copied ? "Copied" : "Copy page"}</span></Button>
      <Button variant="ghost" size="sm" asChild><a href={href} target="_blank" rel="noopener"><FileText /> Markdown</a></Button>
    </div>
  );
}

function Finder() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mark, setMark] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const hits = useMemo(() => search(query), [query]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.("input, textarea, [contenteditable]");
      if (!((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing))) return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const go = (i: number) => {
    const hit = hits[i];
    if (!hit) return;
    setOpen(false);
    setQuery("");
    input.current?.blur();
    void navigate({ to: "/docs/$page", params: { page: hit.doc.id }, hash: hit.section?.id });
  };
  const shown = open && !!query.trim();
  const keys: ComponentProps<"input">["onKeyDown"] = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setMark((m) => (hits.length ? (m + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length : 0));
    } else if (e.key === "Enter") go(mark);
    else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
  };
  return (
    <div className="relative w-full max-w-72" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input ref={input} type="search" value={query} placeholder="Search the documentation" aria-label="Search the documentation" role="combobox" aria-expanded={shown} aria-controls="found" aria-activedescendant={shown && hits.length ? `hit-${mark}` : undefined} className="pl-8" onFocus={() => setOpen(true)} onKeyDown={keys} onChange={(e) => { setQuery(e.target.value); setMark(0); setOpen(true); }} />
      {shown && (
        <div id="found" role="listbox" aria-label="Found" className="absolute top-full right-0 z-40 mt-2 max-h-[70dvh] w-[min(30rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border bg-popover p-1.5 shadow-lg max-sm:fixed max-sm:inset-x-3 max-sm:top-14 max-sm:w-auto">
          {hits.map((h, i) => (
            <div key={`${h.doc.id}#${h.section?.id}`} id={`hit-${i}`} role="option" aria-selected={i === mark} onMouseMove={() => setMark(i)} onMouseDown={(e) => { e.preventDefault(); go(i); }} className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${i === mark ? "bg-accent" : ""}`}>
              <p className="font-medium">{h.section?.title ?? h.doc.title}{h.section && <span className="font-normal text-muted-foreground"> · {h.doc.title}</span>}</p>
              <p className="truncate text-xs text-muted-foreground">{h.text}</p>
            </div>
          ))}
          {!hits.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nothing found for “{query.trim()}”</p>}
        </div>
      )}
    </div>
  );
}
