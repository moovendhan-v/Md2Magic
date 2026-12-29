import { ChevronDown, CircleAlert, FileText, FolderGit2, FolderOpen, Images, Info, LayoutTemplate, Palette, Redo2, Shapes, SlidersHorizontal, Type, Undo2, X, Image as Picture } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppSwitcher } from "@/components/apps";
import { AskAi } from "@/components/ask-ai";
import { Busy, type Does } from "@/components/board";
import { Canvas, type Spot } from "@/components/canvas";
import { Few } from "@/components/controls";
import { Editor, type EditorHandle } from "@/components/editor";
import { Export } from "@/components/export";
import { Gallery } from "@/components/gallery";
import { Inspector } from "@/components/inspector";
import { addPicture, OwnFiles } from "@/components/own-files";
import { Elements, Pictures, Ready as Designs, Style, Texts, type Where } from "@/components/panels";
import { Repository, useRepo } from "@/components/repository";
import { Resizer, useSize } from "@/components/resizer";
import { Shelf } from "@/components/shelf";
import { type Field, linesOf } from "@/components/stage";
import { useReady } from "@/components/still";
import { SaveTo } from "@/components/save-to";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { LAYOUTS, layoutFor } from "@/layouts";
import { readyOf } from "@/lib/ask";
import { check } from "@/lib/check";
import { lookOf, nameOf, readDoc, shotsOf } from "@/lib/doc";
import type { Carries } from "@/lib/drag";
import { addExtra, addSheet, copySheet, mediaSheet, moveSheet, removeSheet, setExtra, setSlide, setWord, setWords, slideSheet, wordsOf } from "@/lib/edit";
import { type Extra, newExtra } from "@/lib/extras";
import { useFilled } from "@/lib/filled";
import { ask, HUB, opened, setOpened, wanted } from "@/lib/repo";
import { useHistory } from "@/lib/history";
import { iconTest } from "@/lib/icons";
import { local } from "@/lib/local";
import { CantSave, download, fileOf, nameFor, packOf, pdfOf, slug, textOf, type Kind } from "@/lib/save";
import { quoted, setSetting } from "@/lib/setting";
import { pixels, SIZES } from "@/lib/sizes";
import { openFilm, toFilm } from "@/lib/video";

/** Every file in the folder `examples`. */
const EXAMPLES = Object.entries(import.meta.glob<string>("../examples/*.md", { eager: true, query: "?raw", import: "default" })).sort(([a], [b]) => a.localeCompare(b)).map(([, md]) => ({ md, title: readDoc(md).title }));
const KEY = "md2image-draft";
const kept = () => {
  if (local) return "";
  try { return localStorage.getItem(KEY) || EXAMPLES[0].md; } catch { return EXAMPLES[0].md; }
};
const MENU = "z-50 rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg";
const ENTRY = "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left outline-none data-highlighted:bg-muted";
const Menu = ({ button, children, align = "start", className = "min-w-56" }: { button: ReactNode; children: ReactNode; align?: "start" | "end"; className?: string }) => <DropdownMenu.Root><DropdownMenu.Trigger asChild>{button}</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content align={align} sideOffset={6} collisionPadding={8} className={`${MENU} max-h-[min(34rem,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto ${className}`}>{children}</DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>;

const TOOLS = [["design", "Design", LayoutTemplate], ["text", "Text", Type], ["elements", "Elements", Shapes], ["pictures", "Pictures", Picture], ["style", "Style", Palette], ["edit", "Edit", SlidersHorizontal], ["markdown", "Markdown", FileText], ["repo", "Repository", FolderGit2]] as const;
type Tool = (typeof TOOLS)[number][0];
const TOOL = "md2image-tool";
const lastTool = (): Tool => {
  try { const t = localStorage.getItem(TOOL); if (TOOLS.some(([id]) => id === t && id !== "edit")) return t as Tool; } catch { /* It is only not kept. */ }
  return local ? "markdown" : "design";
};
/** Whether there is room for the panel on the right. */
const roomy = () => matchMedia("(min-width: 80rem)").matches;

