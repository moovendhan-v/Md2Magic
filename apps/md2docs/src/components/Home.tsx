//@ts-nocheck
/* Where the documents are: start one, open one, find one. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useLibrary, titleOf } from "@/store/useLibrary";
import { useGitStore, splitKey, isChanged, changedKeys } from "@/store/useGitStore";
import { useOpen } from "@/components/Opener";
import { STARTERS, starterText, FIRST_LINES } from "@/lib/starters";
import { downloadBlob } from "@/lib/exportActions";
import { cn } from "@/lib/utils";
import { AppSwitcher } from "@/components/AppSwitcher";
import { Repositories, SignInCard, Account, CommitButton, GitHubStatusBar } from "@/components/GitHubSync";
import TemplateGallery from "@/components/TemplateGallery";
import ThemeButton from "@/components/ThemeButton";
import { Menu, MenuItem, MenuLine } from "@/components/ui/menu";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  FileText, Files, LayoutTemplate, Search, Plus, Upload, LayoutGrid, List, MoreHorizontal, Pencil, Copy, Download, Trash2, EyeOff,
  Menu as MenuIcon,
} from "lucide-react";

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function ago(at) {
  const minutes = Math.round((at - Date.now()) / 60000);
  if (minutes > -1) return "Just now";
  if (minutes > -60) return sentence(relative.format(minutes, "minute"));
  if (minutes > -60 * 24) return sentence(relative.format(Math.round(minutes / 60), "hour"));
  const days = Math.round(minutes / 1440);
  if (days > -7) return sentence(relative.format(days, "day"));
  return new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
const sentence = (s) => s[0].toUpperCase() + s.slice(1);

/* The documents of this browser and the repository files used here, latest first. */
export function useDocuments() {
  const docs = useLibrary((s) => s.docs);
  const { user, repos, files } = useGitStore();
  return useMemo(() => {
    const chosen = (key) => user && repos.some((r) => r.id === splitKey(key).repo);
    const seen = new Set(docs.map((d) => d.key));
    const drafts = changedKeys(files).filter((k) => !seen.has(k)).map((key) => ({ id: `git:${key}`, key, at: 0 }));
    return [...docs, ...drafts].filter((d) => !d.key || chosen(d.key)).map((d) => {
      if (!d.key) return { ...d, title: d.name === "document" ? titleOf(d.text) || "Untitled" : d.name, where: "Only in this browser" };
      const { repo, path } = splitKey(d.key);
      return {
        ...d, repo, path, text: files[d.key]?.text || "", title: titleOf(files[d.key]?.text) || path.split("/").pop(),
        where: [repo.split("/")[1], ...path.split("/").slice(0, -1)].join(" / "), changed: isChanged(files[d.key]),
      };
    });
  }, [docs, user, repos, files]);
}

/* A page at whatever width there is. */
function Page({ page }) {
  const box = useRef(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / page.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [page.width]);
  const inner = useMemo(() => ({ __html: page.html }), [page.html]);
  return (
    <div ref={box} aria-hidden="true" inert="" className="pointer-events-none w-full overflow-hidden rounded-[3px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,.08),0_8px_24px_rgba(0,0,0,.18)]"
      style={{ height: page.height * scale }}>
      {scale > 0 && <div style={{ width: page.width, height: page.height, transform: `scale(${scale})`, transformOrigin: "top left" }} dangerouslySetInnerHTML={inner} />}
    </div>
  );
}
const EmptyPage = ({ text }) => (
  <div aria-hidden="true" className="h-full w-full overflow-hidden whitespace-pre-wrap break-words rounded-[3px] bg-white p-4 text-[7px] leading-relaxed text-zinc-500 shadow-[0_0_0_1px_rgba(0,0,0,.08),0_8px_24px_rgba(0,0,0,.18)]">
    {text.slice(0, 700)}
  </div>
);

