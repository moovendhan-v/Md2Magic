import { Download, ListTree, Route } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { PresentFrame, type Showing } from "@/components/embed";
import { Side } from "@/components/side";
import { Chip, KINDS, TopicCard, Topics, useReading } from "@/components/topics";
import { TourOf } from "@/components/tour";
import { Button } from "@/components/ui/button";
import { canvasOf, countOf } from "@/lib/canvas";
import type { ProductId } from "@/lib/products";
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
}

/** A file to read, listen to and present, without a repository around it: a shared one, one that another app shows, or one just pasted. */
export function Reader({ file, header, note, actions, voice, titled }: Props) {
  const main = useRef<HTMLElement>(null);
  const canvas = useMemo(() => canvasOf({ text: file.text, app: file.app, path: file.file }), [file]);
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState<Showing | null>(null);
  const [touring, setTouring] = useState(false);
  const got = useRef(false);
  const start = () => {
    unlock();
    if (voice && !got.current) void voices.open(voice);
    got.current = true;
    setShowing(null);
    setTouring(true);
  };
  const { active, go, mark, free } = useReading(main, canvas);
  const counts = countOf(canvas.topics);
  useEffect(() => {
    if (!titled) return;
    document.title = `${canvas.title} · Md2Magic`;
    return () => { document.title = "Md2Magic"; };
  }, [canvas, titled]);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      {header}
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[auto_minmax(0,1fr)] lg:content-stretch">
        <Side tabs={[{ id: "topics", name: "Topics", icon: ListTree, body: <Topics canvas={canvas} query={query} setQuery={setQuery} active={active} go={go} present={setShowing} /> }]} />
        <main ref={main} className="relative min-h-0 bg-muted/40 lg:overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 p-3 pb-16 sm:p-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{canvas.title}</h1>
                {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
                <ul aria-label="In this file" className="mt-3 flex flex-wrap gap-2">{KINDS.map((k) => counts[k.id] > 0 && <Chip key={k.id} kind={k} count={counts[k.id]} />)}</ul>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canvas.topics.length > 0 && <Button size="lg" className="px-4" title="Reads the file aloud from top to end, and plays its diagrams and slides" onClick={start}><Route /> Take a tour</Button>}
                {actions}
              </div>
            </div>
            {!canvas.topics.length && <p className="rounded-2xl border border-dashed bg-card px-4 py-14 text-center text-sm text-muted-foreground">There is no text yet.</p>}
            {canvas.topics.map((t) => <TopicCard key={t.id} topic={t} present={setShowing} />)}
          </div>
        </main>
      </div>
      {/* A voice is a large download, which a visitor has to ask for. */}
      <TourOf canvas={canvas} main={main} touring={touring} early={false} onTopic={mark} onClose={() => { setTouring(false); free(); }} />
      {showing && <PresentFrame show={showing} onClose={() => setShowing(null)} />}
    </div>
  );
}

/** Saves the Markdown, to be kept in a repository. */
export function SaveFile({ text, title }: { text: string; title: string }) {
  const save = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    link.download = `${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "page"}.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  };
  return <Button size="lg" variant="outline" className="px-4" title="The Markdown file, to keep it" onClick={save}><Download /> Save the file</Button>;
}
