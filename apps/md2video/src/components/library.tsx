import { FileText, Link2, Plus, Search, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { Gallery, Preview } from "@/components/gallery";
import { Near } from "@/components/insert-menu";
import { Button } from "@/components/ui/button";
import { carry } from "@/lib/drag";
import type { Settings } from "@/lib/film";
import { APIS, ARCH, DATABASES, type Ready } from "@/lib/library";
import { PART_NAMES, partsIn, type Part } from "@/lib/parts";
import EXAMPLE from "@/lib/example-notes.md?raw";

export const SHELVES = [["effects", "Effects", "md2video"], ["diagrams", "Diagrams", "md2arch"], ["slides", "Slides", "md2slides"], ["databases", "Databases", "md2db"], ["api", "API calls", "md2api"], ["file", "Your file", ".md"]] as const;
export type Shelves = (typeof SHELVES)[number][0];

/** A scene that can be clicked or dragged. */
export function Card({ name, about, text, shows = text, settings, onPick }: { name: string; about?: string; text: string; /** What the picture is of, if `text` is a link to it. */ shows?: string; settings: Settings; onPick: (text: string) => void }) {
  return (
    <li className="min-w-0">
      <button type="button" draggable onDragStart={(e) => carry(e, "scene", text)} onClick={() => onPick(text)} title={`${about ? `${about}. ` : ""}Click to add it, or drag it to the timeline or into the text`} className="h-full w-full cursor-grab overflow-hidden rounded-lg border bg-card text-left outline-none transition hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
        <Near><Preview example={shows} settings={settings} /></Near>
        <span className="block px-2.5 py-2"><span className="block truncate text-sm font-medium">{name}</span>{about && <span className="block truncate text-xs text-muted-foreground">{about}</span>}</span>
      </button>
    </li>
  );
}
export const Grid = ({ children }: { children: React.ReactNode }) => <ul className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-3">{children}</ul>;

function List({ of, settings, onPick, find }: { of: Ready[]; settings: Settings; onPick: (text: string) => void; find: string }) {
  const [words, setWords] = useState("");
  const shown = of.filter((r) => words.toLowerCase().split(/\s+/).every((w) => `${r.name} ${r.about} ${r.like}`.toLowerCase().includes(w)));
  return (
    <>
      {of.length > 8 && (
        <label className="mb-3 flex h-10 items-center gap-2 rounded-lg border bg-muted/40 px-3 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder={find} aria-label={find} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      )}
      {[...new Set(shown.map((r) => r.group))].map((g) => (
        <section key={g} aria-label={g} className="mb-4">
          <h3 className="mb-2 text-xs font-semibold text-muted-foreground">{g}</h3>
          <Grid>{shown.filter((r) => r.group === g).map((r) => <Card key={r.value} {...r} settings={settings} onPick={onPick} />)}</Grid>
        </section>
      ))}
      {!shown.length && <p className="text-sm text-muted-foreground">Nothing fits that. Try other words.</p>}
    </>
  );
}

/** The address of the file itself, for a page of GitHub. */
const rawOf = (link: string) => link.trim().replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/");
/** The scenes that another file has already. The file is read here and goes nowhere. */
function FromFile({ settings, onPick, onAll }: { settings: Settings; onPick: (text: string) => void; onAll: (texts: string[]) => void }) {
  const [parts, setParts] = useState<{ name: string; all: Part[] } | null>(null);
  const [problem, setProblem] = useState("");
  const [link, setLink] = useState("");
  const [over, setOver] = useState(false);
  const read = async (text: string, name: string) => {
    setProblem("");
    try {
      if (text.length > 3_000_000) throw new Error("This file is too large.");
      const all = await partsIn(text, name);
      if (!all.length) throw new Error("There is nothing in this file that could be a scene.");
      setParts({ name, all });
    } catch (e) { setProblem(e instanceof Error ? e.message : String(e)); }
  };
  const take = (f?: File) => f && void f.text().then((t) => read(t, f.name));
  const kinds = useMemo(() => [...new Set(parts?.all.map((p) => p.kind) ?? [])], [parts]);
  return (
    <div className="grid gap-4">
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }} className={`grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed p-5 text-center focus-within:ring-2 focus-within:ring-ring hover:bg-muted/50 ${over ? "border-video bg-muted/50" : ""}`}>
        <Upload className="mb-1 size-5 text-muted-foreground" />
        <span className="font-semibold">Open a Markdown file</span>
        <span className="text-sm text-muted-foreground">A README, or a file of md2docs, md2slides, md2arch, md2db or md2api. Also OpenAPI, DBML and Mermaid. It is read here and not uploaded.</span>
        <input type="file" accept=".md,.markdown,.mdx,.txt,.yaml,.yml,.json,.dbml" className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void fetch(rawOf(link)).then((r) => { if (!r.ok) throw new Error("There is no file at this address, or it is private."); return r.text(); }).then((t) => read(t, link.trim().split("/").pop() ?? "")).catch((why: Error) => setProblem(why instanceof TypeError ? "This website does not let other pages load its files. Download it and open it above." : why.message)); }}>
        <span className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><Link2 className="size-4 shrink-0 text-muted-foreground" /><input type="url" required pattern="https://.*" aria-label="A link to a file" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Or a link, such as a file on GitHub" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></span>
        <Button type="submit" size="lg" disabled={!link.trim()}>Open</Button>
      </form>
      {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
      {!parts && <Button variant="outline" size="lg" onClick={() => void read(EXAMPLE, "Parcel service.md")}><FileText /> Try it with an example</Button>}
      {parts && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 truncate text-sm font-semibold">{parts.name || "Your file"}: {parts.all.length} scenes</p><Button size="sm" onClick={() => onAll(parts.all.slice(0, 30).map((p) => p.text))}><Plus /> Add {parts.all.length > 30 ? "the first 30" : "all"}</Button></div>
          {kinds.map((k) => (
            <section key={k} aria-label={PART_NAMES[k]}>
              <h3 className="mb-2 text-xs font-semibold text-muted-foreground">{PART_NAMES[k]}</h3>
              <Grid>{parts.all.map((p, i) => p.kind === k && <Card key={i} name={p.name} text={p.text} settings={settings} onPick={onPick} />)}</Grid>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

/** Everything that can be a scene, of all the apps, to click or to drag. The slides are shown by md2slides itself. */
export function Library({ shelf, onShelf, settings, onPick, onAll }: { shelf: Shelves; onShelf: (s: Shelves) => void; settings: Settings; onPick: (text: string) => void; onAll: (texts: string[]) => void }) {
  return (
    <>
      <div role="tablist" aria-label="What to add" className="grid shrink-0 grid-cols-3 gap-1.5 border-b px-3 py-2">
        {SHELVES.map(([id, name, app]) => (
          <button key={id} type="button" role="tab" aria-selected={shelf === id} onClick={() => onShelf(id)} className={`min-w-0 rounded-lg border px-2.5 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${shelf === id ? "border-field bg-field text-white" : "hover:bg-muted"}`}><span className="block text-[0.8rem] leading-tight font-medium">{name}</span><span className={`block text-[11px] leading-tight ${shelf === id ? "text-white/80" : "text-muted-foreground"}`}>{app}</span></button>
        ))}
      </div>
      {shelf === "effects" && <Gallery settings={settings} onPick={onPick} />}
      {(shelf === "diagrams" || shelf === "databases" || shelf === "api" || shelf === "file") && (
        <div key={shelf} className="h-[60dvh] overflow-y-auto p-3 lg:h-auto lg:min-h-0 lg:flex-1" style={{ containerType: "inline-size" }}>
          {shelf === "file" ? <FromFile settings={settings} onPick={onPick} onAll={onAll} /> : <List of={shelf === "diagrams" ? ARCH : shelf === "databases" ? DATABASES : APIS} settings={settings} onPick={onPick} find="AWS, Kubernetes, workflow…" />}
        </div>
      )}
    </>
  );
}
