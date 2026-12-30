import { ArrowLeft, ExternalLink, FolderGit2, Loader2, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDark } from "@/components/theme";
import { chosenRepo, HUB, openPath, pictureIn } from "@/lib/repo";
import { addressOf, linked, linkTo, picturesTo, shownAs } from "@/lib/refs";
import { PART_NAMES, partsIn, type Part } from "@/lib/parts";
import type { Settings } from "@/lib/film";
import { Card, Grid } from "@/components/library";

/** The name of the repository that all apps work in. It can be another one when someone comes back from another app. */
export function useRepo() {
  const [repo, setRepo] = useState(chosenRepo);
  useEffect(() => {
    if (!HUB) return;
    let last = chosenRepo();
    const look = () => {
      const now = chosenRepo();
      setRepo(now);
      if (now === last) return;
      last = now;
      window.dispatchEvent(new Event("md2magic:repo"));
    };
    const hear = (e: MessageEvent) => { if (e.origin === HUB && e.data?.type === "md2magic:repo") look(); };
    window.addEventListener("focus", look);
    window.addEventListener("message", hear);
    return () => { window.removeEventListener("focus", look); window.removeEventListener("message", hear); };
  }, []);
  return repo;
}
interface Picked { path: string; title: string; text: string; parts: Part[] }

/** The files of the repository. Md2Magic shows them itself, in a frame, because it has the login. */
export function Repository({ md, settings, onOpen, onSave, onPick }: { md: string; onSave: () => void; settings: Settings; onOpen: (text: string, path: string) => void; onPick: (texts: string[]) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  const [file, setFile] = useState<Picked | null>(null);
  const dark = useDark();
  useEffect(() => {
    if (!HUB) return;
    const timer = setTimeout(() => setLate(true), 25_000);
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== HUB) return;
      if (e.data?.type === "md2magic:ready") setReady(true);
      if (e.data?.type !== "md2magic:picked" || typeof e.data.text !== "string") return;
      const { path, title, text } = e.data as Picked;
      void partsIn(text, path.split("/").pop(), true).catch(() => []).then((parts) => setFile({ path, title, text, parts }));
    };
    window.addEventListener("message", hear);
    return () => { clearTimeout(timer); window.removeEventListener("message", hear); };
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "md2magic:shelf", mode: "files", dark }, HUB);
  }, [ready, dark]);
  if (!HUB) {
    return (
      <div className="grid content-start gap-3 p-4 text-sm">
        <h2 className="font-semibold">Work in your repository</h2>
        <p className="text-muted-foreground">In Md2Magic you sign in with GitHub once and choose a repository. Then every app has its files: a slide of md2slides or a diagram of md2arch is here with one click.</p>
        <Button asChild size="lg" className="justify-self-start"><a href={`https://video.md2magic.cybertechmind.com/#film=${encodeURIComponent(md)}`}><FolderGit2 /> Open md2video in Md2Magic</a></Button>
      </div>
    );
  }
  const texts = file?.parts.map((p) => linked(p, `${linkTo(openPath(), file.path)}#${addressOf(file.parts, p)}`)) ?? [];
  const mine = !!file && /^---\r?\n(?:.*\r?\n)*?app:\s*["']?md2video/.test(file.text.slice(0, 2000));
  return (
    <div className="relative flex h-[70dvh] min-h-0 flex-col lg:h-auto lg:flex-1">
      <iframe ref={frame} src={`${HUB}/shelf`} title="Files of your repository" className={`min-h-0 flex-1 border-0 ${ready ? "" : "opacity-0"} ${file ? "hidden" : ""}`} />
      {!ready && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted-foreground"><span className="flex items-center gap-2">{late ? "Md2Magic doesn't answer. Are you online?" : <><Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> Opening your repository</>}</span></p>}
      {!file && ready && (
        <div className="flex shrink-0 items-center gap-2 border-t p-2">
          <p className="min-w-0 flex-1 truncate px-1 text-xs text-muted-foreground" title={openPath() || undefined}>{openPath() || "What is open here is not in this repository yet."}</p>
          <Button size="sm" variant="outline" onClick={onSave}><Save /> Save</Button>
        </div>
      )}
      {file && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3" style={{ containerType: "inline-size" }}>
          <div className="mb-3 flex items-center gap-1.5">
            <Button variant="ghost" size="icon-sm" aria-label="Back to the files" title="Back to the files" onClick={() => setFile(null)}><ArrowLeft /></Button>
            <div className="min-w-0 flex-1"><h2 className="truncate text-sm font-semibold">{file.title}</h2><p className="truncate text-xs text-muted-foreground">{file.path}</p></div>
            <Button size="sm" variant={mine ? "default" : "outline"} onClick={() => { if (!md.trim() || window.confirm("Open this file in the place of what is here now? Ctrl Z brings it back.")) onOpen(file.text, file.path); }}><ExternalLink /> Open it</Button>
          </div>
          {file.parts.length ? <p className="mb-3 text-sm text-muted-foreground">Click what you need. It stays linked: when the file changes, it changes here too.</p> : <p className="text-sm text-muted-foreground">There is nothing in this file that could be a scene.</p>}
          {file.parts.length > 1 && <Button variant="outline" size="sm" className="mb-3" onClick={() => onPick(texts)}>Add all {file.parts.length}</Button>}
          {[...new Set(file.parts.map((p) => p.kind))].map((k) => (
            <section key={k} aria-label={PART_NAMES[k]} className="mb-4">
              <h3 className="mb-2 text-xs font-semibold text-muted-foreground">{PART_NAMES[k]}</h3>
              <Grid>{file.parts.map((p, i) => p.kind === k && <Card key={i} name={p.name} text={texts[i]} shows={picturesTo(shownAs(p), (src) => pictureIn(file.path, src))} settings={settings} onPick={(t) => onPick([t])} />)}</Grid>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