function DocMenu({ doc, onRename }) {
  const { copy, remove } = useLibrary.getState();
  const download = () => downloadBlob(new Blob([doc.text], { type: "text/markdown" }), `${doc.name}.md`);
  return (
    <Menu label={`Options for ${doc.title}`} title="Options" button={() => <MoreHorizontal className="h-4 w-4" />}
      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted">
      {doc.key ? (
        <MenuItem icon={<EyeOff className="h-4 w-4" />} disabled={doc.changed} onClick={() => remove(doc.id)}>Take off this list</MenuItem>
      ) : (
        <>
          <MenuItem icon={<Pencil className="h-4 w-4" />} onClick={onRename}>Rename</MenuItem>
          <MenuItem icon={<Copy className="h-4 w-4" />} onClick={() => copy(doc.id)}>Make a copy</MenuItem>
          <MenuItem icon={<Download className="h-4 w-4" />} onClick={download}>Download Markdown</MenuItem>
          <MenuLine />
          <MenuItem danger icon={<Trash2 className="h-4 w-4" />} onClick={() => window.confirm(`Delete “${doc.title}”? It is only in this browser.`) && remove(doc.id)}>Delete</MenuItem>
        </>
      )}
    </Menu>
  );
}

function Doc({ doc, list }) {
  const open = useOpen();
  const [naming, setNaming] = useState(false);
  const go = () => (doc.key ? open.file(doc.repo, doc.path) : open.doc(doc.id));
  const rename = (value) => {
    setNaming(false);
    if (value.trim() && value.trim() !== doc.name) useLibrary.getState().rename(doc.id, value);
  };
  const name = naming ? (
    <input autoFocus aria-label="New name" defaultValue={doc.title} onFocus={(e) => e.target.select()} onBlur={(e) => rename(e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); if (e.key === "Escape") setNaming(false); }}
      className="relative z-10 h-7 w-full rounded-md border border-primary bg-background px-1.5 text-sm font-medium outline-none" />
  ) : (
    // the whole card opens the document; the menu lies on top of it
    <button type="button" onClick={go} className="block w-full truncate text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
      {doc.changed && <span className="mr-1.5 inline-block h-[7px] w-[7px] rounded-full bg-primary align-middle" title="Not committed" />}
      {doc.title}
    </button>
  );
  const when = [doc.at && ago(doc.at), doc.changed && "not committed"].filter(Boolean).join(", ");
  const picture = doc.page ? <Page page={doc.page} /> : <EmptyPage text={doc.text} />;
  const wide = doc.page && doc.page.width > doc.page.height;
  if (list) {
    return (
      <li className="relative flex items-center gap-3.5 border-b py-2.5 last:border-0 hover:bg-muted/60 [contain-intrinsic-size:76px] sm:rounded-lg sm:px-2">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-white">{picture}</div>
        <div className="min-w-0 flex-1">{name}<div className="truncate text-[13px] text-muted-foreground">{doc.where}</div></div>
        <span className="shrink-0 text-[13px] text-muted-foreground max-sm:hidden">{when}</span>
        <div className="relative z-10"><DocMenu doc={doc} onRename={() => setNaming(true)} /></div>
      </li>
    );
  }
  return (
    <li className="group relative min-w-0">
      <div className={cn("h-[212px] overflow-hidden rounded-xl border bg-muted transition-colors group-hover:border-foreground/25", wide ? "px-4 pt-11" : "px-[12%] pt-5")}>{picture}</div>
      <div className="mt-2.5 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          {name}
          <div className="truncate text-[13px] leading-snug text-muted-foreground">{doc.where}</div>
          <div className="truncate text-[13px] leading-snug text-muted-foreground">{sentence(when || " ")}</div>
        </div>
        <div className="relative z-10 -mr-1 opacity-0 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"><DocMenu doc={doc} onRename={() => setNaming(true)} /></div>
      </div>
    </li>
  );
}

export function useStarter() {
  const open = useOpen();
  return (s) => starterText(s.id).then((text) => open.text(text), (err) => alert(err.message));
}

