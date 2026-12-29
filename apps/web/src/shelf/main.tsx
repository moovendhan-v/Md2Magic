import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, ChevronsUpDown, FolderGit2, LoaderCircle, Lock, RefreshCw, Search } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { GitHubIcon } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, type FileEntry, fileQuery, filesQuery, imageQuery, meQuery, reposQuery, saveBlob, saveFiles, versionsQuery } from "@/lib/api";
import { chooseRepo, chosenRepo, useChosenRepo } from "@/lib/chosen";
import { infoOf, suiteInfo } from "@/lib/products";
import { ago } from "@/lib/time";
import "../index.css";

/*
 * The repository that all apps work in, for an app of the suite to have in a frame. The login stays here: the app
 * never gets it, and only reads the files and the pictures of the chosen repository.
 *   to the app:    { type: "md2magic:ready" }
 *   from the app:  { type: "md2magic:shelf", mode: "repos" | "files", dark? }
 *                  With mode "files", `only` is the app whose files are shown.
 *   to the app:    { type: "md2magic:repo", repo } when someone chose another one
 *   to the app:    { type: "md2magic:picked", repo, path, app, title, text } when someone chose a file
 *   from the app:  { type: "md2magic:ask", id, what: "files" }, { …, what: "file", path, version? } { …, what: "versions", path } or { …, what: "picture", path }
 *   to the app:    { type: "md2magic:answer", id, repo, value } or { …, error }. The value of a picture is a Blob
 * Saving is always done here, by the person: the app says what, and they see where it goes and press the button.
 *   from the app:  { type: "md2magic:shelf", mode: "save", dark?, file: { name, text, path?, base?, extras? } }
 *                  `path` and `base`: where the text came from and what it was then. `extras`: what more there is, in words.
 *   to the app:    { type: "md2magic:extras" }, answered with { type: "md2magic:extras", files: [{ name, data: Blob }] } or { …, error }
 *   to the app:    { type: "md2magic:saved", repo, path, text }, and { type: "md2magic:close" }
 * gateway.ts lets only the addresses below this one have it in a frame, and only those are heard.
 */
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
let app = "";
const inSuite = (origin: string) => {
  const { protocol, hostname, port } = new URL(origin);
  return protocol === location.protocol && port === location.port && hostname.endsWith(`.${location.hostname}`);
};
const tell = (message: object) => { if (app) parent.postMessage(message, app); };
const PICTURE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const READS = /\.(md|markdown|dbml)$/i;

