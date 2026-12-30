import { FolderOpen, Undo2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Still, useReady } from "@/components/still";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { changes, type Change } from "@/lib/changes";
import { readFilm, type Film } from "@/lib/film";
import { local } from "@/lib/local";
import { madeText, madeVersions, type Version } from "@/lib/made";
import { sourceOf } from "@/lib/source";

/** The text of a Markdown file, or of the film that an MP4 was made from. */
export async function textOf(file: File): Promise<string> {
  if (!/\.mp4$/i.test(file.name) && file.type !== "video/mp4") return file.text();
  const md = await sourceOf(file);
  if (md === null) throw new Error("This video doesn't have the text of its film inside. Only those that md2video made do.");
  return md;
}
const LABEL = { new: ["New", "bg-emerald-600"], gone: ["Gone", "bg-destructive"], changed: ["Changed", "bg-amber-600"] } as const;

function Compared({ was, is }: { was: Film; is: Film }) {
  const { settings, scenes, same } = useMemo(() => changes(was, is), [was, is]);
  const [before, after] = [useReady(was), useReady(is)];
  if (!settings.length && !scenes.length) return <p className="text-sm text-muted-foreground">Nothing in the film changed.</p>;
  const Side = ({ change, side }: { change: Change; side: "was" | "is" }) => (
    <figure className="min-w-0">
      <figcaption className="mb-1 text-xs text-muted-foreground">{side === "was" ? "Before" : "Now"}</figcaption>
      <div className="grid aspect-video place-items-center overflow-hidden rounded-lg border bg-muted/40 text-sm text-muted-foreground">{change[side] ? <Still ready={side === "was" ? before : after} scene={change[side].id} /> : side === "was" ? "It was not there" : "It is not there any more"}</div>
    </figure>
  );
  return (
    <>
      {!!settings.length && <ul className="mb-5 flex flex-wrap gap-2 text-sm">{settings.map((s) => <li key={s} className="rounded-full border px-3 py-1">{s}</li>)}</ul>}
      <ol className="grid gap-7">
        {scenes.map((c, i) => (
          <li key={i}>
            <p className="mb-2 flex flex-wrap items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${LABEL[c.kind][1]}`}>{LABEL[c.kind][0]}</span><span className="font-semibold">{(c.is ?? c.was)!.title || `Scene ${(c.is ?? c.was)!.id + 1}`}</span><span className="text-sm text-muted-foreground">{c.what.join(". ")}</span></p>
            <div className="grid gap-3 sm:grid-cols-2"><Side change={c} side="was" /><Side change={c} side="is" /></div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted-foreground">{same} {same === 1 ? "scene" : "scenes"} stayed the same.</p>
    </>
  );
}

/** What changed since a version, with a picture of each scene before and now. */
export function Versions({ md, onTake, onClose }: { md: string; onTake: (md: string) => void; onClose: () => void }) {
  const [list, setList] = useState<Version[]>();
  const [picked, setPicked] = useState<{ id: string; md: string }>();
  const [problem, setProblem] = useState("");
  const pick = (id: string, text: Promise<string>) => void text.then((t) => { setPicked({ id, md: t }); setProblem(""); }, (e: Error) => setProblem(e.message));
  useEffect(() => {
    const read = (id: string) => (local ? local.version(id) : Promise.resolve(madeText(id)));
    void (local ? local.versions().catch(() => []) : Promise.resolve(madeVersions())).then((all) => {
      setList(all);
      if (all[0]) pick(all[0].id, read(all[0].id));
    });
  }, []);
  const is = useMemo(() => readFilm(md), [md]);
  const was = useMemo(() => picked && readFilm(picked.md), [picked]);
  return (
    <Window title="What changed" wide onClose={onClose}>
      <div className="mb-6 flex flex-wrap items-end gap-3">
        {!!list?.length && (
          <label className="min-w-0 flex-1 text-sm">
            <span className="mb-1 block text-muted-foreground">{local ? "Since this commit in Git" : "Since this video was made"}</span>
            <select value={picked?.id ?? ""} onChange={(e) => pick(e.target.value, local ? local.version(e.target.value) : Promise.resolve(madeText(e.target.value)))} className="h-10 w-full rounded-lg border bg-background px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {picked?.id === "file" && <option value="file">The file that you chose</option>}
              {list.map((v) => <option key={v.id} value={v.id}>{v.about}: {v.title}</option>)}
            </select>
          </label>
        )}
        <Button asChild variant="outline"><label className="cursor-pointer focus-within:ring-2 focus-within:ring-ring"><FolderOpen /> Compare with a file or video<input type="file" accept=".md,.markdown,.txt,.mp4" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick("file", textOf(f)); e.target.value = ""; }} /></label></Button>
        {picked && picked.md !== md && <Button variant="outline" onClick={() => onTake(picked.md)}><Undo2 /> Go back to it</Button>}
      </div>
      {problem && <p role="alert" className="mb-4 text-sm text-destructive">{problem}</p>}
      {was ? <Compared was={was} is={is} /> : list && !problem && <p className="text-sm text-muted-foreground">{local ? "Git has no earlier version of this file." : "No video was made here yet."} You can also choose an older Markdown file, or an MP4: each video has the text it was made from inside.</p>}
    </Window>
  );
}
