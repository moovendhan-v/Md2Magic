import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, ChevronsUpDown, FolderGit2, LoaderCircle, Lock, RefreshCw, Search } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { GitHubIcon } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type FileEntry, fileQuery, filesQuery, meQuery, reposQuery } from "@/lib/api";
import { chooseRepo, chosenRepo, useChosenRepo } from "@/lib/chosen";
import { productInfo } from "@/lib/products";
import { ago } from "@/lib/time";
import "../index.css";

/*
 * The repository that all apps work in, for an app of the suite to have in a frame. The login stays here: the app
 * never gets it, and only reads the Markdown files of the chosen repository.
 *   to the app:    { type: "md2magic:ready" }
 *   from the app:  { type: "md2magic:shelf", mode: "repos" | "files", dark? }
 *   to the app:    { type: "md2magic:repo", repo } when someone chose another one
 *   to the app:    { type: "md2magic:picked", repo, path, app, title, text } when someone chose a file
 *   from the app:  { type: "md2magic:ask", id, what: "files" } or { …, what: "file", path }
 *   to the app:    { type: "md2magic:answer", id, repo, value } or { …, error }
 * gateway.ts lets only the addresses below this one have it in a frame, and only those are heard.
 */
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
let app = "";
const inSuite = (origin: string) => {
  const { protocol, hostname, port } = new URL(origin);
  return protocol === location.protocol && port === location.port && hostname.endsWith(`.${location.hostname}`);
};
const tell = (message: object) => { if (app) parent.postMessage(message, app); };
const READS = /\.(md|markdown|dbml)$/i;

async function answer(what: unknown, path: unknown) {
  const repo = chosenRepo();
  if (!repo) throw new Error("No repository is chosen yet.");
  if (what === "files") return { repo, value: (await client.fetchQuery(filesQuery(repo))).files.map(({ path, title, app }) => ({ path, title, app })) };
  // Any Markdown file, and of the others only those that the list has, such as the description of an API.
  if (what !== "file" || typeof path !== "string" || !(READS.test(path) || (await client.fetchQuery(filesQuery(repo))).files.some((f) => f.path === path))) throw new Error("Only Markdown files can be read.");
  return { repo, value: (await client.fetchQuery(fileQuery(repo, path))).text };
}

type Mode = "repos" | "files";
let shown: { mode: Mode } | null = null;
let show: (s: typeof shown) => void = () => {};
addEventListener("message", ({ source, origin, data }: MessageEvent) => {
  if (source !== parent || parent === window || !inSuite(origin) || typeof data?.type !== "string") return;
  app = origin;
  if (data.type === "md2magic:shelf") {
    document.documentElement.classList.toggle("dark", !!data.dark);
    document.documentElement.style.colorScheme = data.dark ? "dark" : "light";
    show((shown = { mode: data.mode === "files" ? "files" : "repos" }));
  } else if (data.type === "md2magic:ask") {
    answer(data.what, data.path).then(
      (a) => tell({ type: "md2magic:answer", id: data.id, ...a }),
      (e: Error) => tell({ type: "md2magic:answer", id: data.id, error: e.message }),
    );
  }
});

const row = "flex w-full items-center gap-2.5 rounded-lg px-2.5 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";
const Wait = () => <p role="status" className="flex items-center gap-2 px-2.5 py-3 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> Loading</p>;
const Failed = ({ error, again }: { error: Error; again(): void }) => <div className="space-y-2 px-2.5 py-3 text-sm"><p>{error.message}</p><Button variant="outline" size="sm" onClick={again}>Try again</Button></div>;
function Find({ label, value, onChange }: { label: string; value: string; onChange(v: string): void }) {
  return <div className="relative"><Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" aria-hidden /><Input type="search" autoFocus aria-label={label} placeholder={label} className="h-9 pl-8" value={value} onChange={(e) => onChange(e.target.value)} /></div>;
}
const Panel = ({ head, children }: { head: ReactNode; children: ReactNode }) => <main className="flex h-dvh flex-col bg-background p-2 text-foreground"><div className="shrink-0 space-y-2 pb-2">{head}</div><div className="min-h-0 flex-1 overflow-y-auto">{children}</div></main>;

