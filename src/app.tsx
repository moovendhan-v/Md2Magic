import { ChevronDown, CircleAlert, Clapperboard, Download, FileArchive, FileDown, FolderOpen, ImagePlus, Images, Info, Loader2, Minus, Plus, Presentation, Redo2, Shapes, Sparkles, Type, Undo2, X } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppSwitcher } from "@/components/apps";
import { AskAi } from "@/components/ask-ai";
import { Board, Busy, type Does } from "@/components/board";
import { Editor, type EditorHandle } from "@/components/editor";
import { Gallery } from "@/components/gallery";
import { addPicture, OwnFiles } from "@/components/own-files";
import { Resizer, useSize } from "@/components/resizer";
import { Shelf } from "@/components/shelf";
import { useReady } from "@/components/still";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { LAYOUTS, layoutFor } from "@/layouts";
import { readyOf } from "@/lib/ask";
import { check } from "@/lib/check";
import { lookOf, nameOf, readDoc, shotsOf } from "@/lib/doc";
import { addSheet, copySheet, mediaSheet, moveSheet, removeSheet, setSlide, slideSheet } from "@/lib/edit";
import { useHistory } from "@/lib/history";
import { iconTest } from "@/lib/icons";
import { local } from "@/lib/local";
import { OWN, SETTINGS } from "@/lib/options";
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

/** A setting of all images. */
function Choice({ name, value, onPick }: { name: string; value: string; onPick: (v: string) => void }) {
  const { title, options } = SETTINGS[name];
  const known = options.some((o) => o.value === value);
  return (
    <select aria-label={title} title={title} value={value} onChange={(e) => onPick(e.target.value)} className="h-8 max-w-36 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {!known && <option value={value}>{value.split("/").pop()!.slice(0, 24)}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.value === OWN ? "Your own picture…" : o.name}</option>)}
    </select>
  );
}

