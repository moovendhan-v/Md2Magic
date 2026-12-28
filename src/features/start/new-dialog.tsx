"use client";

import { useQuery } from "@tanstack/react-query";
import { FolderGit2, Plus, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { DiagramScene } from "@/components/diagram/diagram-scene";
import { viewBox } from "@/domain/layout/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TEMPLATE_GROUPS, TEMPLATES, type Template } from "@/data/templates";
import { parse } from "@/domain/dsl/parse";
import { layout } from "@/domain/layout";
import { paletteOf } from "@/domain/looks/palette";
import { PALETTES } from "@/domain/render/palette";
import { repoOf, selectSpace, useDocuments } from "@/stores/documents";
import { useUi } from "@/stores/ui";

const BLANK = "diagram architecture\n";
const PROVIDER = { AWS: "aws", Azure: "azure", "Google Cloud": "gcp", Kubernetes: "k8s", Workflows: undefined, Documents: undefined, General: undefined } as const;

const CARD = "flex flex-col overflow-hidden rounded-[14px] border bg-card text-left outline-none transition-colors hover:border-ring focus-visible:ring-2 focus-visible:ring-ring";

function Thumbnail({ source }: { source: string }) {
  const { data: scene } = useQuery({ queryKey: ["scene", source], queryFn: () => layout(parse(source).diagram), staleTime: Infinity, gcTime: Infinity });
  const { resolvedTheme } = useTheme();
  const palette = PALETTES[resolvedTheme === "dark" ? "dark" : "light"];
  return (
    <span aria-hidden className="flex h-40 items-center justify-center border-b p-2" style={{ background: paletteOf(scene?.style, palette).background }}>
      {scene ? (
        <svg className="size-full animate-in fade-in-0" viewBox={viewBox(scene)}>
          <DiagramScene scene={{ ...scene, title: undefined }} palette={palette} />
        </svg>
      ) : (
        <span className="h-3/5 w-4/5 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
      )}
    </span>
  );
}

type Filter = "All" | (typeof TEMPLATE_GROUPS)[number];

/** Where something new goes: to a page of the open workspace, or to a workspace of its own. */
export interface Target {
  page: boolean;
  /** The repository a new workspace is meant for. */
  repo?: string;
}

export function useCreate({ page, repo }: Target) {
  const space = useDocuments(selectSpace);
  const add = useDocuments((s) => s.add);
  return (name: string, source: string) => add({ name, source, ...(page ? { space: space.id } : { repo }) });
}

/** A new workspace or a page of this one, and the repository a workspace is for. */
export function TargetPicker({ target, onTarget }: { target: Target; onTarget(t: Target): void }) {
  const spaces = useDocuments((s) => s.spaces);
  const space = useDocuments(selectSpace);
  const pinned = useUi((s) => s.repos);
  const repos = [...new Set([...pinned, ...spaces.flatMap((s) => repoOf(s) ?? []), ...(target.repo ? [target.repo] : [])])].sort();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Create" className="flex min-w-0 rounded-lg bg-muted p-0.5">
        {([[false, "New workspace"], [true, `Page in ${space.name}`]] as const).map(([page, name]) => (
          <button key={name} type="button" aria-pressed={target.page === page} className="h-7 max-w-52 truncate rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm" onClick={() => onTarget({ ...target, page })}>
            {name}
          </button>
        ))}
      </div>
      {!target.page && repos.length > 0 && (
        <label className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          for
          <select aria-label="Repository" className="h-8 min-w-0 rounded-lg border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" value={target.repo ?? ""} onChange={(e) => onTarget({ ...target, repo: e.target.value || undefined })}>
            <option value="">this browser only</option>
            {repos.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

export function NewDialog({ open, onOpenChange, onFromRepo, welcome, target, onTarget }: { open: boolean; onOpenChange(v: boolean): void; onFromRepo(): void; welcome?: boolean; target: Target; onTarget(t: Target): void }) {
  const addTo = useCreate(target);
  const setUi = useUi((s) => s.set);
  const setView = useUi((s) => s.setView);
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const addBook = useDocuments((s) => s.addBook);
  const create = (name: string, source: string, group?: Template["group"], document?: string) => {
    if (document && !target.page) {
      addBook(name, document, target.repo);
      setView("document");
    } else addTo(name, source);
    const provider = group && PROVIDER[group];
    // The palette follows the cloud that was chosen.
    if (provider) setUi({ provider });
    onOpenChange(false);
    setQuery("");
  };
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = TEMPLATES.filter((t) => (terms.length || filter === "All" || t.group === filter) && terms.every((w) => `${t.name} ${t.group} ${t.about} ${t.source}`.toLowerCase().includes(w)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        // On a touch screen, focus in the search box would open the keyboard over the samples.
        onOpenAutoFocus={(e) => matchMedia("(pointer: coarse)").matches && e.preventDefault()}
        className="flex h-[min(88dvh,860px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <div className="flex flex-col gap-4 border-b p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="display text-[26px] sm:text-[34px]">{welcome ? "What are you building?" : target.page ? "New page" : "New workspace"}</DialogTitle>
            <DialogDescription>Pick the closest architecture and change it to match yours.</DialogDescription>
          </DialogHeader>
          {!welcome && <TargetPicker target={target} onTarget={onTarget} />}
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-52 flex-1">
              <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" aria-label="Search samples" placeholder="Search samples, such as queue or Lambda" className="pl-8" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <div role="group" aria-label="Cloud" className="flex flex-wrap gap-1">
              {(["All", ...TEMPLATE_GROUPS] as Filter[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={filter === g && !terms.length}
                  className="h-8 rounded-full border px-3 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:font-medium aria-pressed:text-foreground"
                  onClick={() => {
                    setFilter(g);
                    setQuery("");
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
        <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-3 overflow-auto bg-background p-4 sm:grid-cols-2 sm:gap-4 sm:p-6 lg:grid-cols-3">
          <li className="grid min-h-40 grid-cols-2 gap-3 sm:gap-4">
            <button type="button" className="flex flex-col justify-between rounded-[14px] bg-arch-field p-4 text-left text-white outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" onClick={() => create("Untitled", BLANK)}>
              <Plus className="size-6" />
              <span className="display text-[23px]">Blank canvas</span>
            </button>
            <button type="button" className={`${CARD} justify-between p-4`} onClick={onFromRepo}>
              <FolderGit2 className="size-6 text-link" />
              <span><span className="block text-[15px] font-semibold">From a repository</span><span className="block text-xs text-muted-foreground">Read its code and draw it</span></span>
            </button>
          </li>
          {shown.map((t) => (
            <li key={t.id} className="flex">
              <button type="button" className={`${CARD} w-full`} onClick={() => create(t.name, t.source, t.group, t.document)}>
                <Thumbnail source={t.source} />
                <span className="flex flex-1 flex-col gap-0.5 px-3 py-2.5">
                  <span className="flex items-baseline justify-between gap-2 font-medium">
                    {t.name} <span className="shrink-0 text-xs font-normal text-muted-foreground">{t.group}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{t.about}</span>
                </span>
              </button>
            </li>
          ))}
          {!shown.length && <li className="col-span-full py-12 text-center text-muted-foreground">No samples match “{query}”. Start blank and add services instead.</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