function Starters({ all = false }) {
  const open = useOpen();
  const start = useStarter();
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5")}>
      {!all && (
        <button type="button" onClick={open.blank} aria-label="New document"
          className="flex h-[104px] items-end justify-between rounded-[14px] bg-primary p-4 text-left text-primary-foreground outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-44 sm:flex-col-reverse sm:items-start">
          <span className="display text-[25px]">New<br />document</span>
          <Plus className="h-7 w-7" strokeWidth={1.75} />
        </button>
      )}
      {STARTERS.slice(0, all ? undefined : 4).map((s) => (
        <button key={s.id} type="button" onClick={() => start(s)}
          className={cn("group relative flex h-44 flex-col overflow-hidden rounded-[14px] border bg-card px-4 pt-4 text-left outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring", !all && "max-sm:hidden sm:max-lg:last:hidden")}>
          <span className="block text-[15px] font-semibold leading-snug">{s.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{s.about}</span>
          <img src={`/examples/${s.id}.webp`} alt="" loading="lazy" className="absolute left-4 top-[76px] w-[calc(100%-32px)] rounded-t bg-white shadow-[0_0_0_1px_rgba(0,0,0,.12),0_10px_30px_rgba(0,0,0,.25)] transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transform-none" />
        </button>
      ))}
    </div>
  );
}

function Side({ place, onSearch, onLeave = () => {} }) {
  const open = useOpen();
  const item = (id, name, Icon) => (
    <button type="button" aria-current={place === id ? "page" : undefined} onClick={() => { open.home(id); onLeave(); }}
      className={cn("flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-sm", place === id ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
      <Icon className="h-4 w-4" strokeWidth={1.75} /> {name}
    </button>
  );
  return (
    <div className="flex h-full min-h-0 flex-col gap-0.5 bg-side px-3 pb-4 pt-3">
      <div className="flex items-center gap-1.5 pb-3.5">
        <AppSwitcher />
        <a href="/" className="flex flex-1 items-center gap-2.5 rounded-lg" title="About md2docs" onClick={(e) => { e.preventDefault(); open.home("landing"); }}>
          <Logo /> <span className="display text-[17px]">md2docs</span>
        </a>
      </div>
      <button type="button" onClick={() => { onLeave(); onSearch(); }} className="mb-2.5 flex h-9 items-center gap-2.5 rounded-lg border bg-card px-2.5 text-sm text-muted-foreground hover:border-foreground/30">
        <Search className="h-4 w-4" /> <span className="flex-1 text-left">Search</span> <Kbd>Ctrl K</Kbd>
      </button>
      {item("documents", "Documents", Files)}
      {item("templates", "Templates", LayoutTemplate)}
      <Repositories />
      <SignInCard />
      <Account />
    </div>
  );
}
export const Kbd = ({ children }) => <kbd className="rounded-[5px] border px-1.5 py-px font-mono text-[11px] text-muted-foreground">{children}</kbd>;
export const Logo = () => <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><FileText className="h-4 w-4" /></span>;

function FilePicker({ className, children }) {
  const open = useOpen();
  return (
    <label className={cn("flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted focus-within:ring-2 focus-within:ring-ring", className)}>
      {children}
      <input type="file" multiple accept=".md,.markdown,.txt,.docx" className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; open.files(files); }} />
    </label>
  );
}

const FILTERS = [["all", "All"], ["github", "GitHub"], ["here", "This browser"]];
const SHOWN = 12;

function Recent({ docs }) {
  const signedIn = useGitStore((s) => !!s.user);
  const [filter, setFilter] = useState("all");
  const [all, setAll] = useState(false);
  const [list, setListValue] = useState(() => localStorage.getItem("md2docs_list") === "1");
  const setList = (on) => { setListValue(on); try { localStorage.setItem("md2docs_list", on ? "1" : "0"); } catch { /* private mode */ } };
  const phone = useNarrow();
  const shown = docs.filter((d) => filter === "all" || !signedIn || Boolean(d.key) === (filter === "github"));
  return (
    <section aria-label="Recent documents" className="mt-9">
      <div className="mb-4 flex h-9 items-center gap-3">
        <h2 className="display flex-1 text-[21px]">Recent</h2>
        {signedIn && (
          <div role="group" aria-label="Show" className="flex gap-1 rounded-[10px] bg-muted p-[3px]">
            {FILTERS.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                className={cn("rounded-[7px] px-3 py-1 text-[13px] font-medium max-sm:px-2", filter === id ? "bg-background shadow-sm dark:bg-secondary" : "text-muted-foreground hover:text-foreground")}>{name}</button>
            ))}
          </div>
        )}
        <button type="button" onClick={() => setList(!list)} title={list ? "Show as pages" : "Show as a list"} aria-label={list ? "Show as pages" : "Show as a list"} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground max-sm:hidden">
          {list ? <LayoutGrid className="h-[17px] w-[17px]" /> : <List className="h-[17px] w-[17px]" />}
        </button>
      </div>
      {shown.length ? (
        <ul className={list || phone ? "" : "grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-3 xl:grid-cols-4"}>
          {shown.slice(0, all ? undefined : SHOWN).map((d) => <Doc key={d.id} doc={d} list={list || phone} />)}
        </ul>
      ) : <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
      {shown.length > SHOWN && !all && (
        <button type="button" onClick={() => setAll(true)} className="mx-auto mt-8 flex h-9 items-center rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted">Show all {shown.length}</button>
      )}
    </section>
  );
}

