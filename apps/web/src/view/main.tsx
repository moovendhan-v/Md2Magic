import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FileCode2, FileUp, Link2 } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { LiveCards } from "@/components/live-card";
import { Reader, SaveFile } from "@/components/reader";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makePage } from "@/lib/api";
import { appOf, canvasOf } from "@/lib/canvas";
import { type Cards, cardsIn } from "@/lib/cards";
import { textIn } from "@/lib/in-link";
import { PRODUCTS, type ProductId } from "@/lib/products";
import { fromAddress, fromLink, viewUrl } from "@/lib/on-github";
import { OnGitHubPage } from "./github";
import { Maker } from "./maker";
import "../index.css";

const FromCode = lazy(() => import("@/components/from-code"));

/*
 * Shows a Markdown file that is not in a repository, and has no login or other pages of the hub in it.
 * Another app has it in a frame and says what to show:
 *   to the app:    { type: "md2magic:ready" }
 *   from the app:  { type: "md2magic:file", text, app?: "docs" | "slides" | "arch", name?, dark?, cards? }, again whenever something changed
 *   to the app:    { type: "md2magic:card", id } when someone chose a card, which lib/cards.ts describes
 * The text goes from window to window, and to no server.
 */
const inside = parent !== window;
interface Shown { text: string; app: ProductId; file: string; dark?: boolean }
interface Given { file: Shown; cards: Cards; /** Who gave it. */ from: string }

let shown: Given | null = null;
const tell = new Set<(s: Given) => void>();
if (inside) {
  addEventListener("message", ({ source, data, origin }: MessageEvent) => {
    if (source !== parent || data?.type !== "md2magic:file" || typeof data.text !== "string") return;
    const app = PRODUCTS.find((p) => p.id === data.app)?.id ?? appOf(data.text);
    const name = typeof data.name === "string" && data.name.trim() ? data.name.trim().replaceAll("/", " ") : "Page";
    const file: Shown = { text: data.text, app, file: `${name}${app === "arch" ? ".arch" : ".md"}`, dark: typeof data.dark === "boolean" ? data.dark : undefined };
    // The same text stays the same file, so that a new card does not stop a tour.
    const same = shown && (Object.keys(file) as (keyof Shown)[]).every((k) => shown!.file[k] === file[k]);
    shown = { file: same ? shown!.file : file, cards: cardsIn(data.cards), from: origin };
    for (const t of tell) t(shown);
  });
}

function Inside() {
  const [given, setGiven] = useState(shown);
  const { setTheme } = useTheme();
  useEffect(() => {
    tell.add(setGiven);
    setGiven(shown);
    parent.postMessage({ type: "md2magic:ready" }, "*");
    return () => void tell.delete(setGiven);
  }, []);
  const dark = given?.file.dark;
  useEffect(() => {
    if (dark !== undefined) setTheme(dark ? "dark" : "light");
  }, [dark, setTheme]);
  const live = useMemo(() => given && { cards: given.cards, open: (id: string) => parent.postMessage({ type: "md2magic:card", id }, given.from) }, [given]);
  if (!given || !live) return <div role="status" aria-label="Loading" className="m-6 h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />;
  return <LiveCards value={live}><Reader file={given.file} /></LiveCards>;
}

const Header = ({ back }: { back?(): void }) => (
  <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:px-4">
    <a href="/" className="flex shrink-0 items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><img src="/logo.svg" alt="" width={28} height={28} /> Md2Magic</a>
    <span className="flex-1" />
    <ThemeToggle />
    {back && <Button variant="outline" className="ml-1" onClick={back}><ArrowLeft /> Edit the text</Button>}
  </header>
);

const asked = fromAddress(location.search);
const FromGitHub = () => <OnGitHubPage at={asked!} invite={new URLSearchParams(location.search).has("tour")} header={<Header />} />;