export function App() {
  const { md, change: setMd, undo, redo } = useHistory(kept);
  /** A moment after the last letter, so that not every letter draws everything. */
  const [calm, setCalm] = useState(md);
  const put = (text: string) => { setMd(text); setCalm(text); };
  useEffect(() => {
    const timer = setTimeout(() => {
      setCalm(md);
      if (!local) try { localStorage.setItem(KEY, md); } catch { /* It is only not kept. */ }
    }, 200);
    return () => clearTimeout(timer);
  }, [md]);
  const [asking, setAsking] = useState<string>();
  const doc = useMemo(() => readDoc(asking ?? calm), [asking, calm]);
  const { ready, problems, busy } = useReady(doc);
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
  const [tab, setTab] = useState<"text" | "add">("text");
  const [shelf, setShelf] = useState<"layouts" | "slides" | "files">("layouts");
  /** Once the slides were there, they stay. */
  const [slidesOnce, setSlidesOnce] = useState(false);
  /** The image whose slide is to be another one. */
  const [other, setOther] = useState<number | null>(null);
  const [picked, setPicked] = useState(0);
  const active = Math.max(0, Math.min(picked, doc.sheets.length - 1));
  const [zoom, setZoom] = useSize("zoom", 100);
  const [side, setSide] = useSize("side", 480);
  // Ctrl Z also takes back what was done with the mouse, wherever the hand is.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("dialog") || (/^(INPUT|TEXTAREA)$/.test(el.tagName) && el.getAttribute("aria-label") !== "Markdown")) return;
      const key = e.key.toLowerCase();
      const go = key === "z" ? (e.shiftKey ? redo : undo) : key === "y" ? redo : null;
      if (go === null) return;
      e.preventDefault();
      const at = go?.();
      if (at !== undefined && el.tagName === "TEXTAREA") requestAnimationFrame(() => editor.current?.put(at));
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [undo, redo]);

  const pick = (name: string) => (value: string) => (value === OWN ? setAsks({ now: doc.settings.background, take: (id) => put(setSetting(md, name, id)) }) : put(setSetting(md, name, quoted(value))));
  const toggle = (id: string) => {
    const now = doc.settings.sizes.map((s) => s.id);
    const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
    if (next.length) put(setSetting(md, "sizes", next.join(", ")));
  };
  /** New images behind the chosen one. */
  const addSheets = (texts: string[]) => {
    const at = doc.sheets.length ? active + 1 : 0;
    put(texts.reduce((text, t, i) => addSheet(text, Math.min(at + i, readDoc(text).sheets.length), t), md));
    setPicked(at);
  };
  const showShelf = (which: typeof shelf) => {
    setTab("add");
    setShelf(which);
    if (which === "slides") setSlidesOnce(true); else setOther(null);
  };
  const toLine = (n: number, mark?: boolean) => {
    setTab("text");
    requestAnimationFrame(() => editor.current?.goTo(n, mark));
  };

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
    pick: (sheet, line) => { setPicked(sheet); toLine(line); },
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
    move: (from, to) => { put(moveSheet(md, from, to)); setPicked(to); },
    twice: (at) => { put(copySheet(md, at)); setPicked(at + 1); },
    remove: (at) => { put(removeSheet(md, at)); setPicked(Math.max(0, at - 1)); },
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
    if (!local?.makes || began.current || !doc.sheets.length) return;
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
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps

  const { settings } = doc;
  const kinds = useMemo(() => doc.sheets.map((s) => layoutFor(s, settings.version).id), [doc, settings.version]);
  const drop = (f: File) => void addPicture(f).then((id) => addSheets([mediaSheet(id)]), fail);
  const openFile = (f: File) => void textOf(f).then((t) => { put(t); setPicked(0); setProblem(""); }, fail);
  return (
    <div
      className="flex min-h-dvh flex-col lg:h-dvh" style={{ "--side": `${side}px` } as React.CSSProperties}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }} onDrop={(e) => { const f = e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); if (/^image\//.test(f.type)) drop(f); else openFile(f); }}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2">
        {!local && <AppSwitcher here="md2image" />}
        <h1 className="mr-auto font-display text-lg font-extrabold tracking-tight"><a href={local ? "https://md2image.cybertechmind.com" : "/"} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src="/logo.svg" alt="" className="size-7" /> md2image</a></h1>
        <div className="flex flex-wrap items-center gap-2">
          <Menu className="w-80 max-w-[92vw]" button={<Button variant="outline"><Images /> {settings.sizes.length === 1 ? settings.sizes[0].name : `${settings.sizes.length} sizes`} <ChevronDown /></Button>}>
            <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">Where will you post it? Choose as many as you like.</p>
            {[...SIZES, ...settings.sizes.filter((s) => !SIZES.includes(s))].map((s) => (
              <DropdownMenu.CheckboxItem key={s.id} checked={settings.sizes.some((x) => x.id === s.id)} onSelect={(e) => e.preventDefault()} onCheckedChange={() => toggle(s.id)} className={ENTRY}>
                <span aria-hidden className="grid size-8 shrink-0 place-items-center"><i className={`block rounded-[3px] border-2 ${settings.sizes.some((x) => x.id === s.id) ? "border-brand bg-brand" : "border-muted-foreground"}`} style={{ width: `${(s.w / Math.max(s.w, s.h)) * 28}px`, height: `${(s.h / Math.max(s.w, s.h)) * 28}px` }} /></span>
                <span className="min-w-0 flex-1"><span className="block font-medium">{s.name}</span><span className="block text-xs text-muted-foreground tabular-nums">{pixels(s)}</span></span>
              </DropdownMenu.CheckboxItem>
            ))}
          </Menu>
          <Choice name="theme" value={settings.theme} onPick={pick("theme")} />
          <label title="Your colour" className="grid size-8 cursor-pointer place-items-center rounded-lg border focus-within:ring-2 focus-within:ring-ring"><i className="size-4 rounded-full" style={{ background: settings.accent }} /><input type="color" aria-label="Your colour" value={settings.accent} onChange={(e) => pick("accent")(e.target.value)} className="sr-only" /></label>
          <Choice name="background" value={settings.background} onPick={pick("background")} />
          <Choice name="font" value={settings.font} onPick={pick("font")} />
          <Choice name="align" value={settings.align} onPick={pick("align")} />
          <ThemeToggle />
          <Button variant="outline" disabled={!count} onClick={() => openFilm(toFilm(md))} title="Opens the same text in md2video, with a voice and movement"><Clapperboard /> Video</Button>
          <span className="flex">
            <Button onClick={saveAll} disabled={work !== null || !count} className="rounded-r-none bg-field text-white hover:bg-field/85">{work !== null ? <Loader2 className="animate-spin" /> : count > 1 ? <FileArchive /> : <Download />} {work ? `${Math.round(work * 100)}%` : count > 1 ? `Download all ${count}` : "Download"}</Button>
            <Menu align="end" className="w-60" button={<Button size="icon" aria-label="How to save" title="How to save" className="rounded-l-none border-l border-l-white/25 bg-field text-white hover:bg-field/85"><ChevronDown /></Button>}>
              <DropdownMenu.RadioGroup value={kind} onValueChange={(v) => setKind(v as Kind)}>
                <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">Kind of file</p>
                {([["png", "PNG", "The sharpest"], ["jpg", "JPG", "Small, for photos"], ["webp", "WebP", "The smallest, for websites"]] as const).map(([id, name, about]) => <DropdownMenu.RadioItem key={id} value={id} onSelect={(e) => e.preventDefault()} className={`${ENTRY} ${kind === id ? "font-semibold" : ""}`}><i className={`size-2 rounded-full ${kind === id ? "bg-brand" : "bg-border"}`} />{name}<span className="ml-auto text-xs font-normal text-muted-foreground">{about}</span></DropdownMenu.RadioItem>)}
              </DropdownMenu.RadioGroup>
              <DropdownMenu.RadioGroup value={String(scale)} onValueChange={(v) => setScale(Number(v))} className="mt-1 border-t pt-1">
                <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">How many pixels</p>
                {([[1, "As the website asks"], [2, "Twice as many"]] as const).map(([n, name]) => <DropdownMenu.RadioItem key={n} value={String(n)} onSelect={(e) => e.preventDefault()} className={`${ENTRY} ${scale === n ? "font-semibold" : ""}`}><i className={`size-2 rounded-full ${scale === n ? "bg-brand" : "bg-border"}`} />{name}</DropdownMenu.RadioItem>)}
              </DropdownMenu.RadioGroup>
            </Menu>
          </span>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(18rem,min(var(--side),60vw))_minmax(0,1fr)]">
        <section aria-label="The file" className="relative order-2 flex min-h-0 min-w-0 flex-col border-t lg:order-none lg:border-t-0 lg:border-r">
          <Resizer label="Width of the text" across value={side} onChange={setSide} />
          <div className="flex flex-wrap items-center border-b px-2 py-1.5 [&_[data-size=sm]]:px-1.5">
            <span className="mr-1 flex rounded-lg bg-muted p-0.5">
              {([["text", "Text", Type], ["add", "Add", Plus]] as const).map(([id, label, Icon]) => (
                <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex h-6.5 items-center gap-1.5 rounded-md px-2.5 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-3.5" /> {label}</button>
              ))}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setAi(true)} title="From a blog post, or from an idea with your AI"><Sparkles /> Create</Button>
            <Menu button={<Button variant="ghost" size="sm"><Images /> Examples</Button>}>{EXAMPLES.map((e) => <DropdownMenu.Item key={e.title} onSelect={() => { put(e.md); setPicked(0); }} className={ENTRY}>{e.title}</DropdownMenu.Item>)}</Menu>
            <span className="ml-auto flex">
              <Button variant="ghost" size="icon-sm" disabled={!undo} onClick={() => undo?.()} aria-label="Undo" title="Undo"><Undo2 /></Button>
              <Button variant="ghost" size="icon-sm" disabled={!redo} onClick={() => redo?.()} aria-label="Redo" title="Redo"><Redo2 /></Button>
              {local ? <span className="self-center px-2 text-xs text-muted-foreground" title="What you type is written into this file">{local.file}</span> : (
                <>
                  <Button asChild variant="ghost" size="icon-sm" title="Open a Markdown file, or a PNG from md2image"><label className="cursor-pointer focus-within:ring-2 focus-within:ring-ring"><FolderOpen /><input type="file" accept=".md,.markdown,.txt,.png" aria-label="Open a Markdown file, or a PNG from md2image" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) openFile(f); e.target.value = ""; }} /></label></Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => download(new Blob([md], { type: "text/markdown" }), `${slug(doc.title)}.md`)} aria-label="Save the text as a file" title="Save the text as a file"><FileDown /></Button>
                </>
              )}
            </span>
          </div>
          {tab === "text" ? <Editor handle={editor} md={md} doc={doc} names={kinds} active={active} settings={settings} onChange={(v, typing) => { setMd(v, typing); if (!typing) setCalm(v); }} onSheet={setPicked} onOwn={(menu) => setAsks({ now: menu.value, take: (id) => put(menu.pick(id)) })} onSlides={(s) => { showShelf("slides"); setOther(s); }} onMore={(s) => { setPicked(Math.max(0, s)); setOther(null); showShelf("slides"); }} onAdded={setPicked} onAsking={setAsking} />
            : (
              <div role="tablist" aria-label="What to add" className="flex shrink-0 gap-1 border-b px-3 py-1.5">
                {([["layouts", "Layouts", Shapes], ["slides", "Slides", Presentation], ["files", "Your pictures", ImagePlus]] as const).map(([id, label, Icon]) => <button key={id} type="button" role="tab" aria-selected={shelf === id} onClick={() => showShelf(id)} className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[0.8rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${shelf === id ? "bg-muted" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-3.5" /> {label}</button>)}
              </div>
            )}
          {tab === "add" && shelf === "layouts" && <Gallery settings={doc.sheets[active] ? lookOf(doc, doc.sheets[active]) : settings} onPick={(example) => addSheets([example])} />}
          {tab === "add" && shelf === "files" && <div className="h-[60dvh] overflow-y-auto p-3 lg:h-auto lg:min-h-0 lg:flex-1"><OwnFiles onPick={(id) => addSheets([mediaSheet(id)])} /></div>}
          {slidesOnce && <div className={tab === "add" && shelf === "slides" ? "contents" : "hidden"}><Shelf settings={settings} replaces={other === null || !doc.sheets[other] ? undefined : nameOf(doc.sheets[other])} onKeep={() => { setOther(null); setTab("text"); }} onPick={(slides) => {
            if (other === null) return addSheets(slides.map(slideSheet));
            put(setSlide(md, other, slides[0] ?? ""));
            setOther(null);
          }} /></div>}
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
        </section>
        <section aria-label="The images" className="order-1 flex min-h-0 min-w-0 flex-col max-lg:max-h-[62dvh] lg:order-none">
          <Board ready={ready} problems={problems} picked={active} zoom={zoom / 100} does={does} />
          <div aria-live="polite" className="flex min-h-11 shrink-0 items-center gap-3 border-t px-4 text-sm lg:px-6">
            {problem ? <p role="alert" className="flex min-w-0 flex-1 items-center gap-2 text-destructive"><span className="min-w-0 py-1.5">{problem}</span><Button variant="ghost" size="icon-sm" onClick={() => setProblem("")} aria-label="Close this message"><X /></Button></p> : busy ? <Busy /> : <p className="min-w-0 truncate text-muted-foreground">Drawn in your browser. Your text is not saved on a server.</p>}
            <span className="ml-auto flex shrink-0 items-center gap-1 max-sm:hidden">
              <Button variant="ghost" size="icon-sm" disabled={zoom <= 60} onClick={() => setZoom(zoom - 20)} aria-label="Smaller" title="Smaller"><Minus /></Button>
              <span className="w-11 text-center text-muted-foreground tabular-nums">{zoom}%</span>
              <Button variant="ghost" size="icon-sm" disabled={zoom >= 240} onClick={() => setZoom(zoom + 20)} aria-label="Larger" title="Larger"><Plus /></Button>
            </span>
          </div>
        </section>
      </main>
      {asks && <Window title="A picture of your own" onClose={() => setAsks(null)}><OwnFiles now={asks.now} onPick={(id) => { asks.take(id); setAsks(null); }} /></Window>}
      {ai && <AskAi onDoc={(m, note = "") => { put(m); setProblem(note); setPicked(0); setAi(false); }} onClose={() => setAi(false)} />}
    </div>
  );
}