export function App() {
  const { md, change: setMd, undo, redo } = useHistory(kept);
  /** A moment after the last letter, so that not every letter draws everything. */
  const [calm, setCalm] = useState(md);
  const put = (text: string, typing?: boolean) => { setMd(text, typing); setCalm(text); };
  useEffect(() => {
    const timer = setTimeout(() => {
      setCalm(md);
      if (!local) try { localStorage.setItem(KEY, md); } catch { /* It is only not kept. */ }
    }, 200);
    return () => clearTimeout(timer);
  }, [md]);
  const [asking, setAsking] = useState<string>();
  const plain = useMemo(() => readDoc(asking ?? calm), [asking, calm]);
  const { doc, problems: broken, waits } = useFilled(plain);
  const repo = useRepo();
  const { ready, problems: missing, busy } = useReady(doc);
  const problems = useMemo(() => new Map([...missing, ...broken]), [missing, broken]);
  const [problem, setProblem] = useState("");
  const fail = (e: unknown) => { if (!(e instanceof CantSave)) console.error(e); setProblem(e instanceof Error ? e.message : String(e)); };

  // A file on the computer: what is typed goes into it, and what others write into it comes here.
  const onDisk = useRef<string>(undefined);
  useEffect(() => {
    if (!local) return;
    const { read, watch } = local;
    const load = () => void read().then((text) => {
      if (text === onDisk.current) return;
      onDisk.current = text;
      put(text);
    });
    load();
    return watch(load);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!local || local.makes || onDisk.current === undefined || calm === onDisk.current || !calm) return;
    onDisk.current = calm;
    local.write(calm).catch(fail);
  }, [calm]);

  const [isIcon, setIsIcon] = useState<(name: string) => boolean>();
  const hasIcons = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?:[a-z0-9-]+:/m.test(calm);
  useEffect(() => { if (hasIcons) void iconTest().then((is) => setIsIcon(() => is), () => {}); }, [hasIcons]);
  const notes = useMemo(() => (calm ? check(calm, LAYOUTS, isIcon) : []), [calm, isIcon]);
  const errors = notes.filter((n) => n.level === "error").length;

  const editor = useRef<EditorHandle>(null);
  const [ai, setAi] = useState(() => !local && location.hash === "#post");
  const [asks, setAsks] = useState<{ now?: string; take: (id: string) => void } | null>(null);
  const [tool, setTool] = useState<Tool>(lastTool);
  /** The panel can be closed, for a larger image. */
  const [open, setOpen] = useState(true);
  const [shelf, setShelf] = useState<"ready" | "layouts" | "slides">("ready");
  const [where, setWhere] = useState<Where>("top");
  const [only, setOnly] = useState(false);
  const [all, setAll] = useState(false);
  const [asked, setAsked] = useState("");
  /** What is chosen on the image: something on top of it, or its words. */
  const [top, setTop] = useState<number | null>(null);
  const [field, setField] = useState<Field | null>(null);
  /** Once the slides were there, they stay. */
  const [slidesOnce, setSlidesOnce] = useState(false);
  /** The image whose slide is to be another one. */
  const [other, setOther] = useState<number | null>(null);
  const [picked, setPicked] = useState(0);
  const active = Math.max(0, Math.min(picked, doc.sheets.length - 1));
  const sheet = doc.sheets[active];
  const sizes = sheet ? lookOf(doc, sheet).sizes : doc.settings.sizes;
  const size = sizes.find((s) => s.id === asked) ?? sizes[0];
  const [zoom, setZoom] = useSize("fit", 100);
  const [wide, setWide] = useSize("side", 480);
  const [narrow, setNarrow] = useSize("panel", 340);
  const [side, setSide] = tool === "markdown" ? [wide, setWide] : [narrow, setNarrow];
  const show = (t: Tool) => { setTool(t); setOpen(true); try { localStorage.setItem(TOOL, t); } catch { /* It is only not kept. */ } };
  const go = (n: number) => { if (n !== active) { setTop(null); setField(null); } setPicked(n); };
  // Ctrl Z also takes back what was done with the mouse, wherever the hand is.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("dialog") || (/^(INPUT|TEXTAREA)$/.test(el.tagName) && el.getAttribute("aria-label") !== "Markdown" && !/^(range|color|checkbox)$/.test((el as HTMLInputElement).type))) return;
      const key = e.key.toLowerCase();
      const go = key === "z" ? (e.shiftKey ? redo : undo) : key === "y" ? redo : null;
      if (go === null) return;
      e.preventDefault();
      const at = go?.();
      if (at !== undefined && el.getAttribute("aria-label") === "Markdown") requestAnimationFrame(() => editor.current?.put(at));
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [undo, redo]);

  const setStyle = (name: string, value: string, typing?: boolean) => {
    if (!sheet) return;
    const bare = (text: string, words: string[]) => words.reduce((t, w) => setWord(t, active, w, ""), text);
    // All changes in one image go away together.
    if (!name) return put(bare(md, ["theme", "accent", "background", "align", "frame"]));
    if (only) return put(setWord(md, active, name, quoted(value)), typing);
    // What is chosen for all is also seen here.
    put(setSetting(name in sheet.own ? bare(md, [name]) : md, name, quoted(value)), typing);
  };
  const toggle = (id: string) => {
    const now = doc.settings.sizes.map((s) => s.id);
    const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
    if (next.length) put(setSetting(md, "sizes", next.join(", ")));
  };
  /** New images behind the chosen one. */
  const addSheets = (texts: string[]) => {
    const at = doc.sheets.length ? active + 1 : 0;
    put(texts.reduce((text, t, i) => addSheet(text, Math.min(at + i, readDoc(text).sheets.length), t), md));
    setAll(false);
    setTop(null);
    setField(null);
    setPicked(at);
  };
  const showShelf = (which: typeof shelf) => {
    show("design");
    setShelf(which);
    if (which === "slides") setSlidesOnce(true); else setOther(null);
  };
  const toLine = (n: number, mark?: boolean) => {
    show("markdown");
    requestAnimationFrame(() => editor.current?.goTo(n, mark));
  };
  /** An image that is chosen in another place. The text follows, if it is open. */
  const choose = (n: number) => { go(n); if (tool === "markdown" && open && doc.sheets[n]) requestAnimationFrame(() => editor.current?.goTo(doc.sheets[n].line)); };
  const takeTop = (n: number | null) => { setTop(n); if (n !== null) { setField(null); if (!roomy() && tool !== "markdown") show("edit"); } };
  const addTop = (e: Extra) => {
    if (!sheet) return;
    put(addExtra(md, active, e));
    setAll(false);
    setField(null);
    setTop(sheet.extras?.length ?? 0);
  };
  const place = (e: Extra, at?: Spot): Extra => (at ? { ...e, x: at.x, y: at.y, ...(e.to && { to: [Math.min(100, at.x + e.to[0] - e.x), Math.min(100, at.y + e.to[1] - e.y)] as [number, number] }) } : e);
  const dropped = (what: Carries, value: string, at: Spot | { behind: number }) => {
    const spot = "x" in at ? at : undefined;
    if (what === "extra") { try { addTop(place(JSON.parse(value) as Extra, spot)); } catch { /* It came from somewhere else. */ } }
    else if (what === "own") addTop(place(newExtra("picture", value), spot));
    else if (what === "page" && "behind" in at) { put(moveSheet(md, Number(value), at.behind)); go(at.behind); setPicked(at.behind); }
    else if (what === "layout") { const n = ("behind" in at ? at.behind : active) + 1; put(addSheet(md, Math.min(n, doc.sheets.length), value)); go(n); }
  };
  // Ctrl D is one more of what is chosen.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const chosen = top === null ? undefined : sheet?.extras?.[top];
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "d" || !chosen || (e.target as HTMLElement).closest("dialog, textarea")) return;
      e.preventDefault();
      addTop(place(chosen, { x: Math.min(100, chosen.x + 4), y: Math.min(100, chosen.y + 4) }));
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });

  const [kind, setKind] = useState<Kind>("png");
  const [scale, setScale] = useState(1);
  const [work, setWork] = useState<number | null>(null);
  /** What is saved is drawn from the newest text, and not from what is on the screen at that moment. */
  const run = async (job: (now: Awaited<ReturnType<typeof readyOf>>["ready"]) => Promise<void>) => {
    if (work !== null) return;
    setProblem("");
    setWork(0);
    try {
      const now = await readyOf(readDoc(md));
      for (const [id, why] of now.problems) throw new CantSave(`“${nameOf(now.ready.doc.sheets[id])}”: ${why}`);
      await job(now.ready);
    } catch (e) { fail(e); throw e; } finally { setWork(null); }
  };
  const quiet = () => {};
  const does: Does = {
    pick: (n, _line, z) => { choose(n); if (z) { setAsked(z.id); setAll(false); } },
    save: (sheet, size) => void run(async (now) => {
      const { blob, kind: got } = await fileOf(now, now.doc.sheets[sheet.id], size, { kind, scale, md });
      download(blob, nameFor(now.doc, sheet, size, got));
    }).catch(quiet),
    // The clipboard wants the promise at once, while the click is still fresh.
    copy: (sheet, size) => {
      const image = readyOf(readDoc(md)).then(async ({ ready: now }) => (await fileOf(now, now.doc.sheets[sheet.id], { ...size, most: undefined })).blob);
      return navigator.clipboard.write([new ClipboardItem({ "image/png": image })]).catch((e) => { setProblem("Your browser did not allow to copy the image. Download it instead."); throw e; });
    },
    pdf: (size) => void run(async (now) => download(await pdfOf(now, size), `${slug(now.doc.title)}-${size.id}.pdf`)).catch(quiet),
    move: (from, to) => { put(moveSheet(md, from, to)); go(to); },
    twice: (at) => { put(copySheet(md, at)); go(at + 1); },
    remove: (at) => { put(removeSheet(md, at)); setTop(null); setField(null); setPicked(Math.max(0, at - 1)); },
  };
  const count = shotsOf(doc).length;
  const saveAll = () => void run(async (now) => {
    const shots = shotsOf(now.doc);
    if (shots.length !== 1) return download(await packOf(now, md, { kind, scale }, setWork), `${slug(now.doc.title)}.zip`);
    const { blob, kind: got } = await fileOf(now, shots[0].sheet, shots[0].size, { kind, scale, md });
    download(blob, nameFor(now.doc, shots[0].sheet, shots[0].size, got));
  }).catch(quiet);

  // `md2image make`: no window and nobody who clicks.
  const began = useRef(false);
  useEffect(() => {
    if (!local?.makes || began.current || !doc.sheets.length || waits) return;
    began.current = true;
    const { give, tell } = local;
    void (async () => {
      try {
        const { ready: now, problems: bad } = await readyOf(doc);
        for (const [id, why] of bad) throw new CantSave(`“${nameOf(doc.sheets[id])}”: ${why}`);
        const shots = shotsOf(doc);
        for (const { sheet, size } of shots) {
          const { blob, kind: got } = await fileOf(now, sheet, size, { md: calm });
          await give(nameFor(doc, sheet, size, got), blob);
        }
        for (const size of new Map(shots.map((s) => [s.size.id, s.size])).values()) if (size.id === "carousel" && shots.filter((s) => s.size.id === size.id).length > 1) await give(`${slug(doc.title)}-${size.id}.pdf`, await pdfOf(now, size));
        await tell({ done: true });
      } catch (e) { await tell({ error: e instanceof Error ? e.message : String(e) }); }
    })();
  }, [doc, waits]); // eslint-disable-line react-hooks/exhaustive-deps

  const { settings } = doc;
  const kinds = useMemo(() => doc.sheets.map((s) => layoutFor(s, settings.version).id), [doc, settings.version]);
  const drop = (f: File) => void addPicture(f).then((id) => addSheets([mediaSheet(id)]), fail);
  const begin = (text: string) => { setOpened(); put(text); setPicked(0); setTop(null); setField(null); setAll(false); setAsked(""); };
  const openFile = (f: File) => void textOf(f).then((t) => { begin(t); setProblem(""); }, fail);
  // A link from Md2Magic to a file of the repository.
  useEffect(() => {
    if (!wanted) return;
    void ask(wanted).then((text) => {
      if (text === md) return setOpened(wanted, text);
      const mine = md !== opened()?.base && !EXAMPLES.some((e) => e.md === md);
      if (mine && !window.confirm(`Open ${wanted} in the place of what is here now? Ctrl Z brings it back.`)) return;
      begin(text);
      setOpened(wanted, text);
    }, fail);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [saving, setSaving] = useState(false);
  /** All images, to be saved beside the text. */
  const makeAll = async () => {
    const files: { name: string; data: Blob }[] = [];
    await run(async (now) => {
      for (const { sheet, size } of shotsOf(now.doc)) {
        const { blob, kind: got } = await fileOf(now, sheet, size, { kind, scale, md });
        files.push({ name: nameFor(now.doc, sheet, size, got), data: blob });
      }
    });
    return files;
  };
  const pdf = size && doc.sheets.length > 1 ? (settings.sizes.find((s) => s.swipe) ?? (size.long ? undefined : size)) : undefined;
  const inspector = <Inspector md={md} ready={ready} sheet={sheet} top={top} onTop={takeTop} onChange={put} onText={(n) => toLine(n)} onSlides={() => { setOther(active); showShelf("slides"); setOther(active); }} onPicture={(now, take) => setAsks({ now, take })} />;
  const sizeMenu = (
    <Menu className="w-80 max-w-[92vw]" button={<Button variant="outline" size="sm" className="shrink-0" title="Choose where you will post it"><Images /> <span className="max-sm:sr-only">Sizes</span> <ChevronDown /></Button>}>
      <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">Where will you post it? Choose as many as you like.</p>
      {[...SIZES, ...settings.sizes.filter((s) => !SIZES.includes(s))].map((s) => (
        <DropdownMenu.CheckboxItem key={s.id} checked={settings.sizes.some((x) => x.id === s.id)} onSelect={(e) => e.preventDefault()} onCheckedChange={(on) => { toggle(s.id); if (on) setAsked(s.id); }} className={ENTRY}>
          <span aria-hidden className="grid size-8 shrink-0 place-items-center"><i className={`block rounded-[3px] border-2 ${settings.sizes.some((x) => x.id === s.id) ? "border-brand bg-brand" : "border-muted-foreground"}`} style={{ width: `${(s.w / Math.max(s.w, s.h)) * 28}px`, height: `${(s.h / Math.max(s.w, s.h)) * 28}px` }} /></span>
          <span className="min-w-0 flex-1"><span className="block font-medium">{s.name}</span><span className="block text-xs text-muted-foreground tabular-nums">{pixels(s)}</span></span>
        </DropdownMenu.CheckboxItem>
      ))}
    </Menu>
  );
  return (
    <div
      className="flex min-h-dvh flex-col lg:h-dvh" style={{ "--side": `${side}px` } as React.CSSProperties}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }} onDrop={(e) => { const f = e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); if (/^image\//.test(f.type)) drop(f); else openFile(f); }}
    >
      <header className="flex items-center gap-1 border-b px-3 py-2 sm:px-4">
        {!local && <AppSwitcher here="md2image" />}
        <h1 className="mr-auto ml-2 font-display text-lg font-extrabold tracking-tight"><a href={local ? "https://md2image.cybertechmind.com" : "/"} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src="/logo.svg" alt="" className="size-7" /> <span className="max-sm:sr-only">md2image</span></a></h1>
        {local && <span className="truncate px-2 text-xs text-muted-foreground" title="What you change is written into this file">{local.file}</span>}
        <Button variant="ghost" size="icon" disabled={!undo} onClick={() => { setTop(null); undo?.(); }} aria-label="Undo" title="Undo (Ctrl Z)"><Undo2 /></Button>
        <Button variant="ghost" size="icon" disabled={!redo} onClick={() => { setTop(null); redo?.(); }} aria-label="Redo" title="Redo (Ctrl Y)"><Redo2 /></Button>
        {!local && <Button asChild variant="ghost" size="icon" title="Open a Markdown file, or a PNG from md2image"><label className="cursor-pointer focus-within:ring-2 focus-within:ring-ring"><FolderOpen /><input type="file" accept=".md,.markdown,.txt,.png" aria-label="Open a Markdown file, or a PNG from md2image" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) openFile(f); e.target.value = ""; }} /></label></Button>}
        <ThemeToggle />
        <span className="w-1.5" />
        {size && <Export count={count} size={size} kind={kind} onKind={setKind} scale={scale} onScale={setScale} work={work} caption={doc.caption} onOne={() => does.save(sheet, size)} onAll={saveAll} onCopy={() => does.copy(sheet, size)} onPdf={pdf && (() => does.pdf(pdf))} onGitHub={HUB ? () => setSaving(true) : undefined} onVideo={() => openFilm(toFilm(md))} onText={() => download(new Blob([md], { type: "text/markdown" }), `${slug(doc.title)}.md`)} />}
      </header>
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Tools" className="order-2 flex shrink-0 overflow-x-auto border-t bg-muted/30 p-1 [scrollbar-width:none] lg:order-none lg:w-[4.75rem] lg:flex-col lg:gap-1 lg:border-t-0 lg:border-r">
          {TOOLS.filter(([id]) => !local || id !== "repo").map(([id, name, Icon]) => (
            <button key={id} type="button" aria-pressed={open && tool === id} onClick={() => (open && tool === id ? setOpen(false) : show(id))} className={`grid min-w-[3.2rem] flex-1 place-items-center gap-1 rounded-lg py-2 text-[10px] font-medium lg:flex-none lg:text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-w-0 ${id === "edit" ? "xl:hidden" : ""} ${id === "markdown" ? "lg:mt-auto" : ""} ${open && tool === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}><Icon className={`size-5 ${open && tool === id ? "text-brand" : ""}`} />{id === "repo" ? <span className="max-w-full truncate px-1">{repo.split("/")[1] || name}</span> : name}</button>
          ))}
        </nav>
        <section aria-label={TOOLS.find(([id]) => id === tool)![1]} className={`relative order-3 min-h-0 min-w-0 flex-col border-t lg:order-none lg:w-[min(var(--side),45vw)] lg:shrink-0 lg:border-t-0 lg:border-r ${open ? "flex" : "hidden"} ${tool === "edit" ? "xl:hidden" : ""}`}>
          <Resizer label="Width of this panel" across value={side} onChange={setSide} />
          {tool === "design" && <div className="shrink-0 border-b p-2"><Few label="Designs" value={shelf} of={[["ready", "Ready designs"], ["layouts", "Layouts"], ["slides", "Slides"]]} onPick={showShelf} /></div>}
          {tool === "design" && shelf === "ready" && <Designs examples={EXAMPLES} onPick={begin} onCreate={() => setAi(true)} />}
          {tool === "design" && shelf === "layouts" && <Gallery settings={sheet ? lookOf(doc, sheet) : settings} onPick={(example) => addSheets([example])} />}
          {slidesOnce && <div className={tool === "design" && shelf === "slides" ? "contents" : "hidden"}><Shelf settings={settings} replaces={other === null || !doc.sheets[other] ? undefined : nameOf(doc.sheets[other])} onKeep={() => setOther(null)} onPick={(slides) => {
            if (other === null) return addSheets(slides.map(slideSheet));
            put(setSlide(md, other, slides[0] ?? ""));
            setOther(null);
          }} /></div>}
          {tool === "repo" && <Repository md={md} settings={settings} onOpen={(text, path) => { begin(text); setOpened(path, text); }} onSave={() => setSaving(true)} onPick={addSheets} />}
          {tool === "text" && <Texts onAdd={addTop} />}
          {tool === "elements" && <Elements onAdd={addTop} />}
          {tool === "pictures" && <Pictures where={where} onWhere={setWhere} onPick={(id) => (where === "top" ? addTop(newExtra("picture", id)) : where === "page" ? addSheets([mediaSheet(id)]) : put(setWord(md, active, "background", id)))} />}
          {tool === "style" && sheet && <Style settings={only ? lookOf(doc, sheet) : settings} own={sheet.own} only={only} onOnly={setOnly} onSet={setStyle} onOwnPicture={(name, now) => setAsks({ now, take: (id) => setStyle(name, id) })} />}
          {tool === "edit" && <div className="h-[60dvh] overflow-y-auto lg:h-auto lg:min-h-0 lg:flex-1">{inspector}</div>}
          {tool === "markdown" && (
            <>
              <Editor handle={editor} md={md} doc={doc} names={kinds} active={active} settings={settings} onChange={(v, typing) => { setMd(v, typing); if (!typing) setCalm(v); }} onSheet={go} onOwn={(menu) => setAsks({ now: menu.value, take: (id) => put(menu.pick(id)) })} onSlides={(s) => { showShelf("slides"); setOther(s); }} onMore={(s) => { go(Math.max(0, s)); showShelf("slides"); setOther(null); }} onAdded={go} onAsking={setAsking} />
              {!!notes.length && (
                <div className="max-h-44 overflow-y-auto border-t p-2 text-sm">
                  <p className="px-2 pb-1 text-xs text-muted-foreground">{errors ? `${errors} to put right` : "Hints"}</p>
                  <ul>{notes.map((n, i) => (
                    <li key={i}><button type="button" onClick={() => toLine(n.line, true)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                      {n.level === "error" ? <CircleAlert aria-label="Mistake" className="mt-0.5 size-4 shrink-0 text-destructive" /> : <Info aria-label="Hint" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                      <span className="min-w-0 flex-1">{n.text}</span><span className="shrink-0 text-xs text-muted-foreground tabular-nums">line {n.line}</span>
                    </button></li>
                  ))}</ul>
                </div>
              )}
            </>
          )}
        </section>
        <section aria-label="The image" className="order-1 flex min-h-0 min-w-0 flex-1 flex-col max-lg:flex-none lg:order-none">
          {size && <Canvas
            ready={ready} problems={problems} sheet={sheet} size={size} sizes={sizeMenu} all={all} onAll={setAll} onSize={setAsked} zoom={zoom} onZoom={setZoom} does={does}
            top={top} field={field} onTop={takeTop} onField={(f) => { if (f) go(f.sheet); setField(f); }} onExtra={(n, e, typing) => put(setExtra(md, active, n, e), typing)}
            words={(f) => { const s = readDoc(md).sheets[f.sheet]; return s ? wordsOf(md, linesOf(s, f)) : ""; }} onWords={(f, text) => { const s = readDoc(md).sheets[f.sheet]; if (s) put(setWords(md, linesOf(s, f), text), true); }}
            onDropped={dropped} onFile={(f, at) => void addPicture(f).then((id) => addTop(place(newExtra("picture", id), at)), fail)} onAdd={() => addSheets(["## Your heading\n\nSay it in one sentence"])}
            foot={problem ? <p role="alert" className="flex min-w-0 flex-1 items-center gap-2 text-sm text-destructive"><span className="min-w-0 py-1.5">{problem}</span><Button variant="ghost" size="icon-sm" onClick={() => setProblem("")} aria-label="Close this message"><X /></Button></p> : busy ? <Busy /> : errors && tool !== "markdown" ? <button type="button" onClick={() => toLine(notes.find((n) => n.level === "error")!.line, true)} className="flex items-center gap-1.5 rounded text-destructive outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"><CircleAlert className="size-4" /> {errors} to put right in the Markdown</button> : <p className="min-w-0 truncate">Drawn in your browser. Your text is not saved on a server.</p>}
          />}
        </section>
        <aside aria-label="Edit" className="hidden w-76 shrink-0 overflow-y-auto border-l xl:block">{inspector}</aside>
      </main>
      {asks && <Window title="A picture of your own" onClose={() => setAsks(null)}><OwnFiles now={asks.now} onPick={(id) => { asks.take(id); setAsks(null); }} /></Window>}
      {saving && <SaveTo name={`images/${slug(doc.title)}.md`} text={md} extras={count ? (count === 1 ? "Save the image, too" : `Save the ${count} images, too`) : undefined} make={makeAll} onClose={() => setSaving(false)} />}
      {ai && <AskAi onDoc={(m, note = "") => { begin(m); setProblem(note); setAi(false); }} onClose={() => setAi(false)} />}
    </div>
  );
}