/** For someone whose AI tool can't make a page itself: paste what it wrote. */
function Paste() {
  const [text, setText] = useState("");
  const [onGitHub, setOnGitHub] = useState("");
  const [open, setOpen] = useState(false);
  /** Files of code are asked for instead of Markdown. */
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get("from") === "code");
  const [link, setLink] = useState<{ state: "" | "busy" | "copied"; url?: string; until?: string; wrong?: string }>({ state: "" });
  const example = new URLSearchParams(location.search).get("example");
  /** The page came inside its link. */
  const [carried, setCarried] = useState<"" | "reading" | "yes" | "broken">(() => (location.hash.startsWith("#md=") ? "reading" : ""));
  useEffect(() => {
    const read = () => void textIn(location.hash).then((found) => {
      if (found === null) return;
      setText(found);
      setLink({ state: "" });
      setCarried("yes");
      setOpen(true);
    }).catch(() => setCarried("broken"));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  // What was drawn on the start page.
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("draft")) return;
    try {
      const draft = sessionStorage.getItem("md2magic:draft");
      if (!draft) return;
      setText(draft);
      setOpen(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (!example || !/^[\w-]+$/.test(example)) return;
    void fetch(`/examples/${example}.md`).then(async (r) => {
      // An unknown name gets the website itself.
      if (!r.ok || r.headers.get("content-type")?.includes("html")) return;
      setText(await r.text());
      setOpen(true);
    }).catch(() => {});
  }, [example]);
  const change = (v: string) => {
    setText(v);
    setLink({ state: "" });
  };
  const share = async () => {
    setLink((l) => ({ ...l, state: "busy", wrong: undefined }));
    try {
      const made = link.url ? { url: link.url, expires: link.until! } : await makePage(text);
      const copied = await navigator.clipboard.writeText(made.url).then(() => true, () => false);
      setLink({ state: copied ? "copied" : "", url: made.url, until: made.expires });
    } catch (err) {
      setLink({ state: "", wrong: err instanceof Error ? err.message : "That did not work" });
    }
  };
  if (carried === "reading") return <><Header /><div role="status" aria-label="Loading" className="m-6 h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" /></>;
  if (open) {
    const { title } = canvasOf({ text, app: "docs", path: "page.md" });
    return (
      <Reader titled file={{ text, app: appOf(text), file: "page.md" }} header={<Header back={() => setOpen(false)} />}
        note={<span aria-live="polite">{link.wrong ?? (link.url ? <><a href={link.url} className="underline underline-offset-4">{link.url}</a> works until {new Date(link.until!).toLocaleDateString(undefined, { dateStyle: "medium" })}</> : carried === "yes" ? "This page is inside its link, and stored on no server." : "Only on this computer, until you make a link.")}</span>}
        actions={<><Button size="lg" variant="outline" className="px-4" disabled={link.state === "busy"} title="Puts it on the web for 30 days, for everyone who has the link" onClick={() => void share()}>{link.state === "copied" ? <Check /> : <Link2 />} {link.state === "copied" ? "Link copied" : link.state === "busy" ? "Making a link" : link.url ? "Copy the link" : "Get a short link"}</Button><SaveFile text={text} title={title} /></>} />
    );
  }
  if (code) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Header />
        <Suspense fallback={<div role="status" aria-label="Loading" className="m-6 h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />}>
          <FromCode onPage={(page) => { change(page); setCode(false); setOpen(true); }} />
        </Suspense>
      </div>
    );
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-8 sm:py-14">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Paste what your AI wrote</h1>
          {carried === "broken" && <p role="alert" className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3">This link is not complete, so its page cannot be shown. Some apps cut long links. Ask for a short one, or paste the text here.</p>}
          {asked === null && <p role="alert" className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3">This link does not name a Markdown file on GitHub. Paste the address of the file below.</p>}
          <p className="mt-2 text-lg text-muted-foreground">It becomes a page with its diagrams and slides, and it can be read to you. It stays on this computer.</p>
        </div>
        <textarea autoFocus aria-label="Markdown" value={text} maxLength={200_000} onChange={(e) => change(e.target.value)} spellCheck={false} placeholder={"# How DNS works\n\n## From a name to a number\n…"} className="min-h-72 flex-1 resize-none rounded-xl border bg-card p-4 font-mono text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm" />
        <div className="flex flex-wrap items-center gap-2">
          <Button size="lg" className="h-11 px-5" disabled={!text.trim()} onClick={() => setOpen(true)}>Show the page</Button>
          <Button size="lg" variant="outline" className="h-11 px-5 focus-within:ring-3" asChild>
            <label><FileUp /> Open a file<input type="file" accept=".md,.markdown,text/markdown,text/plain" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f && f.size <= 1_000_000) void f.text().then((t) => { change(t); setOpen(true); }); }} /></label>
          </Button>
          <Button size="lg" variant="outline" className="h-11 px-5" title="Diagrams from Docker Compose, Kubernetes, Terraform or OpenAPI" asChild><a href="/view?from=code"><FileCode2 /> From code</a></Button>
        </div>
        <form className="border-t pt-5" onSubmit={(e) => {
          e.preventDefault();
          const at = fromLink(onGitHub);
          // The page is wherever this website is.
          if (at) location.assign(`/view?${viewUrl(at).split("?")[1]}`);
          else setOnGitHub((v) => v.trim() ? `${v.trim()} ` : "");
        }}>
          <label htmlFor="on-github" className="font-medium">Or open a file from GitHub</label>
          <div className="mt-2 flex gap-2">
            <Input id="on-github" value={onGitHub} onChange={(e) => setOnGitHub(e.target.value)} spellCheck={false} autoComplete="off" placeholder="https://github.com/owner/name/blob/main/docs/page.md" className="h-11 min-w-0" aria-invalid={onGitHub.endsWith(" ")} aria-describedby="on-github-note" />
            <Button type="submit" size="lg" variant="outline" className="h-11 px-5" disabled={!onGitHub.trim()}>Open <ArrowRight /></Button>
          </div>
          <p id="on-github-note" aria-live="polite" className="mt-2 text-sm text-muted-foreground">{onGitHub.endsWith(" ") ? "That is not the address of a Markdown file or a repository on GitHub." : "For public repositories, without a login. There you also get a badge for your README."}</p>
        </form>
      </main>
    </div>
  );
}

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
const Page = inside ? Inside : new URLSearchParams(location.search).has("make") ? Maker : asked ? FromGitHub : Paste;
// The parts of the website need a router. Here there is one page, so no link in a file leads into the hub.
const router = createRouter({ routeTree: createRootRoute({ component: Page }), history: createMemoryHistory({ initialEntries: ["/"] }), defaultNotFoundComponent: Page });
createRoot(document.getElementById("root")!).render(
  // In a frame it looks like the app around it, and leaves alone what the visitor chose for the website.
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange storageKey={inside ? "theme-inside" : "theme"}>
    <QueryClientProvider client={client}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>
  </ThemeProvider>,
);
