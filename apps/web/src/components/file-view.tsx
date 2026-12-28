import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Code, GitCompareArrows, History, ListTree, Pencil, RefreshCw, Route, Sparkles, Video } from "lucide-react";
import { type ReactNode, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { GitHubIcon } from "@/components/brand";
import { FileAt, TextLanguage } from "@/components/document-text";
import { type Answer, FileFrom, PresentFrame, type Showing } from "@/components/embed";
import { EditAt } from "@/components/file-part";
import { type InLanguages, LanguageNotes, LanguageSwitch, type Read, useLanguages, useSamePlace } from "@/components/languages";
import { RunFile, RunTopic, useRunbook } from "@/components/runbook";
import { AdrHead, DecisionChip, Decisions } from "@/components/decisions";
import { Side } from "@/components/side";
import { Chip, KINDS, QuizChip, TopicCard, Topics, useReading } from "@/components/topics";
import { TourOf } from "@/components/tour";
import { Button } from "@/components/ui/button";
import { fileQuery, filesQuery, productsQuery, savedVoice, type Version, versionsQuery } from "@/lib/api";
import { appOf, canvasOf, changesOf, countOf, type Part } from "@/lib/canvas";
import { inLanguage, isEnglish } from "@/lib/languages";
import { appsFor, openUrl, type ProductId } from "@/lib/products";
import { ago } from "@/lib/time";
import { hashOf } from "@/lib/voice-file";
import { unlock, voices } from "@/lib/voices";

const SITE = "https://md2magic.cybertechmind.com";
const EDIT: Record<ProductId, string> = { docs: "Document", slides: "Slides", arch: "Diagram", db: "Database", api: "API" };
const day = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

interface Props {
  repo: string;
  file: string;
  version?: string;
  onVersion(id?: string): void;
  header: ReactNode;
  /** More buttons beside the title. */
  actions?(about: { file: string; title: string; app: ProductId }): ReactNode;
  /** It is a file on this computer, shown in VS Code. */
  local?: boolean;
  /** Someone is writing in it, so the voice for a tour can wait. */
  busy?: boolean;
}

/** A file of a repository, in the language that `lang` asks for if there is one. */
export function FileView({ lang, onLanguage, ...props }: Props & { lang?: string; /** Opens a file, or its translation. */ onLanguage(file: string, lang?: string): void }) {
  const { repo, file, local } = props;
  const useText = (path?: string): Read => {
    // On this computer, only the file itself can be read.
    const { data, error } = useQuery({ ...fileQuery(repo, path ?? ""), enabled: !!path && (!local || path === file) });
    return { text: data?.text, error };
  };
  const languages = useLanguages(file, lang, useText, onLanguage);
  if (!languages) return <div className="flex min-h-dvh flex-col">{props.header}<div role="status" aria-label="Loading" className="m-6 h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" /></div>;
  return <OneFile {...props} file={languages.path} languages={languages} />;
}

/** An API can be in many files. Only such files are given to it, and only from this repository. */
function besides(file: string, path: string) {
  const at = file.split("/").slice(0, -1);
  for (const p of path.split("/")) if (p !== "..") { if (p && p !== ".") at.push(p); } else if (!at.length) throw new Error("It is outside of the repository."); else at.pop();
  if (!/\.(ya?ml|json)$/i.test(path)) throw new Error("It is not a YAML or JSON file.");
  return at.join("/");
}

/** One Markdown file as a canvas: its text, diagrams and slides by topic, as it is now or was in any version. The website and the VS Code extension show the same. */
function OneFile({ repo, file, version, onVersion, header, actions, local, busy, languages }: Props & { languages: InLanguages }) {
  const known = useQuery({ ...filesQuery(repo) }).data?.files.find((f) => f.path === file);
  const text = useQuery(fileQuery(repo, file, version));
  const history = useInfiniteQuery(versionsQuery(repo, file));
  const products = useQuery(productsQuery).data;
  const versions = useMemo(() => history.data?.pages.flatMap((p) => p.versions) ?? [], [history.data]);
  const at = version ? versions.findIndex((v) => v.id === version) : 0;
  /** Such as the page about a pull request, which has a branch of its own: there is no latest one to go back to. */
  const aside = !!version && history.isSuccess && !versions.length;
  const before = at >= 0 ? versions[at + 1] : undefined;
  const [comparing, setComparing] = useState(false);
  const old = useQuery({ ...fileQuery(repo, file, before?.id), enabled: !!before });
  const [query, setQuery] = useState("");
  const client = useQueryClient();
  /** What md2db and md2api ask to show the versions of a database or an API. The login stays here. */
  const answer: Answer = async (what, id, path) => {
    if (what === "versions") return (await client.fetchInfiniteQuery(versionsQuery(repo, file))).pages.flatMap((p) => p.versions).map((v) => ({ id: v.id, title: v.message, author: v.author, date: v.date }));
    return (await client.fetchQuery(fileQuery(repo, path === undefined ? file : besides(file, path), id ?? version))).text;
  };
  const [showing, setShowing] = useState<Showing | null>(null);
  const [touring, setTouring] = useState<false | "tour" | "film">(false);
  const tour = (as: "tour" | "film") => { unlock(); setShowing(null); setTouring(as); };
  const main = useRef<HTMLElement>(null);
  const { lang } = languages;
  useEffect(() => {
    voices.speakIn(lang);
    setTouring(false);
    return () => voices.speakIn();
  }, [lang]);

  // Without the list of files, what the file says itself is enough to go by.
  const app = known?.app ?? appOf(text.data?.text ?? "");
  const canvas = useMemo(() => (text.data ? canvasOf({ text: text.data.text, app, path: file }) : null), [text.data, app, file]);
  const was = useMemo(() => (old.data && before ? canvasOf({ text: old.data.text, app, path: file }) : null), [old.data, before, app, file]);
  const compared = useMemo(() => (canvas && was ? changesOf(canvas, was) : null), [canvas, was]);

  // Someone may have saved the voice with the file.
  const read = text.data?.text;
  // Voices are only saved in English.
  const there = read !== undefined && !(lang && !isEnglish(lang));
  const open = useEffectEvent(() => voices.open(async () => savedVoice(repo, file, await hashOf(read!))));
  useEffect(() => void (there && open()), [repo, file, there]);

  const { active, go, mark, free } = useReading(main, canvas);
  useSamePlace(canvas, lang, active, go);
  // An earlier version is to read. A run is about what is right now.
  const runbook = useRunbook(version ? null : canvas);

  const fileAt = useMemo(() => ({ repo, file }), [repo, file]);
  const choose = (v?: Version) => onVersion(v && v.id !== versions[0]?.id ? v.id : undefined);
  const counts = canvas && countOf(canvas.topics);
  const starts = Object.fromEntries((products ?? []).filter((p) => p.online).map((p) => [p.id, p.startUrl])) as Partial<Record<ProductId, string>>;
  const apps = appsFor(file);
  const current = versions[Math.max(0, at)];
  const editAt = (id: ProductId, part?: Part) => {
    if (version || !starts[id]) return;
    const url = openUrl(starts[id], repo, file);
    const nth = local && part ? canvas!.topics.flatMap((t) => t.parts).filter((p) => p.kind === part.kind && (p.kind !== "diagram" || part.kind !== "diagram" || p.app === part.app)).indexOf(part) : -1;
    return nth < 0 ? url : `${url}&part=${nth}`;
  };
  return (
    <FileFrom value={{ name: file, answer }}>
    <FileAt value={fileAt}>
    <TextLanguage value={lang}>
    <EditAt value={editAt}>
    <Decisions canvas={canvas} go={go} still={touring === "film"}>
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <div data-unfilmed className="contents">{header}</div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[auto_minmax(0,1fr)] lg:content-stretch">
        <Side tabs={[
          { id: "topics", name: "Topics", icon: ListTree, body: <Topics canvas={canvas} query={query} setQuery={setQuery} active={active} changes={compared?.changes} go={go} present={setShowing} /> },
          { id: "versions", name: "Versions", icon: History, body: <Versions list={versions} current={current} history={history} choose={choose} /> },
        ]} />
        <main ref={main} className="relative min-h-0 bg-muted/40 lg:overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 p-3 pb-16 sm:p-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 {...inLanguage(lang)} className="text-left font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{canvas?.title ?? known?.title ?? file.split("/").pop()}</h1>
                <AdrHead adr={canvas?.adr} />
                <p data-unfilmed className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  {local ? <span className="truncate">{file}</span> : <a href={`https://github.com/${repo}/blob/${version ?? "HEAD"}/${file.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 hover:text-foreground"><span className="shrink-0 [&_svg]:size-3.5"><GitHubIcon /></span><span className="truncate">{file}</span></a>}
                  {current && <span>· changed {ago(current.date)} by {current.author}</span>}
                </p>
                {counts && <ul aria-label="In this file" className="mt-3 flex flex-wrap gap-2">{KINDS.map((k) => counts[k.id] > 0 && <Chip key={k.id} kind={k} count={counts[k.id]} />)}<QuizChip topics={canvas!.topics} /><DecisionChip /></ul>}
              </div>
              <div data-unfilmed className="flex flex-wrap items-center gap-2">
                {!aside && apps.some((p) => starts[p.id]) && (
                  <div role="group" aria-label="Edit this file as" className="flex items-center rounded-lg border bg-background p-0.5 dark:bg-input/30">
                    <span className="flex items-center gap-1.5 px-2.5 text-sm text-muted-foreground"><Pencil className="size-3.5" aria-hidden /> Edit as</span>
                    {local && <Button variant="ghost" size="sm" asChild><a href="md2magic-edit:text" title="Open the Markdown beside this page"><Code /> Text</a></Button>}
                    {apps.map((p) => starts[p.id] && <Button key={p.id} variant="ghost" size="sm" asChild><a href={openUrl(starts[p.id]!, repo, file)} title={`Edit in ${p.name}`}><p.icon className={p.color} /> {EDIT[p.id]}</a></Button>)}
                  </div>
                )}
                {runbook && <RunFile book={runbook} canvas={canvas!} />}
                {!!canvas?.topics.length && <Button variant={runbook ? "outline" : "default"} title="Reads the file aloud from top to end, and plays its diagrams and slides" onClick={() => tour("tour")}><Route /> Take a tour</Button>}
                {!!canvas?.topics.length && !local && <Button variant="outline" size="icon" className="max-md:hidden" aria-label="Download as a video" title="Download the tour as a video, with its voice" onClick={() => tour("film")}><Video /></Button>}
                {!!canvas?.topics.length && !version && actions?.({ file, title: canvas.title, app })}
                <LanguageSwitch languages={languages} />
                <CopyForAi repo={local ? undefined : repo} file={file} />
              </div>
            </div>

            <LanguageNotes languages={languages} />
            {version && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-docs/40 bg-docs/10 px-4 py-3 text-sm">
                <p className="min-w-0"><strong className="font-semibold">{aside ? "Not on the main branch" : "An earlier version"}</strong>{current && at >= 0 ? <> from {day(current.date)}: {current.message}</> : <> ({version.slice(0, 7)})</>}</p>
                {!aside && <Button size="sm" onClick={() => choose()}>Back to the latest</Button>}
              </div>
            )}
            {compared && (compared.changes.size > 0 || compared.removed.length > 0) && (
              <div data-unfilmed className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5 text-sm">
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
            {canvas?.topics.map((t) => <TopicCard key={t.id} topic={t} change={compared?.changes.get(t.id)} was={comparing ? was?.topics.find((o) => o.id === t.id) : undefined} present={setShowing} run={!version && !runbook && <RunTopic canvas={canvas} topic={t} />} />)}
            {comparing && compared?.removed.map((t) => <TopicCard key={`gone-${t.id}`} topic={t} change="removed" present={setShowing} />)}
          </div>
        </main>
      </div>
      {canvas && <TourOf key={file + (version ?? "")} canvas={canvas} main={main} touring={!!touring} film={touring === "film"} early={!busy} saving={local || version || !text.data ? undefined : { text: text.data.text, repo, file }} onTopic={mark} onClose={() => { setTouring(false); free(); }} />}
      {showing && <PresentFrame show={showing} onClose={() => setShowing(null)} />}
    </div>
    </Decisions>
    </EditAt>
    </TextLanguage>
    </FileAt>
    </FileFrom>
  );
}

/** What to paste into an AI tool, so that it learns the format before it changes the file. */
function CopyForAi({ repo, file }: { /** Without it, the file is on this computer. */ repo?: string; file: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = async () => {
    const text = `Work on the file ${file} in ${repo ? `the GitHub repository ${repo}` : "this project"}. It holds a document, its architecture diagrams and its slides in one Markdown file.\n\nFirst read ${SITE}/llms-full.txt, which explains the format and links to the full languages of diagrams and slides. Tools for UTCP clients are listed at ${SITE}/utcp.json. Keep the headings of the topics, and only write facts that are in the repository or that I gave you.\n\nWhat I want: `;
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

function Versions({ list, current, history, choose }: { list: Version[]; current?: Version; history: { isPending: boolean; isError: boolean; hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage(): unknown }; choose(v: Version): void }) {
  if (history.isPending) return <div className="space-y-2 p-3">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />)}</div>;
  if (history.isError) return <p className="p-5 text-sm text-muted-foreground">The versions could not be loaded from GitHub.</p>;
  if (!list.length) return <p className="p-5 text-sm text-muted-foreground">No commit has changed this file yet.</p>;
  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto p-2">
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