export function useNarrow(width = 640) {
  const query = `(max-width: ${width - 1}px)`;
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const on = () => setNarrow(media.matches);
    media.addEventListener("change", on);
    return () => media.removeEventListener("change", on);
  }, [query]);
  return narrow;
}

export default function Home({ place, onSearch }) {
  const docs = useDocuments();
  const loaded = useLibrary((s) => s.loaded);
  const { user, settled } = useGitStore();
  const open = useOpen();
  const [menu, setMenu] = useState(false);
  const first = loaded && settled && !user && !docs.length;
  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="w-64 shrink-0 border-r max-md:hidden"><Side place={place} onSearch={onSearch} /></aside>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle><SheetDescription className="sr-only">Pages and repositories</SheetDescription>
          {menu && <Side place={place} onSearch={onSearch} onLeave={() => setMenu(false)} />}
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1.5 px-3 md:hidden">
          <AppSwitcher /><Logo /><span className="display flex-1 pl-1 text-[17px]">md2docs</span>
          <button type="button" aria-label="Search" onClick={onSearch} className="p-2 text-muted-foreground"><Search className="h-5 w-5" /></button>
          <button type="button" aria-label="Menu" onClick={() => setMenu(true)} className="p-2 text-muted-foreground"><MenuIcon className="h-5 w-5" /></button>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">
          {!loaded || !settled ? null : place === "templates" ? (
            <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 md:px-12 md:pt-9">
              <div className="flex items-center gap-2"><h1 className="display flex-1 text-[34px] md:text-[40px]">Templates</h1><ThemeButton /></div>
              <h2 className="display mb-4 mt-8 text-[21px]">Ready documents</h2>
              <Starters all />
              <h2 className="display mb-1 mt-10 text-[21px]">Designs</h2>
              <p className="mb-4 text-sm text-muted-foreground">Pick one to start a new document with it. You can switch the design of any document later.</p>
              <TemplateGallery columns={3} pick={(key) => open.text(FIRST_LINES, "", key)} />
            </div>
          ) : (
            <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-2 md:px-12 md:pt-9">
              {first ? (
                <>
                  <div className="flex justify-end"><ThemeButton /></div>
                  <h1 className="display max-w-[15ch] text-[40px] md:text-[62px]">Write text. Send a finished document.</h1>
                  <p className="mb-9 mt-4 max-w-[62ch] text-base text-muted-foreground md:text-lg">Word, PDF or a link, designed for you. Free, and you can start without an account.</p>
                </>
              ) : (
                <div className="mb-5 flex items-center gap-2 md:mb-7">
                  <h1 className="display flex-1 text-[34px] md:text-[40px]">Documents</h1>
                  <ThemeButton /><CommitButton onlyChanged />
                  <FilePicker><Upload className="h-4 w-4" /> <span className="max-sm:hidden">Open a file</span></FilePicker>
                </div>
              )}
              <Starters />
              {first ? (
                <div className="mt-7 flex flex-wrap items-center gap-4 rounded-[14px] border border-dashed bg-card px-5 py-6">
                  <Upload className="h-5 w-5 shrink-0" />
                  <div className="min-w-[200px] flex-1">
                    <h2 className="font-semibold">Already have a file?</h2>
                    <p className="text-sm text-muted-foreground">Drop a Markdown file here. Drop a Word file to take over its design.</p>
                  </div>
                  <FilePicker>Open a file</FilePicker>
                </div>
              ) : docs.length > 0 && <Recent docs={docs} />}
            </div>
          )}
        </main>
        <GitHubStatusBar home />
      </div>
    </div>
  );
}
