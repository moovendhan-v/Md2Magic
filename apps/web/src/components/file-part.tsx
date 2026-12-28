import { Activity, BookOpen, Pencil, Play, SquarePen, Unplug } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useMemo } from "react";
import { DecisionCard, Decisions, useDecisions } from "@/components/decisions";
import { DocumentText } from "@/components/document-text";
import { Embed, type Showing } from "@/components/embed";
import { QuizPart } from "@/components/quiz";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/api";
import { canvasOf, type Part } from "@/lib/canvas";
import { type ProductId, productInfo } from "@/lib/products";

/** Where a part of the file is edited; nowhere in an earlier version or an example. */
export const EditAt = createContext<(app: ProductId, part?: Part) => string | undefined>(() => undefined);

/** An example of the format in a document, drawn like a file of its own. */
export function SampleView({ source, present }: { source: string; present(s: Showing): void }) {
  const canvas = useMemo(() => canvasOf({ text: source, app: "docs", path: "Example.md" }), [source]);
  return (
    <EditAt value={() => undefined}>
      <Decisions canvas={canvas}>
      <div className="space-y-4 rounded-xl border border-dashed p-4">
        {canvas.topics.map((t, n) => (
          <div key={t.id} className="space-y-3">
            <p className="font-semibold">{n === 0 && t.title === "Overview" ? canvas.title : t.title}</p>
            {t.parts.map((p, i) => <PartView key={`${p.kind}${i}`} part={p} present={present} />)}
          </div>
        ))}
      </div>
      </Decisions>
    </EditAt>
  );
}

export function PartView({ part: p, place, present }: { part: Part; /** Which part of its topic it is. */ place?: number; present(s: Showing): void }) {
  const preview = useCallback((source: string): ReactNode => <SampleView source={source} present={present} />, [present]);
  const edit = useContext(EditAt);
  const { marks, pick } = useDecisions();
  if (p.kind === "text") return <DocumentText md={p.md} preview={preview} />;
  if (p.kind === "quiz") return <QuizPart quiz={p} />;
  if (p.kind === "decision") return <DecisionCard block={p} place={place} />;
  if (p.kind === "database" || p.kind === "api") return <SitePart part={p} place={place} present={present} />;
  const app = p.kind === "slides" ? "slides" : p.app;
  const info = productInfo(app)!;
  const base = { app, name: p.name, md: p.md } as const;
  return (
    <figure data-part={place} className="overflow-hidden rounded-xl border">
      <figcaption className="flex items-center gap-2 border-b bg-muted/40 py-1.5 pr-1.5 pl-3 text-xs text-muted-foreground">
        <info.icon className={`size-3.5 shrink-0 ${info.color}`} aria-hidden />
        <span className="min-w-0 flex-1 truncate">{p.kind === "slides" ? `${p.titles.length} ${p.titles.length === 1 ? "slide" : "slides"}` : <span className="max-sm:sr-only">Diagram</span>}</span>
        {p.kind === "diagram" && p.app === "arch" && <Button variant="ghost" size="sm" onClick={() => present({ ...base, mode: "live" })}><Activity /> Live traffic</Button>}
        {p.kind === "diagram" && p.app === "arch" && !/^[ \t]*diagram[ \t]+(erd|sequence|flowchart)\b/m.test(p.md) && <Button variant="ghost" size="sm" title="What breaks if this goes down?" onClick={() => present({ ...base, mode: "failure" })}><Unplug /> <span className="max-sm:sr-only">What breaks</span></Button>}
        <Button variant="ghost" size="sm" onClick={() => present({ ...base, mode: "present" })}><Play /> Present</Button>
        {edit(app, p) && <Button variant="ghost" size="sm" asChild><a href={edit(app, p)} title={`Edit in ${info.name}`}><Pencil /> Edit</a></Button>}
      </figcaption>
      <Embed show={{ ...base, mode: "view" }} marks={marks} onPick={pick} onOpen={(index) => present({ ...base, mode: "present", index })} />
    </figure>
  );
}

/** A database is drawn by md2db, and an API by md2api. Where that is not there, its text is shown. */
function SitePart({ part: { kind, name, md }, place, present }: { part: Extract<Part, { kind: "database" | "api" }>; place?: number; present(s: Showing): void }) {
  const products = useQuery(productsQuery);
  const app = kind === "api" ? "api" : "db";
  const info = productInfo(app)!;
  const there = products.data?.some((p) => p.id === app);
  if (!there && !products.isPending) return <div data-part={place}><DocumentText md={`\`\`\`\`${kind === "api" ? (/^\s*[{[]/.test(md) ? "json" : "yaml") : "dbml"}\n${md}\n\`\`\`\``} /></div>;
  const show = { app, name, md } as const;
  // In VS Code, the extension of the app opens the file. On the website, all of it is behind the other button.
  const open = products.data?.find((p) => p.id === app)?.startUrl;
  return (
    <figure data-part={place} className="overflow-hidden rounded-xl border">
      <figcaption className="flex items-center gap-2 border-b bg-muted/40 py-1.5 pr-1.5 pl-3 text-xs text-muted-foreground">
        <info.icon className={`size-3.5 shrink-0 ${info.color}`} aria-hidden />
        <span className="min-w-0 flex-1 truncate"><span className="max-sm:sr-only">{info.makes}</span></span>
        <Button variant="ghost" size="sm" onClick={() => present({ ...show, mode: "present" })}><BookOpen /> {kind === "api" ? "Try it, and changes" : "Tables and changes"}</Button>
        {open?.startsWith("md2magic-edit:") && <Button variant="ghost" size="sm" asChild><a href={open}><SquarePen /> Open in {info.name}</a></Button>}
      </figcaption>
      <Embed show={{ ...show, mode: "view" }} onOpen={(index) => present({ ...show, mode: "present", index })} />
    </figure>
  );
}
