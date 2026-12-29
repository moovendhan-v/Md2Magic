"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useDeck, withLinks } from "@/app-shell/deck-context";
import { Icon } from "@/components/common/icon";
import { SlideView } from "@/components/slide/slide-view";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { writtenRef } from "@/domain/deck/links";
import { thumbLook } from "@/domain/deck/look";
import { addressOf, PART_NAMES, partsIn, type Part } from "@/domain/deck/parts";
import { useEngine } from "@/engine/provider";
import { useBlockActions } from "@/hooks/use-block-actions";
import { useRepoTree } from "@/hooks/use-queries";
import { cn } from "@/lib/utils";
import { useEditor } from "@/stores/editor";
import { useRepoHost } from "@/stores/repo-host";
import { useUi } from "@/stores/ui";
import { fileKey, useWorkspace } from "@/stores/workspace";

const SHOWN = 100;
const KINDS = Object.keys(PART_NAMES) as Part["kind"][];

/** What a file has, each as it will look on the slide. */
function Parts({ file, onPick }: { file: string; onPick: (link: string) => void }) {
  const { repo, path, look } = useDeck();
  const engine = useEngine();
  const host = useRepoHost((s) => s.host);
  const text = useWorkspace((s) => s.files[fileKey(repo, file)]);
  const listed = useWorkspace((s) => s.paths[repo]);
  const [failed, setFailed] = useState("");
  useEffect(() => {
    let alive = true;
    host?.readText(fileKey(repo, file)).catch((e: Error) => alive && setFailed(e.message));
    return () => void (alive = false);
  }, [host, repo, file]);
  const small = useMemo(() => ({ ...thumbLook(look), nums: false, footer: "", logo: "" }), [look]);
  const parts = useMemo(() => {
    if (text == null) return null;
    const all = partsIn(text, file);
    return all.map((part) => {
      const link = `![${part.name.replace(/[[\]]/g, "")}](${writtenRef(path, file)}#${encodeURIComponent(addressOf(all, part))})`;
      const { md } = withLinks(link, repo, path);
      if (part.kind === "slide") return { part, link, slide: engine.parse(md).slides[0] };
      // Larger than on a slide, to be read this small.
      const zoom = /^(list|table|code|quote)$/.test(part.kind) ? 1.8 : 1;
      const slide = engine.parse(`# .\n<!-- pad: 5; zoom: ${zoom} -->\n.\n\n${md}`).slides[0];
      return { part, link, slide: slide && { ...slide, title: "", body: "" } };
    });
    // `listed` is read from the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, file, path, repo, engine, listed]);

  if (!parts) return <p className="py-10 text-center text-sm text-muted-foreground">{failed || "Reading the file…"}</p>;
  if (!parts.length) return <p className="py-10 text-center text-sm text-muted-foreground">This file has no slides, diagrams, lists, tables or code to show.</p>;
  return (
    <div className="flex flex-col gap-5">
      {KINDS.filter((k) => parts.some((p) => p.part.kind === k)).map((kind) => (
        <section key={kind} aria-label={PART_NAMES[kind]} className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">{PART_NAMES[kind]}</h3>
          <div className="grid grid-cols-2 gap-3">
            {parts.filter((p) => p.part.kind === kind).map(({ part, link, slide }) => (
              <button key={link} type="button" onClick={() => onPick(link)} className="flex min-w-0 flex-col gap-1.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div inert aria-hidden className="pointer-events-none w-full overflow-hidden rounded-lg ring-1 ring-border">{slide && <SlideView slide={slide} index={0} total={1} look={small} />}</div>
                <span className="truncate text-[13px]">{part.name}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Files({ onClose }: { onClose: () => void }) {
  const { repo: id, path, deck, current } = useDeck();
  const repo = useWorkspace((s) => s.repos.find((r) => r.id === id));
  const paths = useWorkspace((s) => s.paths[id]);
  const tree = useRepoTree(repo);
  const blocks = useBlockActions();
  const [q, setQ] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const all = useMemo(() => (paths ?? []).filter((p) => /\.(md|markdown)$/i.test(p) && p !== path), [paths, path]);
  const found = all.filter((p) => p.toLowerCase().includes(q.trim().toLowerCase()));

  const insert = (link: string) => {
    const { insertInto, set } = useEditor.getState();
    onClose();
    if (insertInto) {
      set({ insertInto: null });
      blocks.insert(insertInto.line, link, insertInto.after);
    } else {
      const slide = deck.slides[current];
      if (!slide) return;
      if (slide.imported) return void toast.error(`This slide comes from ${slide.imported}. Add a new slide first.`);
      blocks.put(link, { slide: slide.startLine });
    }
    toast.success("Added", { description: "When its file changes, this slide changes too." });
  };

  if (!repo) return <p className="py-8 text-center text-sm text-muted-foreground">Open a deck from a repository first. The other file has to be in the same repository.</p>;
  if (!paths) return <p className="py-8 text-center text-sm text-muted-foreground">{tree.isError ? tree.error.message : "Loading files…"}</p>;
  if (!all.length) return <p className="py-8 text-center text-sm text-muted-foreground">There is no other Markdown file in this repository yet.</p>;
  return (
    <div className="grid min-h-0 flex-1 gap-4 sm:grid-cols-[230px_minmax(0,1fr)]">
      <div className="flex min-h-0 flex-col gap-2 max-sm:max-h-44">
        <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className="h-9 shrink-0 text-[13px]" />
        <div role="group" aria-label="Files" className="min-h-0 flex-1 overflow-y-auto">
          {found.slice(0, SHOWN).map((p) => {
            const name = p.split("/").pop()!;
            const folder = p.slice(0, -name.length - 1);
            return (
              <button key={p} type="button" aria-pressed={p === file} title={p} onClick={() => setFile(p)} className={cn("flex w-full min-w-0 flex-col rounded-md px-2.5 py-1.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", p === file && "bg-accent")}>
                <span className="w-full truncate text-[13px]">{name}</span>
                {folder && <span className="w-full truncate text-[11px] text-muted-foreground">{folder}</span>}
              </button>
            );
          })}
          {!found.length && <p className="px-2.5 py-4 text-xs text-muted-foreground">No file matches.</p>}
          {found.length > SHOWN && <p className="px-2.5 py-2 text-xs text-muted-foreground">{found.length - SHOWN} more. Search to find them.</p>}
        </div>
      </div>
      <div className="min-h-0 overflow-y-auto p-0.5">
        {file ? (
          <Parts key={file} file={file} onPick={insert} />
        ) : (
          <div className="grid h-full min-h-40 place-items-center text-center text-[13px] text-muted-foreground">
            <p><Icon name="link" className="mb-2 inline-block text-2xl" /><br />Choose a file to see what it has.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Choose a slide, diagram, list, table or code from another file. The deck keeps a link to it. */
export function PartDialog() {
  const open = useUi((s) => s.modal === "part");
  const closeModal = useUi((s) => s.closeModal);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) return;
        useEditor.getState().set({ insertInto: null });
        closeModal();
      }}
    >
      <DialogContent className="flex h-[min(640px,85vh)] flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Part of another file</DialogTitle>
          <DialogDescription>Pick a slide, diagram, table or list. Your deck links to it, so it always shows what the file says now.</DialogDescription>
        </DialogHeader>
        {open && <Files onClose={closeModal} />}
      </DialogContent>
    </Dialog>
  );
}
