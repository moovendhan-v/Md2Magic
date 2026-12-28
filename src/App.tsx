//@ts-nocheck
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useDocStore } from "@/store/useDocStore";
import { useLibrary } from "@/store/useLibrary";
import { useViewStyles } from "@/store/viewStyles";
import { useFileTemplate } from "@/store/fileSettings";
import { addPicture, isPicture, usePictures } from "@/store/usePictures";
import { parseMarkdown } from "@/lib/parser";
import { blocksToHtml } from "@/lib/renderHtml";
import { buildDocxBlob, buildHtmlBlob, downloadBlob, waitForPreview } from "@/lib/exportActions";
import { SNIPPETS } from "@/lib/snippets";
import { headingPages } from "@/lib/paginate";
import { getVsCodeApi } from "@/lib/vscode";
import { readFileLink, readNewLink } from "@/lib/fileLink";
import { findProblems } from "@/lib/checks";
import { useGitStore, setOnShow } from "@/store/useGitStore";
import { combineMarkdown, byPath } from "@/lib/combine";
import { readShareToken } from "@/lib/share";
import { frontMatterEnd } from "@/lib/frontMatter";
import { cn } from "@/lib/utils";

import { AppSwitcher } from "@/components/AppSwitcher";
import { OpenContext } from "@/components/Opener";
import Home, { Logo, useNarrow } from "@/components/Home";
import Finder from "@/components/Finder";
import PagedPreview from "@/components/PagedPreview";
import PdfDialog from "@/components/PdfDialog";
import ExportCheck from "@/components/ExportCheck";
import ExportMenu from "@/components/ExportMenu";
import TemplatesDialog from "@/components/TemplatesDialog";
import DesignPanel from "@/components/DesignPanel";
import { GitHubCrumb, CommitButton, GitHubStatusBar, GitHubDialogs, SavedNote } from "@/components/GitHubSync";
import Loading from "@/components/Loading";
import LandingPage from "@/components/LandingPage";
import { handOver, takeOver } from "@/lib/handover";
import MarkdownEditor from "@/components/MarkdownEditor";
import InsertMenu from "@/components/InsertMenu";
import SaveErrorBar from "@/components/SaveErrorBar";
import ShareDialog from "@/components/ShareDialog";
import SharedView from "@/components/SharedView";
import { ArrowLeft, Bold, Code, FileUp, Italic, Link2, Palette, Redo2, Share2, Undo2 } from "lucide-react";

/* The app lives at /app; /dashboard is its old address and still works. Without more the
   address is the home page, ?doc=… is one document, and ?templates the templates. */
const isAppPath = () => /^\/(app|dashboard)\/?$/.test(window.location.pathname);
const DOC_FILE = /\.(md|markdown|txt)$/i;
const WORD_FILE = /\.(docx|dotx)$/i;
const FROM_GITHUB = "github"; // ?doc=github: the repository file that was open

