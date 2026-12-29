import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { FolderGit2, type LucideIcon, Search } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { filesQuery, productsQuery, reposQuery } from "@/lib/api";
import { infoOf, newUrl, PRODUCTS, siteUrl } from "@/lib/products";
import { remember, useRecent } from "@/lib/recent";

interface Hit { id: string; group: string; label: string; note: string; icon: LucideIcon; field?: string; go: () => void }

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Everything in one search: files of the open repository, recent files, repositories, and starting something new. */
export function Finder({ user, repo }: { user: string; repo?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setOpen((was) => !was);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:max-lg:w-64 min-[1700px]:w-64" aria-label="Find a file or repository">
        <Search className="size-4 shrink-0" aria-hidden /> <span className="flex-1 truncate text-left max-md:hidden lg:max-[1700px]:hidden">Find a file or repository</span>
        <kbd className="font-sans text-xs whitespace-nowrap max-md:hidden lg:max-[1700px]:hidden">{isMac ? "⌘K" : "Ctrl K"}</kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-[max(1rem,12dvh)] left-1/2 z-50 flex max-h-[min(32rem,76dvh)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl outline-none">
          <Dialog.Title className="sr-only">Find a file or repository</Dialog.Title>
          <Results user={user} repo={repo} close={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Results({ user, repo, close }: { user: string; repo?: string; close: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const recent = useRecent(user);
  const repos = useQuery(reposQuery).data ?? [];
  const files = useQuery({ ...filesQuery(repo ?? ""), enabled: !!repo }).data?.files ?? [];
  const products = useQuery(productsQuery).data ?? [];
  const startOf = (id: string) => products.find((p) => p.id === id && p.online)?.startUrl;

  const name = repo?.split("/")[1];
  const hits: Hit[] = [];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const add = (group: string, most: number, all: Omit<Hit, "group">[]) => {
    hits.push(...all.filter((h) => words.every((w) => `${h.label} ${h.note}`.toLowerCase().includes(w))).slice(0, most).map((h) => ({ ...h, group })));
  };
  const fileHit = (r: Parameters<typeof remember>[1], note: string) => {
    const app = infoOf(r);
    return { id: `file:${r.repo}/${r.path}`, label: r.title, note, icon: app.icon, field: app.field, go: () => { remember(user, r); const href = siteUrl(r, r.repo); if (href) location.assign(href); else void navigate({ to: "/file", search: { repo: r.repo, file: r.path } }); } };
  };
  add("Recent", 4, recent.map((r) => fileHit(r, `${r.repo.split("/")[1]}/${r.path}`)));
  const shown = new Set(hits.map((h) => h.id));
  if (repo) add(`Files in ${name}`, words.length ? 20 : 5, files.map((f) => fileHit({ ...f, repo }, f.path)).filter((h) => !shown.has(h.id)));
  add("Repositories", words.length ? 20 : 5, repos.filter((r) => r.id !== repo).map((r) => ({ id: `repo:${r.id}`, label: r.id.split("/")[1], note: r.id.split("/")[0], icon: FolderGit2, go: () => void navigate({ to: "/dashboard", search: { repo: r.id } }) })));
  if (repo) add("Start something new", 3, PRODUCTS.flatMap((p) => {
    const start = startOf(p.id);
    return start ? [{ id: `new:${p.id}`, label: `New ${p.make}`, note: `in ${name}`, icon: p.icon, field: p.field, go: () => location.assign(newUrl(start, repo)) }] : [];
  }));

  const active = Math.min(at, hits.length - 1);
  const choose = (hit?: Hit) => {
    if (!hit) return;
    close();
    hit.go();
  };
  useEffect(() => {
    list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [active, query]);

  return (
    <>
      <div className="flex items-center gap-3 border-b px-4">
        <Search className="size-4.5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          autoFocus role="combobox" aria-expanded aria-controls="finder-hits" aria-activedescendant={hits.length ? `finder-${active}` : undefined}
          aria-label="Find a file or repository" placeholder="Type a name" autoComplete="off" spellCheck={false} value={query}
          onChange={(e) => { setQuery(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !hits.length) return;
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step) setAt((active + step + hits.length) % hits.length);
            else if (e.key === "Enter") choose(hits[active]);
            else return;
            e.preventDefault();
          }}
          className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div ref={list} id="finder-hits" role="listbox" aria-label="Results" className="overflow-y-auto p-2">
        {!hits.length && <p role="status" className="px-3 py-10 text-center text-sm text-muted-foreground">Nothing matches “{query}”.</p>}
        {hits.map((h, i) => (
          <div key={h.id} role="presentation">
            {h.group !== hits[i - 1]?.group && <p role="presentation" className="px-2.5 pt-3 pb-1 text-xs font-medium text-muted-foreground">{h.group}</p>}
            <div id={`finder-${i}`} role="option" aria-selected={i === active} onPointerMove={() => i !== active && setAt(i)} onClick={() => choose(h)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 ${i === active ? "bg-accent" : ""}`}>
              <span className={`grid size-7 shrink-0 place-items-center rounded-md ${h.field ?? "bg-muted"}`}><h.icon className="size-4" aria-hidden /></span>
              <span className="min-w-0 truncate text-sm font-medium">{h.label}</span>
              <span className="ml-auto max-w-[50%] truncate text-xs text-muted-foreground">{h.note}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