function Repos({ onBack }: { onBack?(): void }) {
  const repos = useQuery(reposQuery);
  const chosen = useChosenRepo();
  const [query, setQuery] = useState("");
  const found = repos.data?.filter((r) => `${r.id} ${r.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Panel head={(
      <>
        <div className="flex items-center gap-1.5 px-1 pt-1">
          {onBack && <Button variant="ghost" size="icon-sm" aria-label="Back to the files" onClick={onBack}><ArrowLeft /></Button>}
          <div className="min-w-0"><h1 className="text-sm font-semibold">Repository for all apps</h1><p className="text-xs text-muted-foreground">One at a time. Every app opens with it.</p></div>
        </div>
        <Find label="Find a repository" value={query} onChange={setQuery} />
      </>
    )}>
      {repos.isPending && <Wait />}
      {repos.isError && <Failed error={repos.error} again={() => void repos.refetch()} />}
      {found && !found.length && <p className="px-2.5 py-3 text-sm text-muted-foreground">No repository matches.</p>}
      <ul>
        {found?.map((r) => {
          const [owner, name] = r.id.split("/");
          return (
            <li key={r.id}>
              <button type="button" aria-current={r.id === chosen || undefined} className={`${row} min-h-11 py-1 ${r.id === chosen ? "bg-accent" : ""}`} onClick={() => { chooseRepo(r.id); tell({ type: "md2magic:repo", repo: r.id }); onBack?.(); }}>
                <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-sm font-medium"><span className="truncate">{name}</span>{r.private && <Lock className="size-3 shrink-0 text-muted-foreground" aria-label="Private" />}</span><span className="block truncate text-xs text-muted-foreground">{owner} · {ago(r.pushedAt)}</span></span>
                {r.id === chosen && <Check className="size-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Files({ repo, onChange }: { repo: string; onChange(): void }) {
  const files = useQuery(filesQuery(repo));
  const [query, setQuery] = useState("");
  const [opening, setOpening] = useState("");
  const [failed, setFailed] = useState("");
  const found = files.data?.files.filter((f) => `${f.title} ${f.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  const pick = async (f: FileEntry) => {
    setOpening(f.path);
    setFailed("");
    try {
      const { text } = await client.fetchQuery(fileQuery(repo, f.path));
      tell({ type: "md2magic:picked", repo, path: f.path, app: f.app, title: f.title, text });
    } catch (e) {
      setFailed(`${f.path} could not be opened: ${(e as Error).message}`);
    }
    setOpening("");
  };
  return (
    <Panel head={(
      <>
        <div className="flex items-center gap-1">
          <button type="button" className={`${row} h-10 min-w-0 flex-1`} title={`${repo}. Choose another one for all apps`} onClick={onChange}><FolderGit2 className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 truncate text-sm font-medium">{repo.split("/")[1]}</span><ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden /></button>
          <Button variant="ghost" size="icon" aria-label="Look for changes" title="Look for changes" disabled={files.isFetching} onClick={() => void files.refetch()}><RefreshCw className={files.isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button>
        </div>
        <Find label="Find a file" value={query} onChange={setQuery} />
        {failed && <p role="alert" className="px-1 text-sm text-destructive">{failed}</p>}
      </>
    )}>
      {files.isPending && <Wait />}
      {files.isError && <Failed error={files.error} again={() => void files.refetch()} />}
      {found && !found.length && <p className="px-2.5 py-3 text-sm text-muted-foreground">{query ? "No file matches." : "There are no Markdown files in this repository yet."}</p>}
      <ul>
        {found?.map((f) => {
          const info = productInfo(f.app)!;
          return (
            <li key={f.path}>
              <button type="button" disabled={!!opening} className={`${row} min-h-11 py-1`} onClick={() => void pick(f)}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-md ${info.field}`}>{opening === f.path ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <info.icon className="size-4" aria-hidden />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{f.title}</span><span className="block truncate text-xs text-muted-foreground">{f.path}</span></span>
                <span className="sr-only">{info.makes}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Shelf() {
  const [now, setNow] = useState(shown);
  const [choosing, setChoosing] = useState(false);
  const me = useQuery(meQuery);
  const repo = useChosenRepo();
  useEffect(() => {
    show = (s) => { setNow(s); setChoosing(false); };
    if (parent !== window) parent.postMessage({ type: "md2magic:ready" }, "*");
    // Someone signed in on the other page.
    const look = () => { if (!client.getQueryData(meQuery.queryKey)?.user) void client.invalidateQueries({ queryKey: ["me"] }); };
    addEventListener("focus", look);
    document.addEventListener("visibilitychange", look);
    return () => { removeEventListener("focus", look); document.removeEventListener("visibilitychange", look); };
  }, []);
  if (!now) return null;
  if (me.isPending) return <Wait />;
  if (me.isError) return <Failed error={me.error} again={() => void me.refetch()} />;
  if (!me.data.user) {
    return (
      <main className="flex h-dvh flex-col items-start justify-center gap-3 bg-background p-5 text-foreground">
        <h1 className="font-semibold">Work in your repository</h1>
        <p className="text-sm text-muted-foreground">Sign in to Md2Magic once. Then every app opens the files of the repository you choose.</p>
        <Button asChild><a href="/login" target="_blank" rel="noopener"><GitHubIcon /> Sign in with GitHub</a></Button>
      </main>
    );
  }
  return now.mode === "repos" || !repo || choosing ? <Repos onBack={now.mode === "files" && repo ? () => setChoosing(false) : undefined} /> : <Files key={repo} repo={repo} onChange={() => setChoosing(true)} />;
}

createRoot(document.getElementById("root")!).render(<QueryClientProvider client={client}><Shelf /></QueryClientProvider>);