/* A "#share=…" link opens the read-only viewer instead of the editor. */
export default function App({ embedded = "" }) {
  const [shareToken, setShareToken] = useState(() => (embedded ? "" : readShareToken(window.location.hash)));
  useEffect(() => {
    if (embedded) return;
    window.md2docsStarted?.(); // see app/layout.tsx
    const onHash = () => setShareToken(readShareToken(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [embedded]);
    if (shareToken) return <SharedView token={shareToken} />;
  return embedded ? <Editor embedded={embedded} /> : <Website />;
}

/* The website: home, templates, the editor and the way between them. */
function Website() {
  const [view, setView] = useState(() => (isAppPath() ? "opening" : "landing")); // landing | opening | documents | templates | editor
  const [finding, setFinding] = useState(false);
  const session = useLibrary((s) => s.session);
  const openId = useLibrary((s) => s.open);
  const setDark = useDocStore((s) => s.setDark);

  // the colours of the last visit, or else of the system
  useEffect(() => {
    const kept = localStorage.getItem("md2docs_theme");
    setDark(kept ? kept === "dark" : Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches));
  }, [setDark]);

  const goTo = useCallback((search, replace = false) => {
    const url = new URL(window.location.href);
    url.pathname = "/app";
    url.hash = "";
    for (const p of ["doc", "templates"]) url.searchParams.delete(p);
    if (search.doc) url.searchParams.set("doc", search.doc);
    if (search.templates) url.searchParams.set("templates", "");
    if (url.href !== window.location.href) window.history[replace ? "replaceState" : "pushState"](null, "", url);
  }, []);

  /* Shows what the address asks for. */
  const started = useRef(null);
  const follow = useCallback(async () => {
    if (!isAppPath()) { await useLibrary.getState().leave(); return setView("landing"); }
    const query = new URLSearchParams(window.location.search);
    const doc = query.get("doc");
    const link = readFileLink(window.location.search) || readNewLink(window.location.search);
    const library = useLibrary.getState();
    if (!started.current) {
      const git = useGitStore.getState().init(Boolean(link) || doc === FROM_GITHUB);
      started.current = Promise.all([library.load(), git]);
      if (link || doc === FROM_GITHUB) await started.current;
      else if (doc) await library.load();
      if (link) goTo(useLibrary.getState().open ? { doc: FROM_GITHUB } : {}, true);
    } else if (doc === FROM_GITHUB && !library.open.startsWith("git:")) {
      const last = lastFile.current;
      if (last) await library.openFile(last.repo, last.path);
    }
    const local = doc && doc !== FROM_GITHUB;
    if (local && useLibrary.getState().open !== doc && !(await library.openDoc(doc))) goTo({}, true);
    if ((doc || link) && useLibrary.getState().open) return setView("editor");
    if (doc) goTo({}, true);
    const given = takeOver(); // from the front page
    if (given) { await library.load(); return open.text(given); }
    await useLibrary.getState().leave();
    setView(query.has("templates") ? "templates" : "documents");
  }, [goTo]);
  const lastFile = useRef(null);
  useEffect(() => {
    follow();
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [follow]);

  // the address keeps up when the open document gets another place
  useEffect(() => {
    if (view !== "editor" || !openId) return;
    if (openId.startsWith("git:")) {
      const [repo, ...path] = openId.slice(4).split("::");
      lastFile.current = { repo, path: path.join("::") };
    }
    goTo({ doc: openId.startsWith("git:") ? FROM_GITHUB : openId }, true);
  }, [openId, view]);

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k" || !isAppPath()) return;
      e.preventDefault();
      setFinding((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = useMemo(() => {
    const library = useLibrary.getState();
    const edit = async (opening) => {
      if ((await opening) === false) return setView((v) => (v === "editor" && !useLibrary.getState().open ? "documents" : v));
      const id = useLibrary.getState().open;
      goTo({ doc: id.startsWith("git:") ? FROM_GITHUB : id });
      setView("editor");
    };
    return {
      blank: () => edit(library.start()),
      text: (text, name = "", template) => edit(library.start({ text, name, template })),
      doc: (id) => edit(library.openDoc(id)),
      file: (repo, path) => edit(library.openFile(repo, path)),
      folder: (repo, folder) => edit(library.openFolder(repo, folder)),
      files: async (files) => {
        const word = files.find((f) => WORD_FILE.test(f.name));
        const texts = files.filter((f) => DOC_FILE.test(f.name));
        if (word) return designFromWord(word);
        if (!texts.length) return alert("Choose a Markdown file (.md), or a Word file (.docx) to take over its design.");
        if (texts.length === 1) return edit(library.start({ text: await texts[0].text(), name: texts[0].name.replace(DOC_FILE, "") }));
        const sources = await Promise.all(texts.map(async (f) => ({ path: f.name, text: await f.text() })));
        return edit(library.start({ text: combineMarkdown(sources.sort(byPath)), name: "combined" }));
      },
      home: async (place = "documents") => {
        await useLibrary.getState().leave();
        if (place === "landing") { window.history.pushState(null, "", "/"); return setView("landing"); }
        goTo({ templates: place === "templates" });
        setView(place);
      },
    };
    async function designFromWord(file) {
      try {
        const { templateFromDocx } = await import("@/lib/importDocx");
        const { FIRST_LINES } = await import("@/lib/starters");
        const template = await templateFromDocx(await file.arrayBuffer(), file.name);
        useDocStore.getState().saveCustomTemplate(template);
        await edit(library.start({ text: FIRST_LINES, template: template.id }));
      } catch (err) {
        console.error(err);
        alert("Couldn't read that Word file. Use a .docx or .dotx.");
      }
    }
  }, [goTo]);

  const drop = useDrop((files) => open.files(files));
  if (view === "landing") return <LandingPage onLaunchEditor={(text = "") => { handOver(text); window.history.pushState(null, "", "/app"); setView("opening"); follow(); }} />;
  return (
    <OpenContext.Provider value={open}>
      {view === "editor" && openId ? <Editor key={session} /> : view === "documents" || view === "templates" ? (
        <div {...drop.props} className="relative">
          <Home place={view} onSearch={() => setFinding(true)} />
          {drop.over && <DropHere>Drop a Markdown file, or a Word file for its design</DropHere>}
        </div>
      ) : <Loading />}
      <Finder open={finding} onOpenChange={setFinding} />
      {view !== "editor" && <><GitHubDialogs /><SaveErrorBar /></>}
    </OpenContext.Provider>
  );
}

/* Files dragged over an element: whether they are above it, and what to do when they land. */
function useDrop(onFiles) {
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const files = (e) => [...e.dataTransfer.types].includes("Files");
  return {
    over,
    props: {
      onDragEnter: (e) => { if (!files(e)) return; e.preventDefault(); depth.current++; setOver(true); },
      onDragLeave: () => { if (depth.current && --depth.current <= 0) setOver(false); },
      onDragOver: (e) => files(e) && e.preventDefault(),
      onDrop: (e) => {
        if (!files(e)) return;
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files || []));
      },
    },
  };
}
const DropHere = ({ children }) => (
  <div className="pointer-events-none absolute inset-0 z-[60] flex items-center justify-center bg-background/70 backdrop-blur-[2px]">
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary bg-background px-10 py-8 shadow-2xl">
      <FileUp className="h-8 w-8 text-primary" />
      <div className="text-sm font-medium">{children}</div>
    </div>
  </div>
);

const TOOL = "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35";
const HEAD = "flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-muted";

function Editor({ embedded = "" }) {
  const markdown = useDocStore((s) => s.markdown);
  const setMarkdown = useDocStore((s) => s.setMarkdown);
  const fileName = useDocStore((s) => s.fileName);
  const styles = useViewStyles();
  useFileTemplate();
  const elementOverrides = useDocStore((s) => s.elementOverrides);
  const hrPageBreak = useDocStore((s) => s.hrPageBreak);
  const tocOptions = useDocStore((s) => s.tocOptions);
  const pages = useDocStore((s) => s.pages);
  const assetBase = useDocStore((s) => s.assetBase);
  const isVsCode = Boolean(embedded);

  const [pdfOpen, setPdfOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const open = useContext(OpenContext);
  const phone = useNarrow(768);
  const [tab, setTab] = useState(() => (markdown.trim() ? "page" : "text")); // on a phone: the text or the page
  const [textOpen, setTextOpen] = useState(!isVsCode);
  const [design, setDesign] = useState(false);
  const [width, setWidth] = useTextWidth();
  // the page needs the room while its design is chosen; the text comes back afterwards
  const textBefore = useRef(true);
  const toggleDesign = () => {
    if (isVsCode) return setDesign(!design);
    if (!design) textBefore.current = textOpen;
    if (window.innerWidth < 1700) setTextOpen(design ? textBefore.current : false);
    setDesign(!design);
  };
  const [busy, setBusy] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [shareBase, setShareBase] = useState("");

  // VS Code's "Share Link" command opens the dialog from outside.
  useEffect(() => {
    const onMessage = ({ data }) => {
      if (data?.type !== "openShare") return;
      setShareBase(data.baseUrl || "");
      setShareOpen(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  // In VS Code the extension owns the save dialog; in the browser we download.
  const [check, setCheck] = useState(null); // { format, problems }
  const checking = useRef(false);
  const runExport = async (format) => {
    if (checking.current) return;
    checking.current = true;
    // the file gets the name of the text as it is now
    if (!isVsCode) await useLibrary.getState().save().catch(() => {});
    let problems = [];
    try {
      await waitForPreview();
      const preview = document.getElementById("md2docs-measure");
      if (preview) problems = await findProblems(preview);
    } catch (err) {
      console.error(err); // a failed check must not block the export
    } finally {
      checking.current = false;
    }
    if (problems.length) setCheck({ format, problems });
    else await exportNow(format);
  };

  const exportNow = async (format) => {
    const vscode = getVsCodeApi();
    if (vscode) { vscode.postMessage({ type: "requestExport", format }); return; }
    if (format === "pdf") { setPdfOpen(true); return; }
    setBusy(format);
    try {
      const blob = await (format === "docx" ? buildDocxBlob() : buildHtmlBlob());
      downloadBlob(blob, `${useDocStore.getState().fileName || "document"}.${format}`);
    } catch (err) {
      console.error(err);
      alert(`Export failed: ${err.message}`);
    } finally {
      setBusy("");
    }
  };

  // Custom Undo/Redo state
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const historyRef = useRef([markdown]);
  const historyIndexRef = useRef(0);
  const isUndoRedoAction = useRef(false);
  const typingTimer = useRef(null);

  // a repository file starts its own undo history
  useEffect(() => {
    setOnShow((text) => {
      historyRef.current = [text];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
    });
  }, []);

  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);

  // Build heading→page map from paginated HTML (two-pass: updates after paginator runs)
  const headingPageMap = useMemo(() => headingPages(pages), [pages]);

  const pictureVersion = usePictures((s) => s.version);
  const html = useMemo(
    () => blocksToHtml(blocks, styles, { hrPageBreak, pageMap: headingPageMap, tocOptions, assetBase }, elementOverrides),
    [blocks, styles, hrPageBreak, elementOverrides, headingPageMap, tocOptions, assetBase, pictureVersion]
  );


  const words = useMemo(() => markdown.trim().split(/\s+/).filter(Boolean).length, [markdown]);

  // Push to undo/redo history
  const pushHistory = (newVal) => {
    const index = historyIndexRef.current;
    const stack = historyRef.current.slice(0, index + 1);
    if (stack[stack.length - 1] !== newVal) {
      stack.push(newVal);
      if (stack.length > 50) stack.shift();
      historyRef.current = stack;
      historyIndexRef.current = stack.length - 1;
      setCanUndo(true);
      setCanRedo(false);
    }
  };

  const handleUndo = () => {
    const idx = historyIndexRef.current;
    if (idx > 0) {
      isUndoRedoAction.current = true;
      const nextIdx = idx - 1;
      historyIndexRef.current = nextIdx;
      setMarkdown(historyRef.current[nextIdx]);
      setCanUndo(nextIdx > 0);
      setCanRedo(true);
      setTimeout(() => { document.getElementById("md-textarea")?.focus(); }, 30);
    }
  };

  const handleRedo = () => {
    const idx = historyIndexRef.current;
    const stack = historyRef.current;
    if (idx < stack.length - 1) {
      isUndoRedoAction.current = true;
      const nextIdx = idx + 1;
      historyIndexRef.current = nextIdx;
      setMarkdown(stack[nextIdx]);
      setCanUndo(true);
      setCanRedo(nextIdx < stack.length - 1);
      setTimeout(() => { document.getElementById("md-textarea")?.focus(); }, 30);
    }
  };

  const handleKeyDown = (e) => {
    const isMod = e.metaKey || e.ctrlKey;
    if (isMod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) handleRedo(); else handleUndo();
    } else if (isMod && e.key.toLowerCase() === "y") {
      e.preventDefault();
      handleRedo();
    }
  };

  useEffect(() => {
    if (isUndoRedoAction.current) { isUndoRedoAction.current = false; return; }
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => { pushHistory(markdown); }, 600);
  }, [markdown]);

  /* Lines that stand on their own, where the cursor is. Never inside the file's settings. */
  const insertBlocks = (made) => {
    const textarea = document.getElementById("md-textarea");
    if (!textarea) return;
    const { value } = textarea;
    const lines = value.split("\n");
    const settings = lines.slice(0, frontMatterEnd(lines) + 1).join("\n").length;
    const start = Math.max(settings, textarea.selectionStart);
    const end = Math.max(settings, textarea.selectionEnd);
    const before = value.slice(0, start);
    const after = value.slice(end);
    const lead = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const added = `${lead}${made.join("\n\n")}\n${after && !after.startsWith("\n") ? "\n" : ""}`;
    const text = before + added + after;
    setMarkdown(text);
    pushHistory(text);
    setTimeout(() => { textarea.focus(); textarea.setSelectionRange(start + added.length, start + added.length); }, 50);
  };

  /* Pasted or dropped pictures go where the cursor is, each on its own line. */
  const insertPictures = async (files) => {
    try {
      const made = [];
      for (const file of files) made.push(await addPicture(file));
      insertBlocks(made);
    } catch (err) {
      alert(err.message);
    }
  };

  const onPaste = (e) => {
    // copied text often carries a picture of itself; keep the text then
    if (e.clipboardData.getData("text/plain")) return;
    const files = Array.from(e.clipboardData.files).filter(isPicture);
    if (!files.length) return;
    e.preventDefault();
    insertPictures(files);
  };

  const drop = useDrop((files) => {
    const images = files.filter(isPicture);
    if (images.length) insertPictures(images);
    else if (!isVsCode) open.files(files);
  });

  const insertMarkdown = (syntax) => {
    const textarea = document.getElementById("md-textarea");
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const selected = text.substring(start, end);
    let replacement = "";
    if (syntax === "bold") replacement = `**${selected || "bold text"}**`;
    else if (syntax === "italic") replacement = `*${selected || "italic text"}*`;
    else if (syntax === "code") replacement = `\`${selected || "code"}\``;
    else if (syntax === "codeblock") replacement = `\n\`\`\`javascript\n${selected || "// code here"}\n\`\`\`\n`;
    else if (syntax === "link") replacement = `[${selected || "link text"}](https://example.com)`;
    else if (syntax === "table") replacement = `\n| Metric | Value |\n|---|---|\n| Item 1 | 100 |\n| Item 2 | 200 |\n`;
    else if (syntax === "quote") replacement = `\n> ${selected || "quote"}\n`;
    else if (syntax === "callout") replacement = `\n> [!NOTE]\n> ${selected || "Important takeaway or notice."}\n\n`;
    else if (syntax === "math") replacement = `\n$$\n${selected || "\\text{Formula} = \\frac{a}{b}"}\n$$\n\n`;
    else if (syntax === "mermaid") replacement = `\n\`\`\`mermaid\ngraph LR\n    A[Start] --> B[Process] --> C[Done]\n\`\`\`\n\n`;
    else if (syntax === "checklist") replacement = `\n- [x] ${selected || "Completed task"}\n- [ ] Pending item\n\n`;
    else if (Object.hasOwn(SNIPPETS, syntax)) replacement = SNIPPETS[syntax];
    else if (syntax === "hr") replacement = `\n---\n`;
    const newText = before + replacement + after;
    setMarkdown(newText);
    pushHistory(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 50);
  };

  // a whole document to start from; undo brings the old text back
  const openExample = async () => {
    const res = await fetch("/examples/solution-design.md").catch(() => null);
    if (!res?.ok) return;
    const text = await res.text();
    setMarkdown(text);
    pushHistory(text);
  };

  const copyRich = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([markdown], { type: "text/plain" }) })]);
      useGitStore.getState().set({ note: { text: "Copied. Paste it into Google Docs, Notion or an email." } });
    } catch {
      alert("The browser did not allow copying.");
    }
  };
  const share = () => {
    const vscode = getVsCodeApi();
    if (vscode) vscode.postMessage({ type: "requestShare" });
    else setShareOpen(true);
  };
  const signedIn = useGitStore((s) => !!s.user);
  const showText = !isVsCode && (phone ? tab === "text" : textOpen);
  const showPage = !phone || isVsCode || tab === "page";

  const panel = (
    <DesignPanel onClose={toggleDesign} onAll={() => setTemplatesOpen(true)} />
  );

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background text-foreground" {...drop.props}>
      {drop.over && <DropHere>Drop a picture, or a Markdown file to open it</DropHere>}

      <header className={cn("z-50 flex shrink-0 items-center gap-1.5 border-b px-3", isVsCode ? "h-12" : "h-14")}>
        {!isVsCode && (
          <>
            <AppSwitcher />
            <button type="button" aria-label="All documents" title="All documents" onClick={() => open.home()} className="flex h-8 shrink-0 items-center gap-2 rounded-lg pr-1.5 text-muted-foreground hover:bg-muted hover:text-foreground max-md:px-1.5">{!phone && <Logo />}<ArrowLeft className="h-[18px] w-[18px]" /></button>
            <div className="ml-1 min-w-0 flex-1">
              <GitHubCrumb>
                <input value={fileName} onChange={(e) => useLibrary.getState().nameOpen(e.target.value)} aria-label="File name" placeholder="document" spellCheck={false}
                  className="-ml-1 block w-full max-w-[420px] truncate rounded bg-transparent px-1 text-sm font-semibold leading-tight outline-none hover:bg-muted focus:bg-muted" />
                <div className="truncate text-xs leading-tight text-muted-foreground">Only in this browser</div>
              </GitHubCrumb>
            </div>
          </>
        )}
        {isVsCode && <span className="flex-1" />}
        <button type="button" aria-label="Design" aria-pressed={design} title="Design" onClick={toggleDesign} className={cn(HEAD, design && "bg-muted", phone && "px-2.5")}>
          <Palette className="h-4 w-4" />{!phone && "Design"}
        </button>
        {(!phone || isVsCode) && <button type="button" title="Md2Docs: Share Link" aria-label="Share" onClick={share} className={HEAD}><Share2 className="h-4 w-4" />{(!isVsCode || !phone) && "Share"}</button>}
        {!isVsCode && !phone && <CommitButton />}
        <ExportMenu onExport={runExport} busy={busy} web={!isVsCode} phone={phone && !isVsCode} onShare={share} onCopy={copyRich}
          onCommit={signedIn ? () => useGitStore.getState().set({ dialog: "commit" }) : null} />
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* kept while hidden, with its cursor and its place */}
        {!isVsCode && (
          <section aria-label="Text" hidden={!showText} className={cn("min-w-0 flex-col", showText ? "flex" : "hidden", phone && "w-full")} style={phone ? undefined : { width: `${width}%` }}>
            <div className="relative z-10 flex shrink-0 select-none items-center gap-0.5 px-3 py-2">
              <InsertMenu onInsert={insertMarkdown} onExample={openExample} />
              <span className="mx-1.5 h-[18px] w-px bg-border" />
              <button type="button" className={TOOL} onClick={() => insertMarkdown("bold")} title="Bold" aria-label="Bold"><Bold className="h-[15px] w-[15px]" /></button>
              <button type="button" className={TOOL} onClick={() => insertMarkdown("italic")} title="Italic" aria-label="Italic"><Italic className="h-[15px] w-[15px]" /></button>
              <button type="button" className={TOOL} onClick={() => insertMarkdown("link")} title="Link" aria-label="Link"><Link2 className="h-[15px] w-[15px]" /></button>
              <button type="button" className={TOOL} onClick={() => insertMarkdown("code")} title="Code" aria-label="Code"><Code className="h-[15px] w-[15px]" /></button>
              <span className="flex-1" />
              <button type="button" className={TOOL} onClick={handleUndo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo"><Undo2 className="h-[15px] w-[15px]" /></button>
              <button type="button" className={TOOL} onClick={handleRedo} disabled={!canRedo} title="Redo (Ctrl+Y)" aria-label="Redo"><Redo2 className="h-[15px] w-[15px]" /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <MarkdownEditor id="md-textarea" value={markdown} onChange={(e) => setMarkdown(e.target.value)} onKeyDown={handleKeyDown} onPaste={onPaste}
                placeholder={"# Title\n\nWrite here, or type / to add something."} />
            </div>
            <div className={cn("flex shrink-0 select-none gap-4 px-7 py-2.5 text-[12.5px] text-muted-foreground", phone && "pb-[72px]")}>
              <span title={`${markdown.length} characters, ${Math.max(1, Math.ceil(words / 200))} min to read`}>{words} {words === 1 ? "word" : "words"}</span>
              <SavedNote />
            </div>
          </section>
        )}
        {showText && !phone && <Divider width={width} setWidth={setWidth} />}

        {/* the hidden page still measures, so exports are right from either side */}
        <section aria-label="Pages" className={cn("min-h-0 min-w-0 flex-1", !showPage && "invisible absolute inset-0 -z-10")}>
          <PagedPreview html={html} lift={phone && !isVsCode} text={isVsCode || phone ? null : { shown: textOpen, toggle: () => setTextOpen(!textOpen) }} />
        </section>

        {design && !phone && <aside aria-label="Design" className={cn("shrink-0 border-l", isVsCode ? "w-[300px]" : "w-[336px]")}>{panel}</aside>}
      </div>
      {design && phone && <aside aria-label="Design" className="absolute inset-0 z-[55] bg-background">{panel}</aside>}

      {phone && !isVsCode && !design && (
        <div role="group" aria-label="Show" className="absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-[13px] border bg-background p-1 shadow-2xl">
          {[["text", "Text"], ["page", "Page"]].map(([id, name]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn("h-10 rounded-[9px] px-7 text-sm font-medium", tab === id ? "bg-secondary" : "text-muted-foreground")}>{name}</button>
          ))}
        </div>
      )}

      {!isVsCode && <><GitHubStatusBar /><GitHubDialogs onInsert={(line) => insertBlocks([line])} /></>}

      <SaveErrorBar />
      <ExportCheck problems={check?.problems} onClose={() => setCheck(null)} onExport={() => { setCheck(null); exportNow(check.format); }}
        onShow={() => { setTextOpen(true); setTab("text"); }} />
      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} baseUrl={shareBase} />
      <PdfDialog open={pdfOpen} onOpenChange={setPdfOpen} />
      <TemplatesDialog open={templatesOpen} onOpenChange={setTemplatesOpen} />
    </div>
  );
}

/* How much of the window the text takes, in percent. */
const START_WIDTH = 44;
function useTextWidth() {
  const [width, set] = useState(() => Number(localStorage.getItem("md2docs_text_width")) || START_WIDTH);
  return [width, (value) => {
    const next = Math.round(Math.min(70, Math.max(22, value)) * 10) / 10;
    set(next);
    try { localStorage.setItem("md2docs_text_width", String(next)); } catch { /* private mode */ }
  }];
}

function Divider({ width, setWidth }) {
  const onPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-label="Width of the text" aria-valuenow={Math.round(width)} aria-valuemin={22} aria-valuemax={70} tabIndex={0} title="Drag to resize"
      onPointerDown={onPointerDown} onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && setWidth((e.clientX / window.innerWidth) * 100)}
      onDoubleClick={() => setWidth(START_WIDTH)}
      onKeyDown={(e) => { const by = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (by) { e.preventDefault(); setWidth(width + by); } }}
      className="relative z-20 w-px shrink-0 cursor-col-resize touch-none bg-border outline-none after:absolute after:inset-y-0 after:-left-1 after:w-[9px] hover:bg-primary focus-visible:bg-primary active:bg-primary" />
  );
}