/** The APIs that were read. Their other parts can be in files of their own, and those that they name are read too. */
const given: string[] = [];
const isNamed = (path: string) => /\.(ya?ml|json)$/i.test(path) && !/(^|\/)\./.test(path) && given.some((text) => text.includes(`/${path.split("/").pop()}`) || text.includes(`$ref: ${path.split("/").pop()}`) || new RegExp(`\\$ref["']?\\s*:\\s*["']${path.split("/").pop()!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(text));

async function answer(what: unknown, path: unknown, version: unknown) {
  const repo = chosenRepo();
  if (!repo) throw new Error("No repository is chosen yet.");
  if (what === "files") return { repo, value: (await client.fetchQuery(filesQuery(repo))).files.map(({ path, title, app, site }) => ({ path, title, app: site ?? app })) };
  if (what === "picture") {
    if (typeof path !== "string" || !PICTURE.test(path)) throw new Error("Only pictures can be read like this.");
    return { repo, value: await client.fetchQuery(imageQuery(repo, path)) };
  }
  // Any Markdown file, and of the others only those that the list has, such as the description of an API.
  const at = version === undefined ? undefined : String(version);
  if ((what !== "file" && what !== "versions") || typeof path !== "string" || (at !== undefined && !/^[0-9a-f]{40,64}$/.test(at)) || !(READS.test(path) || isNamed(path) || (await client.fetchQuery(filesQuery(repo))).files.some((f) => f.path === path))) throw new Error("Only Markdown files can be read.");
  if (what === "versions") return { repo, value: (await client.fetchInfiniteQuery({ ...versionsQuery(repo, path), pages: 3, staleTime: 1000 })).pages.flatMap((p) => p.versions) };
  // What another app has just saved is to be seen at once.
  const { text } = await client.fetchQuery(at ? fileQuery(repo, path, at) : { ...fileQuery(repo, path), staleTime: 1000 });
  if (/\.(ya?ml|json|md|markdown)$/i.test(path)) given.push(text);
  return { repo, value: text };
}

type Mode = "repos" | "files" | "save";
/** What an app gives to be saved. */
interface ToSave { name: string; text: string; path?: string; base?: string; extras?: string }
interface Shown { mode: Mode; only?: string; file?: ToSave }
let shown: Shown | null = null;
const words = (v: unknown) => (typeof v === "string" ? v : undefined);
/** The files that the app was asked to make. */
let made: ((m: { files?: unknown; error?: unknown }) => void) | undefined;
let show: (s: typeof shown) => void = () => {};
addEventListener("message", ({ source, origin, data }: MessageEvent) => {
  if (source !== parent || parent === window || !inSuite(origin) || typeof data?.type !== "string") return;
  app = origin;
  if (data.type === "md2magic:shelf") {
    document.documentElement.classList.toggle("dark", !!data.dark);
    document.documentElement.style.colorScheme = data.dark ? "dark" : "light";
    const f = data.mode === "save" && typeof data.file?.text === "string" ? data.file : undefined;
    show((shown = { mode: f ? "save" : data.mode === "files" ? "files" : "repos", only: words(data.only), file: f && { name: words(f.name) ?? "page.md", text: f.text, path: words(f.path), base: words(f.base), extras: words(f.extras)?.slice(0, 80) } }));
  } else if (data.type === "md2magic:extras") {
    made?.(data);
  } else if (data.type === "md2magic:ask") {
    answer(data.what, data.path, data.version).then(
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
          {onBack && <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={onBack}><ArrowLeft /></Button>}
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

function Files({ repo, only, onChange }: { repo: string; only?: string; onChange(): void }) {
  const files = useQuery(filesQuery(repo));
  const [query, setQuery] = useState("");
  const [opening, setOpening] = useState("");
  const [failed, setFailed] = useState("");
  const found = files.data?.files.filter((f) => (!only || (f.site ?? f.app) === only) && `${f.title} ${f.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  const pick = async (f: FileEntry) => {
    setOpening(f.path);
    setFailed("");
    try {
      const { text } = await client.fetchQuery(fileQuery(repo, f.path));
      tell({ type: "md2magic:picked", repo, path: f.path, app: f.site ?? f.app, title: f.title, text });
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
      {found && !found.length && <p className="px-2.5 py-3 text-sm text-muted-foreground">{query ? "No file matches." : only ? `There is no file for ${suiteInfo(only)?.name ?? "this app"} in this repository yet.` : "There are no Markdown files in this repository yet."}</p>}
      <ul>
        {found?.map((f) => {
          const info = infoOf(f);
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

const cleanPath = (path: string) => path.trim().replace(/^\/+/, "").replace(/\/{2,}/g, "/");
type Step = { at: "write" } | { at: "work"; says: string } | { at: "sure"; says: string } | { at: "done"; sha: string; branch: string; path: string; more: number };

/** One commit on the main branch, after someone saw where it goes. */
function Save({ repo, file, onChange }: { repo: string; file: ToSave; onChange(): void }) {
  const end = /\.\w+$/.exec(file.path ?? file.name)?.[0] ?? ".md";
  /** The file is only its own in the repository that it came from. */
  const [home] = useState(repo);
  const [path, setPath] = useState(file.path ?? file.name);
  const [message, setMessage] = useState("");
  const [extras, setExtras] = useState(false);
  const [step, setStep] = useState<Step>({ at: "write" });
  const [failed, setFailed] = useState("");
  const to = cleanPath(path);
  const ends = to.toLowerCase().endsWith(end.toLowerCase());
  const said = message.trim() || `${file.path === to ? "Update" : "Add"} ${to.split("/").pop()}`;
  const folder = `${to.replace(/\.\w+$/, "")}-images`;
  const save = async (sure: boolean) => {
    setFailed("");
    setStep({ at: "work", says: "Looking at the repository" });
    try {
      const now = await client.fetchQuery({ ...fileQuery(repo, to), staleTime: 0 }).then((f) => f.text, (e: unknown) => { if (e instanceof ApiError && e.status === 404) return null; throw e; });
      const own = home === repo && file.path === to;
      if (!sure && now !== null && now !== file.text && !(own && now === file.base)) {
        return setStep({ at: "sure", says: own ? "This file was changed on GitHub after you opened it. Your text will take the place of that change. The old text stays in the history of the file." : "There is already another file with this name. Your text will take its place. The old text stays in its history." });
      }
      let files: { name: string; data: Blob }[] = [];
      if (extras) {
        setStep({ at: "work", says: "Making the files" });
        files = await new Promise((done, fail) => {
          const timer = setTimeout(() => fail(new Error("Making the files took too long.")), 180_000);
          made = (m) => {
            clearTimeout(timer);
            made = undefined;
            if (Array.isArray(m.files) && m.files.length && m.files.every((f) => f?.data instanceof Blob && !/^\.|[/\\\x00-\x1f]/.test(f.name))) done(m.files);
            else fail(new Error(words(m.error) ?? "The files could not be made."));
          };
          tell({ type: "md2magic:extras" });
        });
      }
      const all = [{ path: to, data: new Blob([file.text]) }, ...files.map((f) => ({ path: `${folder}/${f.name}`, data: f.data }))];
      const blobs: { path: string; sha: string }[] = [];
      for (const [i, f] of all.entries()) {
        setStep({ at: "work", says: all.length > 1 ? `Saving ${i + 1} of ${all.length}` : "Saving" });
        blobs.push({ path: f.path, sha: (await saveBlob(repo, f.data)).sha });
      }
      const { sha, branch } = await saveFiles(repo, { message: said, replace: sure || now !== null, files: blobs });
      client.setQueryData(fileQuery(repo, to).queryKey, { text: file.text });
      void client.invalidateQueries({ queryKey: ["files", repo] });
      tell({ type: "md2magic:saved", repo, path: to, text: file.text });
      setStep({ at: "done", sha, branch, path: to, more: files.length });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409 && /already there/.test(e.message)) return setStep({ at: "sure", says: `${e.message}. The new files will take their place. The old ones stay in the history.` });
      setFailed((e as Error).message);
      setStep({ at: "write" });
    }
  };
  if (step.at === "done") {
    return (
      <main className="flex h-dvh flex-col items-start justify-center gap-3 bg-background p-6 text-foreground">
        <span className="grid size-10 place-items-center rounded-full bg-emerald-600 text-white"><Check className="size-5" aria-hidden /></span>
        <div role="status"><h1 className="text-lg font-semibold">Saved to {repo.split("/")[1]}</h1><p className="mt-1 text-sm [overflow-wrap:anywhere] text-muted-foreground">{step.path}{step.more > 0 && ` and ${step.more} ${step.more === 1 ? "file" : "files"} in ${folder}`}, on the branch {step.branch}. Your other apps have it now.</p></div>
        <div className="flex flex-wrap gap-2"><Button autoFocus onClick={() => tell({ type: "md2magic:close" })}>Done</Button><Button variant="outline" asChild><a href={`https://github.com/${repo}/commit/${step.sha}`} target="_blank" rel="noopener noreferrer"><GitHubIcon /> See it on GitHub</a></Button></div>
      </main>
    );
  }
  const busy = step.at === "work";
  const label = "text-sm font-medium";
  return (
    <main className="h-dvh overflow-y-auto bg-background p-5 text-foreground">
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (to && ends && !busy) void save(step.at === "sure"); }}>
        <div className="grid gap-1.5">
          <span className={label} id="repo">Repository</span>
          <button type="button" aria-describedby="repo" disabled={busy} className={`${row} h-10 border`} title="Choose another one for all apps" onClick={onChange}><FolderGit2 className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 truncate text-sm">{repo}</span><ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden /></button>
        </div>
        <div className="grid gap-1.5">
          <label className={label} htmlFor="path">Folder and name</label>
          <Input id="path" className="h-10 font-mono text-[13px]" spellCheck={false} autoComplete="off" disabled={busy} value={path} aria-invalid={!ends} onChange={(e) => { setPath(e.target.value); setStep({ at: "write" }); }} />
          {!ends && <p className="text-sm text-destructive">The name has to end with {end}</p>}
        </div>
        <div className="grid gap-1.5">
          <label className={label} htmlFor="message">What did you change? <span className="font-normal text-muted-foreground">Optional</span></label>
          <Input id="message" className="h-10" maxLength={200} disabled={busy} placeholder={said} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        {file.extras && <label className="flex min-h-10 cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-sm"><input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-blue-600" checked={extras} disabled={busy} onChange={(e) => { setExtras(e.target.checked); setStep({ at: "write" }); }} /><span className="min-w-0"><span className="block font-medium">{file.extras}</span><span className="block text-xs [overflow-wrap:anywhere] text-muted-foreground">They go into {folder}/</span></span></label>}
        {step.at === "sure" && <p role="alert" className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-sm">{step.says}</p>}
        {failed && <p role="alert" className="text-sm text-destructive">{failed}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="lg" disabled={busy || !to || !ends}>{busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <GitHubIcon />}{step.at === "work" ? step.says : step.at === "sure" ? "Replace it" : "Save"}</Button>
          <Button type="button" variant="ghost" size="lg" disabled={busy} onClick={() => tell({ type: "md2magic:close" })}>Cancel</Button>
        </div>
      </form>
    </main>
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
  // Behind the list of repositories, so that what was written in it is still there.
  if (now.mode === "save" && now.file && repo) return <><div className={choosing ? "hidden" : ""}><Save key={now.file.text} repo={repo} file={now.file} onChange={() => setChoosing(true)} /></div>{choosing && <Repos onBack={() => setChoosing(false)} />}</>;
  return now.mode === "repos" || !repo || choosing ? <Repos onBack={now.mode !== "repos" && repo ? () => setChoosing(false) : undefined} /> : <Files key={repo} repo={repo} only={now.only} onChange={() => setChoosing(true)} />;
}

createRoot(document.getElementById("root")!).render(<QueryClientProvider client={client}><Shelf /></QueryClientProvider>);
