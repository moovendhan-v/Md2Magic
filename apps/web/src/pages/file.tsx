import { useInfiniteQuery, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Activity, ArrowLeft, Check, FileText, GitCompareArrows, History, ListTree, type LucideIcon, Network, Pencil, Play, Presentation, RefreshCw, Search, Sparkles } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GitHubIcon, Logo } from "@/components/brand";
import { DocumentText, FileAt } from "@/components/document-text";
import { Embed, PresentFrame, type Showing } from "@/components/embed";
import { Finder } from "@/components/finder";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserMenu } from "@/components/user-menu";
import { fileQuery, filesQuery, meQuery, productsQuery, type Version, versionsQuery } from "@/lib/api";
import { type Canvas, canvasOf, type Change, changesOf, countOf, type Part, plain, type Topic } from "@/lib/canvas";
import { appsFor, openUrl, type ProductId, productInfo } from "@/lib/products";
import { ago } from "@/lib/time";

const KINDS: { id: ProductId; icon: LucideIcon; one: string; many: string }[] = [
  { id: "docs", icon: FileText, one: "document", many: "document" },
  { id: "slides", icon: Presentation, one: "slide", many: "slides" },
  { id: "arch", icon: Network, one: "diagram", many: "diagrams" },
];
const EDIT: Record<ProductId, string> = { docs: "Document", slides: "Slides", arch: "Diagram" };
/** Where a part of the file is edited; nowhere in an earlier version or an example. */
const EditAt = createContext<(app: ProductId) => string | undefined>(() => undefined);
const day = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** One Markdown file as a canvas: its text, diagrams and slides by topic, as it is now or was in any version. */
export function FilePage() {
  const { user } = useSuspenseQuery(meQuery).data;
  const { repo, file, version } = useSearch({ from: "/file" });
  const navigate = useNavigate();
  const known = useQuery({ ...filesQuery(repo) }).data?.files.find((f) => f.path === file);
  const text = useQuery(fileQuery(repo, file, version));
  const history = useInfiniteQuery(versionsQuery(repo, file));
  const products = useQuery(productsQuery).data;
  const versions = useMemo(() => history.data?.pages.flatMap((p) => p.versions) ?? [], [history.data]);
  const at = version ? versions.findIndex((v) => v.id === version) : 0;
  const before = at >= 0 ? versions[at + 1] : undefined;
  const [comparing, setComparing] = useState(false);
  const old = useQuery({ ...fileQuery(repo, file, before?.id), enabled: !!before });
  const [panel, setPanel] = useState<"topics" | "versions">("topics");
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState<Showing | null>(null);
  const [active, setActive] = useState("");
  const main = useRef<HTMLElement>(null);
  /** The topic that was clicked. Near the end of a file it can't get to the top, so it stays marked until the person scrolls. */
  const clicked = useRef("");

  // Without the list of files, what the file says itself is enough to go by.
  const app = known?.app ?? (/^---\n[\s\S]*?^app:\s*["']?md2slides/m.test(text.data?.text ?? "") ? "slides" : "docs");
  const canvas = useMemo(() => (text.data ? canvasOf({ text: text.data.text, app, path: file }) : null), [text.data, app, file]);
  const was = useMemo(() => (old.data && before ? canvasOf({ text: old.data.text, app, path: file }) : null), [old.data, before, app, file]);
  const compared = useMemo(() => (canvas && was ? changesOf(canvas, was) : null), [canvas, was]);

  // The topic that is being read is marked in the list.
  useEffect(() => {
    const root = main.current;
    if (!root || !canvas) return;
    const sections = [...root.querySelectorAll<HTMLElement>("[data-topic]")];
    const mark = () => {
      const top = root.scrollHeight > root.clientHeight ? root.getBoundingClientRect().top : 0;
      const chosen = sections.find((s) => s.dataset.topic === clicked.current);
      const now = chosen ?? sections.findLast((s) => s.getBoundingClientRect().top - top < 140) ?? sections[0];
      setActive(now?.dataset.topic ?? "");
    };
    const free = () => { clicked.current = ""; };
    mark();
    for (const by of ["wheel", "touchmove", "keydown"]) addEventListener(by, free, { passive: true });
    root.addEventListener("scroll", mark, { passive: true });
    addEventListener("scroll", mark, { passive: true });
    return () => {
      for (const by of ["wheel", "touchmove", "keydown"]) removeEventListener(by, free);
      root.removeEventListener("scroll", mark);
      removeEventListener("scroll", mark);
    };
  }, [canvas]);
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (canvas && id) document.getElementById(id)?.scrollIntoView();
  }, [canvas === null]); // eslint-disable-line
  useEffect(() => {
    if (canvas) document.title = `${canvas.title} · Md2Magic`;
    return () => { document.title = "Md2Magic"; };
  }, [canvas]);

  const fileAt = useMemo(() => ({ repo, file }), [repo, file]);
  if (!user) return null;
  const go = (id: string) => {
    clicked.current = id;
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    window.history.replaceState(window.history.state, "", `#${encodeURIComponent(id)}`);
  };
  const choose = (v?: Version) => void navigate({ to: "/file", search: { repo, file, version: v && v.id !== versions[0]?.id ? v.id : undefined }, resetScroll: false });
  const counts = canvas && countOf(canvas.topics);
  const starts = Object.fromEntries((products ?? []).filter((p) => p.online).map((p) => [p.id, p.startUrl])) as Partial<Record<ProductId, string>>;
  const apps = appsFor(file);
  const current = versions[Math.max(0, at)];
  const editAt = (id: ProductId) => (version || !starts[id] ? undefined : openUrl(starts[id], repo, file));
  return (
    <FileAt value={fileAt}>
    <EditAt value={editAt}>
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:px-4">
        <Logo short />
        <span className="mx-2 h-5 w-px shrink-0 bg-border max-sm:mx-1" aria-hidden />
        <Button variant="ghost" size="sm" asChild className="min-w-0 shrink text-muted-foreground"><Link to="/dashboard" search={{ repo }}><ArrowLeft /> <span className="truncate">{repo.split("/")[1]}</span></Link></Button>
        <span className="flex-1" />
        <Finder user={user.login} repo={repo} />
        <ThemeToggle />
        <UserMenu user={user} />
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[18rem_minmax(0,1fr)] lg:content-stretch">
        <aside className="flex min-h-0 flex-col border-b lg:border-r lg:border-b-0">
          <div role="tablist" aria-label="Beside the canvas" className="flex shrink-0 gap-1 border-b p-2">
            {([["topics", "Topics", ListTree], ["versions", "Versions", History]] as const).map(([id, name, Icon]) => (
              <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={panel === id} aria-controls="panel" onClick={() => setPanel(id)} className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${panel === id ? "bg-accent" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" aria-hidden /> {name}</button>
            ))}
          </div>
          <div id="panel" role="tabpanel" aria-labelledby={`tab-${panel}`} className="flex min-h-0 flex-1 flex-col max-lg:max-h-72">
            {panel === "topics"
              ? <Topics canvas={canvas} query={query} setQuery={setQuery} active={active} changes={compared?.changes} go={go} present={setShowing} />
              : <Versions list={versions} current={current} history={history} choose={choose} />}
          </div>
        </aside>
        <main ref={main} className="min-h-0 bg-muted/40 lg:overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 p-3 pb-16 sm:p-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{canvas?.title ?? known?.title ?? file.split("/").pop()}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  <a href={`https://github.com/${repo}/blob/${version ?? "HEAD"}/${file.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 hover:text-foreground"><span className="shrink-0 [&_svg]:size-3.5"><GitHubIcon /></span><span className="truncate">{file}</span></a>
                  {current && <span>· changed {ago(current.date)} by {current.author}</span>}
                </p>
                {counts && <ul aria-label="In this file" className="mt-3 flex flex-wrap gap-2">{KINDS.map((k) => counts[k.id] > 0 && <Chip key={k.id} kind={k} count={counts[k.id]} />)}</ul>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {apps.some((p) => starts[p.id]) && (
                  <div role="group" aria-label="Edit this file as" className="flex items-center rounded-lg border bg-background p-0.5 dark:bg-input/30">
                    <span className="flex items-center gap-1.5 px-2.5 text-sm text-muted-foreground"><Pencil className="size-3.5" aria-hidden /> Edit as</span>
                    {apps.map((p) => starts[p.id] && <Button key={p.id} variant="ghost" size="sm" asChild><a href={openUrl(starts[p.id]!, repo, file)} title={`Edit in ${p.name}`}><p.icon className={p.color} /> {EDIT[p.id]}</a></Button>)}
                  </div>
                )}
                <CopyForAi repo={repo} file={file} />
              </div>
            </div>

            {version && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-docs/40 bg-docs/10 px-4 py-3 text-sm">
                <p className="min-w-0"><strong className="font-semibold">An earlier version</strong>{current && at >= 0 ? <> from {day(current.date)}: {current.message}</> : <> ({version.slice(0, 7)})</>}</p>
                <Button size="sm" onClick={() => choose()}>Back to the latest</Button>
              </div>
            )}
            {compared && (compared.changes.size > 0 || compared.removed.length > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5 text-sm">
                <p className="min-w-0 text-muted-foreground"><GitCompareArrows className="mr-2 inline size-4" aria-hidden />{current?.message ? <>“{current.message}”</> : "This version"} changed {[...compared.changes.keys()].map((id) => canvas!.topics.find((t) => t.id === id)!.title).concat(compared.removed.map((t) => `${t.title} (removed)`)).slice(0, 4).join(", ")}{compared.changes.size + compared.removed.length > 4 ? " and more" : ""}</p>
                <Button size="sm" variant={comparing ? "default" : "outline"} aria-pressed={comparing} onClick={() => setComparing(!comparing)}>{comparing ? "Hide what it was" : "Show what it was"}</Button>
              </div>
            )}

            {text.isPending && Array.from({ length: 3 }, (_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />)}
            {text.isError && !text.data && (
              <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-4 py-14 text-center text-sm">
                <p>{text.error.message === "Not Found" ? (version ? "The file was not there in this version." : "This file is not in the repository. It may have been moved or renamed.") : `The file could not be loaded: ${text.error.message}`}</p>
                <Button variant="outline" onClick={() => void text.refetch()}><RefreshCw /> Try again</Button>
              </div>
            )}
            {canvas && !canvas.topics.length && <p className="rounded-2xl border border-dashed bg-card px-4 py-14 text-center text-sm text-muted-foreground">This file is empty.</p>}
            {canvas?.topics.map((t) => <TopicCard key={t.id} topic={t} change={compared?.changes.get(t.id)} was={comparing ? was?.topics.find((o) => o.id === t.id) : undefined} present={setShowing} />)}
            {comparing && compared?.removed.map((t) => <TopicCard key={`gone-${t.id}`} topic={t} change="removed" present={setShowing} />)}
          </div>
        </main>
      </div>
      {showing && <PresentFrame show={showing} onClose={() => setShowing(null)} />}
    </div>
    </EditAt>
    </FileAt>
  );
}

/** What to paste into an AI tool, so that it learns the format before it changes the file. */
function CopyForAi({ repo, file }: { repo: string; file: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = async () => {
    const text = `Work on the file ${file} in the GitHub repository ${repo}. It holds a document, its architecture diagrams and its slides in one Markdown file.\n\nFirst read ${location.origin}/llms-full.txt, which explains the format and links to the full languages of diagrams and slides. Tools for UTCP clients are listed at ${location.origin}/utcp.json. Keep the headings of the topics, and only write facts that are in the repository or that I gave you.\n\nWhat I want: `;
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState(""), 2500);
  };
  return <Button variant="outline" title="Copy instructions for ChatGPT, Claude, Codex and others" onClick={() => void copy()}>{state === "copied" ? <Check /> : <Sparkles />} <span aria-live="polite">{state === "copied" ? "Copied, now paste it" : state === "failed" ? "Could not copy" : "Copy for AI"}</span></Button>;
}

function Chip({ kind: k, count }: { kind: (typeof KINDS)[number]; count: number }) {
  const app = productInfo(k.id)!;
  return <li className="flex h-7 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium"><k.icon className={`size-3.5 ${app.color}`} aria-hidden /> {k.id === "docs" ? "Document" : `${count} ${count === 1 ? k.one : k.many}`}</li>;
}

const CHANGE: Record<Change | "removed", [string, string]> = {
  new: ["New", "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"],
  changed: ["Changed", "bg-docs/15 text-docs"],
  removed: ["Removed", "bg-destructive/15 text-destructive"],
};

function TopicCard({ topic: t, change, was, present }: { topic: Topic; change?: Change | "removed"; was?: Topic; present(s: Showing): void }) {
  const [then, setThen] = useState(false);
  const changed = change === "changed" && !!was;
  const shown = changed && then ? was! : t;
  return (
    <section id={change === "removed" ? undefined : t.id} data-topic={change === "removed" ? undefined : t.id} aria-label={t.title} className={`scroll-mt-4 overflow-hidden rounded-2xl border bg-card ${change === "removed" ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-4 sm:px-6 sm:pt-5">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-balance sm:text-xl">{t.title}</h2>
        {change && <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${CHANGE[change][1]}`}>{CHANGE[change][0]}</span>}
        {changed && (
          <div role="group" aria-label="Show this topic" className="ml-auto flex rounded-lg border p-0.5">
            {([[true, "Before"], [false, "After"]] as const).map(([v, name]) => <button key={name} type="button" aria-pressed={then === v} onClick={() => setThen(v)} className={`h-7 rounded-md px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${then === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
          </div>
        )}
      </div>
      <div className="space-y-5 px-4 pt-3 pb-5 sm:px-6 sm:pb-6">
        {/* A part that stays the same keeps its frame when only the text around it changes. */}
        {shown.parts.map((p, i) => <PartView key={`${p.kind}${i}`} part={p} present={present} />)}
      </div>
    </section>
  );
}

/** An example of the format in a document, drawn like a file of its own. */
function SampleView({ source, present }: { source: string; present(s: Showing): void }) {
  const canvas = useMemo(() => canvasOf({ text: source, app: "docs", path: "example.md" }), [source]);
  return (
    <EditAt value={() => undefined}>
      <div className="space-y-4 rounded-xl border border-dashed p-4">
        {canvas.topics.map((t) => (
          <div key={t.id} className="space-y-3">
            <p className="font-semibold">{t.title}</p>
            {t.parts.map((p, i) => <PartView key={`${p.kind}${i}`} part={p} present={present} />)}
          </div>
        ))}
      </div>
    </EditAt>
  );
}

function PartView({ part: p, present }: { part: Part; present(s: Showing): void }) {
  const preview = useCallback((source: string): ReactNode => <SampleView source={source} present={present} />, [present]);
  const edit = useContext(EditAt);
  if (p.kind === "text") return <DocumentText md={p.md} preview={preview} />;
  const app = p.kind === "slides" ? "slides" : p.app;
  const info = productInfo(app)!;
  const base = { app, name: p.name, md: p.md } as const;
  return (
    <figure className="overflow-hidden rounded-xl border">
      <figcaption className="flex items-center gap-2 border-b bg-muted/40 py-1.5 pr-1.5 pl-3 text-xs text-muted-foreground">
        <info.icon className={`size-3.5 shrink-0 ${info.color}`} aria-hidden />
        <span className="min-w-0 flex-1 truncate">{p.kind === "slides" ? `${p.titles.length} ${p.titles.length === 1 ? "slide" : "slides"}` : "Diagram"}</span>
        {p.kind === "diagram" && p.app === "arch" && <Button variant="ghost" size="sm" onClick={() => present({ ...base, mode: "live" })}><Activity /> Live traffic</Button>}
        <Button variant="ghost" size="sm" onClick={() => present({ ...base, mode: "present" })}><Play /> Present</Button>
        {edit(app) && <Button variant="ghost" size="sm" asChild><a href={edit(app)} title={`Edit in ${info.name}`}><Pencil /> Edit</a></Button>}
      </figcaption>
      <Embed show={{ ...base, mode: "view" }} onOpen={(index) => present({ ...base, mode: "present", index })} />
    </figure>
  );
}

function Topics({ canvas, query, setQuery, active, changes, go, present }: { canvas: Canvas | null; query: string; setQuery(q: string): void; active: string; changes?: Map<string, Change>; go(id: string): void; present(s: Showing): void }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (s: string) => words.every((w) => s.toLowerCase().includes(w));
  const deck = canvas?.topics.length === 1 && canvas.topics[0].parts.length === 1 && canvas.topics[0].parts[0].kind === "slides" ? canvas.topics[0].parts[0] : undefined;
  const topics = canvas?.topics.filter((t) => !words.length || has(`${t.title} ${t.raw}`)) ?? [];
  /** Where a word stands in the text, when it is not in the title. */
  const found = (t: Topic) => {
    if (!words.length || has(t.title)) return "";
    const line = t.raw.split("\n").find((l) => words.some((w) => l.toLowerCase().includes(w))) ?? "";
    return plain(line.replace(/^[\s#>|-]+/, "")).slice(0, 90);
  };
  const row = "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
  return (
    <>
      <div className="relative shrink-0 p-2 pb-1">
        <Search className="pointer-events-none absolute top-4.5 left-4.5 size-4 text-muted-foreground" aria-hidden />
        <Input type="search" aria-label="Search this file" placeholder="Search this file" className="h-9 pl-9" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && topics[0] && go(topics[0].id)} />
      </div>
      <nav aria-label="Topics" className="min-h-0 flex-1 overflow-y-auto p-2">
        {canvas && !topics.length && <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">{words.length ? `Nothing in this file matches “${query}”.` : "There are no topics yet."}</p>}
        {deck ? deck.titles.map((title, i) => has(title) && (
          <button key={i} type="button" onClick={() => present({ app: "slides", name: deck.name, md: deck.md, mode: "present", index: i })} className={`${row} hover:bg-accent/60`}><span className="w-6 shrink-0 text-xs text-muted-foreground tabular-nums">{i + 1}</span><span className="min-w-0 truncate">{title}</span></button>
        )) : topics.map((t) => {
          const counts = countOf([t]);
          const change = changes?.get(t.id);
          const hit = found(t);
          return (
            <button key={t.id} type="button" aria-current={active === t.id ? "location" : undefined} onClick={() => go(t.id)} className={`${row} ${active === t.id ? "bg-accent font-medium" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"}`}>
              <span className="min-w-0 flex-1"><span className="block truncate">{t.title}</span>{hit && <span className="block truncate text-xs font-normal text-muted-foreground">{hit}</span>}</span>
              {change && <span className={`size-1.5 shrink-0 rounded-full ${change === "new" ? "bg-emerald-500" : "bg-docs"}`}><span className="sr-only">{CHANGE[change][0]}</span></span>}
              <span className="flex shrink-0 gap-1">{KINDS.map((k) => counts[k.id] > 0 && <k.icon key={k.id} className={`size-3.5 ${productInfo(k.id)!.color}`} aria-label={`has ${k.many}`} />)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

function Versions({ list, current, history, choose }: { list: Version[]; current?: Version; history: { isPending: boolean; isError: boolean; hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage(): unknown }; choose(v: Version): void }) {
  if (history.isPending) return <div className="space-y-2 p-3">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />)}</div>;
  if (history.isError) return <p className="p-5 text-sm text-muted-foreground">The versions could not be loaded from GitHub.</p>;
  if (!list.length) return <p className="p-5 text-sm text-muted-foreground">No commit has changed this file yet.</p>;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-2">
      <ol aria-label="Versions">
        {list.map((v, i) => (
          <li key={v.id} className="relative">
            {i + 1 < list.length && <span aria-hidden className="absolute top-7 -bottom-2 left-[1.05rem] w-px bg-border" />}
            <button type="button" aria-current={v.id === current?.id || undefined} title={day(v.date)} onClick={() => choose(v)} className={`flex w-full gap-3 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${v.id === current?.id ? "bg-accent" : "hover:bg-accent/60"}`}>
              <span aria-hidden className={`relative z-1 mt-1.5 size-3 shrink-0 rounded-full border-2 ${v.id === current?.id ? "border-primary bg-primary" : "border-muted-foreground/60 bg-background"}`} />
              <span className="min-w-0"><span className="line-clamp-2 text-sm leading-snug">{v.message || "No message"}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{i === 0 && "Latest · "}{ago(v.date)} · {v.author}</span></span>
            </button>
          </li>
        ))}
      </ol>
      {history.hasNextPage && <Button variant="ghost" className="mt-1 w-full" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>Older versions</Button>}
    </div>
  );
}
