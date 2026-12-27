import { Download, GitCompareArrows, ListTree, Route, Video } from "lucide-react";
import { Dialog } from "radix-ui";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { PresentFrame, type Showing } from "@/components/embed";
import { TextLanguage } from "@/components/document-text";
import { type InLanguages, LanguageNotes, LanguageSwitch, useSamePlace } from "@/components/languages";
import { RunFile, RunTopic, useRunbook } from "@/components/runbook";
import { AdrHead, DecisionChip, Decisions } from "@/components/decisions";
import { Side } from "@/components/side";
import { Chip, KINDS, QuizChip, TopicCard, Topics, useReading } from "@/components/topics";
import { TourOf } from "@/components/tour";
import { Button } from "@/components/ui/button";
import { canvasOf, changesOf, countOf } from "@/lib/canvas";
import { inLanguage, isEnglish, languagesIn } from "@/lib/languages";
import type { ProductId } from "@/lib/products";
import { download, fileName } from "@/lib/record";
import { unlock, voices } from "@/lib/voices";

interface Props {
  file: { text: string; app: ProductId; file: string };
  header?: ReactNode;
  /** Below the title. */
  note?: ReactNode;
  actions?: ReactNode;
  /** The voice that was saved with it. */
  voice?(): Promise<Uint8Array<ArrayBuffer> | null>;
  /** The browser's tab is named after it. */
  titled?: boolean;
  /** Offers the tour first. A browser only plays sound after a click. */
  invite?: boolean;
  /** The text before, to show what changed. */
  was?: string;
  /** The other languages of the file. */
  languages?: InLanguages;
}

