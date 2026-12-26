import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Lock, Route } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { PresentFrame, type Showing } from "@/components/embed";
import { ThemeToggle } from "@/components/theme-toggle";
import { Chip, KINDS, TopicCard, Topics, useReading } from "@/components/topics";
import { TourOf } from "@/components/tour";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, openShared, type Shared, sharedQuery } from "@/lib/api";
import { canvasOf, countOf } from "@/lib/canvas";
import { ago } from "@/lib/time";
import { unlock } from "@/lib/voices";

const Header = () => (
  <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:px-4">
    <Logo short />
    <span className="ml-2 text-sm text-muted-foreground">Shared file</span>
    <span className="flex-1" />
    <ThemeToggle />
    <Button variant="outline" className="ml-1 max-sm:hidden" asChild><Link to="/">What is Md2Magic? <ArrowRight /></Link></Button>
  </header>
);

/** A file behind a link, for anyone who has it. Nothing can be changed here. */
export function SharedPage() {
  const { id } = useParams({ from: "/s/$id" });
  const shared = useQuery(sharedQuery(id));
  if (shared.data && !shared.data.locked) return <SharedFile file={shared.data} />;
  const gone = shared.error instanceof ApiError && shared.error.status === 404;
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-5 pb-20">
        {shared.data ? <Unlock id={id} /> : shared.isError ? (
          <>
            <h1 className="font-display text-2xl font-bold tracking-tight">{gone ? "This link does not work any more" : "The file could not be loaded"}</h1>
            <p className="text-muted-foreground">{gone ? "It has ended, or it was not copied completely. Ask the person who sent it for a new one." : shared.error.message}</p>
            {!gone && <Button className="self-start" onClick={() => void shared.refetch()}>Try again</Button>}
          </>
        ) : <div role="status" aria-label="Loading" className="h-40 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />}
      </main>
    </div>
  );
}

function Unlock({ id }: { id: string }) {
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const [seen, setSeen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const open = useMutation({
    mutationFn: () => openShared(id, password.trim()),
    onSuccess: (file) => client.setQueryData(sharedQuery(id).queryKey, file),
    onError: () => field.current?.select(),
  });
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); open.mutate(); }}>
      <Lock className="size-8" strokeWidth={1.5} aria-hidden />
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">This file has a password</h1>
        <p className="mt-1.5 text-muted-foreground">Enter the one you got with the link.</p>
      </div>
      <div className="relative">
        <Input ref={field} autoFocus required type={seen ? "text" : "password"} aria-label="Password" aria-invalid={open.isError} aria-describedby="wrong" autoComplete="off" spellCheck={false} value={password} onChange={(e) => { setPassword(e.target.value); if (open.isError) open.reset(); }} className="h-11 pr-11" />
        <Button type="button" variant="ghost" size="icon" className="absolute top-1.5 right-1.5 text-muted-foreground" aria-label={seen ? "Hide the password" : "Show the password"} onClick={() => setSeen(!seen)}>{seen ? <EyeOff /> : <Eye />}</Button>
      </div>
      <p id="wrong" role="alert" className="text-sm text-destructive empty:hidden">{open.error?.message}</p>
      <Button type="submit" className="h-11" disabled={open.isPending || !password.trim()}>{open.isPending ? "Opening" : "Open the file"}</Button>
    </form>
  );
}

function SharedFile({ file }: { file: Extract<Shared, { text: string }> }) {
  const main = useRef<HTMLElement>(null);
  const canvas = useMemo(() => canvasOf({ text: file.text, app: file.app, path: file.file }), [file]);
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState<Showing | null>(null);
  const [touring, setTouring] = useState(false);
  const { active, go, mark, free } = useReading(main, canvas);
  const counts = countOf(canvas.topics);
  useEffect(() => {
    document.title = `${canvas.title} · Md2Magic`;
    return () => { document.title = "Md2Magic"; };
  }, [canvas]);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Header />
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[18rem_minmax(0,1fr)] lg:content-stretch">
        <aside className="flex min-h-0 flex-col border-b max-lg:max-h-72 lg:border-r lg:border-b-0">
          <Topics canvas={canvas} query={query} setQuery={setQuery} active={active} go={go} present={setShowing} />
        </aside>
        <main ref={main} className="relative min-h-0 bg-muted/40 lg:overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 p-3 pb-16 sm:p-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{canvas.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">As it was {ago(new Date(file.updated).toISOString())}</p>
                <ul aria-label="In this file" className="mt-3 flex flex-wrap gap-2">{KINDS.map((k) => counts[k.id] > 0 && <Chip key={k.id} kind={k} count={counts[k.id]} />)}</ul>
              </div>
              {canvas.topics.length > 0 && <Button size="lg" className="px-4" title="Reads the file aloud from top to end, and plays its diagrams and slides" onClick={() => { unlock(); setShowing(null); setTouring(true); }}><Route /> Take a tour</Button>}
            </div>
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