/** A file to read, listen to and present, without a repository around it: a shared one, one that another app shows, or one just pasted. */
export function Reader({ file, header, note, actions, voice, titled, invite, was, languages }: Props) {
  const main = useRef<HTMLElement>(null);
  const canvas = useMemo(() => canvasOf({ text: file.text, app: file.app, path: file.file }), [file]);
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState<Showing | null>(null);
  const [touring, setTouring] = useState<false | "tour" | "film">(false);
  /** The text whose voice was fetched. */
  const got = useRef("");
  const own = useMemo(() => languagesIn(file.text).own, [file]);
  const lang = languages ? languages.lang : own;
  useEffect(() => {
    voices.speakIn(lang);
    setTouring(false);
    return () => voices.speakIn();
  }, [lang]);
  const [invited, setInvited] = useState(!!invite);
  const old = useMemo(() => (was === undefined ? null : canvasOf({ text: was, app: file.app, path: file.file })), [was, file]);
  const compared = useMemo(() => (old ? changesOf(canvas, old) : null), [canvas, old]);
  const changed = compared && [...canvas.topics.filter((t) => compared.changes.has(t.id)).map((t) => t.title), ...compared.removed.map((t) => `${t.title} (removed)`)];
  const start = (as: "tour" | "film") => {
    unlock();
    // Voices are only saved in English.
    if (voice && got.current !== file.text && !(lang && !isEnglish(lang))) void voices.open(voice);
    got.current = file.text;
    setShowing(null);
    setTouring(as);
  };
  const { active, go, mark, free } = useReading(main, canvas);
  useSamePlace(canvas, lang, active, go);
  const runbook = useRunbook(canvas);
  const counts = countOf(canvas.topics);
  useEffect(() => {
    if (!titled) return;
    document.title = `${canvas.title} · Md2Magic`;
    return () => { document.title = "Md2Magic"; };
  }, [canvas, titled]);
  return (
    <TextLanguage value={lang}>
    <Decisions canvas={canvas} go={go} still={touring === "film"}>
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <div data-unfilmed className="contents">{header}</div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[auto_minmax(0,1fr)] lg:content-stretch">
        <Side tabs={[{ id: "topics", name: "Topics", icon: ListTree, body: <Topics canvas={canvas} query={query} setQuery={setQuery} active={active} changes={compared?.changes} go={go} present={setShowing} /> }]} />
        <main ref={main} className="relative min-h-0 bg-muted/40 lg:overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 p-3 pb-16 sm:p-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 {...inLanguage(lang)} className="text-left font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{canvas.title}</h1>
                <AdrHead adr={canvas.adr} />
                {note && <p data-unfilmed className="mt-1 text-sm text-muted-foreground">{note}</p>}
                <ul aria-label="In this file" className="mt-3 flex flex-wrap gap-2">{KINDS.map((k) => counts[k.id] > 0 && <Chip key={k.id} kind={k} count={counts[k.id]} />)}<QuizChip topics={canvas.topics} /><DecisionChip /></ul>
              </div>
              <div data-unfilmed className="flex flex-wrap items-center gap-2">
                {runbook && <RunFile book={runbook} canvas={canvas} />}
                {canvas.topics.length > 0 && <Button size="lg" variant={runbook ? "outline" : "default"} className="px-4" title="Reads the file aloud from top to end, and plays its diagrams and slides" onClick={() => start("tour")}><Route /> Take a tour</Button>}
                {canvas.topics.length > 0 && <Button variant="outline" size="icon-lg" className="max-md:hidden" aria-label="Download as a video" title="Download the tour as a video, with its voice" onClick={() => start("film")}><Video /></Button>}
                {languages && <LanguageSwitch languages={languages} size="lg" />}
                {actions}
              </div>
            </div>
            {languages && <LanguageNotes languages={languages} />}
            {!canvas.topics.length && <p className="rounded-2xl border border-dashed bg-card px-4 py-14 text-center text-sm text-muted-foreground">There is no text yet.</p>}
            {changed && was !== "" && <p data-unfilmed className="rounded-xl border bg-card px-4 py-2.5 text-sm text-muted-foreground"><GitCompareArrows className="mr-2 inline size-4" aria-hidden />{changed.length ? `Changed: ${changed.slice(0, 4).join(", ")}${changed.length > 4 ? ` and ${changed.length - 4} more` : ""}` : "No topic of this file has changed."}</p>}
            {canvas.topics.map((t) => <TopicCard key={t.id} topic={t} change={compared?.changes.get(t.id)} was={old?.topics.find((o) => o.id === t.id)} present={setShowing} run={!runbook && <RunTopic canvas={canvas} topic={t} />} />)}
            {compared?.removed.map((t) => <TopicCard key={`gone-${t.id}`} topic={t} change="removed" present={setShowing} />)}
          </div>
        </main>
      </div>
      {/* A voice is a large download, which a visitor has to ask for. */}
      <TourOf canvas={canvas} main={main} touring={!!touring} film={touring === "film"} early={false} onTopic={mark} onClose={() => { setTouring(false); free(); }} />
      {invited && canvas.topics.length > 0 && (
        <Dialog.Root open onOpenChange={(open) => !open && setInvited(false)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
            <Dialog.Content aria-describedby="invite" className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-6 text-popover-foreground shadow-2xl outline-none">
              <Dialog.Title {...inLanguage(lang)} className="text-left font-display text-2xl font-extrabold tracking-tight text-balance">{canvas.title}</Dialog.Title>
              <p id="invite" className="mt-2 text-muted-foreground">Take a tour: a voice reads the page to you{counts.arch || counts.slides ? `, and plays its ${[counts.arch && "diagrams", counts.slides && "slides"].filter(Boolean).join(" and ")}` : ""}.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button size="lg" className="h-11 flex-1 px-5" onClick={() => { setInvited(false); start("tour"); }}><Route /> Start the tour</Button>
                <Button size="lg" variant="outline" className="h-11 px-5" onClick={() => setInvited(false)}>Just read</Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {showing && <PresentFrame show={showing} onClose={() => setShowing(null)} />}
    </div>
    </Decisions>
    </TextLanguage>
  );
}

/** Saves the Markdown, to be kept in a repository. */
export function SaveFile({ text, title }: { text: string; title: string }) {
  const save = () => download(new Blob([text], { type: "text/markdown" }), `${fileName(title)}.md`);
  return <Button size="lg" variant="outline" className="px-4" title="The Markdown file, to keep it" onClick={save}><Download /> Save the file</Button>;
}
