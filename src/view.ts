import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { FuzzySuggestModal, MarkdownView, normalizePath, Notice, TextFileView, TFile, type ViewStateResult, type WorkspaceLeaf } from "obsidian";
import { isDark, type Message, PageFrame } from "./frame";
import { ARCH, DB, type Kind, SLIDES } from "./page";
import { send } from "./send";
import { isApi, lineOfPart } from "./text";

export const VIEW = "md2magic-page";
export const OURS = /^(md|arch|dbml)$/;
export const APIS = /^(ya?ml|json)$/;
/** What somebody writes is shown after this pause. */
const PAUSE = 250;
const REPO = "this/vault";

/** A file as the page that the website shows of it. Files that Obsidian can't edit have their text here too. */
export class PageView extends TextFileView {
  private frame?: PageFrame;
  private editor?: EditorView;
  private mode: "page" | "text" = "page";
  private button?: HTMLElement;
  private readonly later: { timer?: number } = {};
  /** Files that belong to this one. */
  private readonly read = new Set<string>();
  constructor(leaf: WorkspaceLeaf) { super(leaf); }

  getViewType() { return VIEW; }
  getIcon() { return "sparkles"; }
  getDisplayText() { return this.file?.basename ?? "Md2Magic"; }
  /** A note that somebody clicks on opens as a note, also where a page was. */
  canAcceptExtension(extension: string) { return (extension !== "md" && OURS.test(extension)) || APIS.test(extension); }

  async onOpen() {
    this.contentEl.addClass("md2magic-view");
    this.button = this.addAction("code", "Edit the text", () => void this.turn());
    this.register(() => window.clearTimeout(this.later.timer));
    // A note that is open beside this page is followed letter by letter, before it is saved.
    this.registerEvent(this.app.workspace.on("editor-change", (editor, info) => {
      if (info.file && info.file === this.file && this.isNote) this.follow(editor.getValue());
    }));
    this.registerEvent(this.app.vault.on("modify", (f) => { if (this.read.has(f.path)) this.frame?.tell({ type: "text" }); }));
    return super.onOpen();
  }
  async onClose() { this.empty(); return super.onClose(); }

  getState() { return { ...super.getState(), mode: this.mode }; }
  async setState(state: { mode?: unknown }, result: ViewStateResult) {
    this.mode = state.mode === "text" ? "text" : "page";
    await super.setState(state, result);
    if (this.file) this.show();
  }

  private live = "";
  private get isNote() { return this.file?.extension === "md"; }
  private get kind(): Kind | undefined {
    const extension = this.file?.extension ?? "";
    return extension === "dbml" ? "db" : OURS.test(extension) ? "magic" : isApi(this.live) ? "api" : undefined;
  }
  getViewData() { return this.editor?.state.doc.toString() ?? this.data; }
  setViewData(data: string, clear: boolean) {
    this.data = data;
    if (clear) { this.empty(); this.live = data; this.show(); return; }
    if (this.editor && this.editor.state.doc.toString() !== data) this.editor.dispatch({ changes: { from: 0, to: this.editor.state.doc.length, insert: data } });
    this.follow(data);
  }
  clear() { this.empty(); }

  private empty() {
    if (this.frame) this.removeChild(this.frame);
    this.editor?.destroy();
    this.frame = this.editor = undefined;
    this.read.clear();
    this.contentEl.empty();
  }
  private follow(text: string) {
    if (text === this.live) return;
    this.live = text;
    window.clearTimeout(this.later.timer);
    this.later.timer = window.setTimeout(() => this.frame?.tell({ type: "text", text }), PAUSE);
  }

  /** From the page to the text, or back. */
  async turn(line?: number) {
    if (!this.file) return;
    if (this.isNote) return editNote(this, this.file, line);
    this.live = this.data = this.getViewData();
    if (this.editor) await this.save();
    this.mode = this.mode === "page" ? "text" : "page";
    this.show(line);
    this.app.workspace.requestSaveLayout();
  }

  private show(line?: number) {
    const file = this.file;
    if (!file) return;
    const kind = this.kind;
    const text = !kind || this.mode === "text";
    if (text ? this.editor : this.frame) return;
    this.empty();
    this.button?.toggle(!!kind);
    this.button?.setAttribute("aria-label", text ? "Show the page" : "Edit the text");
    if (text) return this.write(line);
    const start = kind === "magic" ? { repo: REPO, file: file.path } : { program: "Obsidian", file: file.path, dark: isDark(), noSql: true };
    this.frame = this.addChild(new PageFrame(this.app, this.contentEl, kind, start, (m) => void this.hear(m)));
  }
  private write(line = 0) {
    this.editor = new EditorView({
      parent: this.contentEl,
      state: EditorState.create({
        doc: this.live,
        extensions: [
          lineNumbers(), history(), keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]), EditorView.contentAttributes.of({ "aria-label": this.file?.name ?? "Text" }),
          EditorView.updateListener.of((u) => { if (u.docChanged) { this.live = u.state.doc.toString(); this.requestSave(); } }),
        ],
      }),
    });
    const { doc } = this.editor.state;
    const at = doc.line(Math.min(Math.max(1, line), doc.lines)).from;
    this.editor.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: "center" }) });
    this.editor.focus();
  }

  private async hear(m: Message) {
    const frame = this.frame;
    if (!frame || !this.file) return;
    if (m.type === "ask") {
      // Md2Magic's page asks by address, as it would ask the website.
      if (typeof m.url === "string") {
        try { frame.tell({ type: "answer", id: m.id, status: 200, data: await this.answer(m.url) }); }
        catch (e) { frame.tell({ type: "answer", id: m.id, status: 404, data: { message: e instanceof Error ? e.message : "Not found" } }); }
        return;
      }
      try {
        if (m.what === "text") frame.tell({ type: "answer", id: m.id, value: typeof m.path === "string" ? await this.beside(m.path) : this.live });
        else if (m.what === "versions") frame.tell({ type: "answer", id: m.id, value: [] });
        else if (m.what === "send") await send(m.id, m.request, (x) => frame.tell(x));
      } catch (e) { frame.tell({ type: "answer", id: m.id, error: e instanceof Error ? e.message : String(e) }); }
    } else if (m.type === "edit") {
      if (typeof m.as !== "string" || m.as === "text") return this.turn(typeof m.line === "number" ? m.line : undefined);
      return this.turn(lineOfPart(this.live, m.as, typeof m.part === "number" ? m.part : 0));
    } else if (m.type === "open" && typeof m.file === "string") {
      const file = this.app.vault.getFileByPath(normalizePath(m.file));
      if (file) await openPage(this.leaf, file); else new Notice(`There is no file ${m.file} in this vault.`);
    } else if (m.type === "find") new Find(this.app, (file) => void openPage(this.leaf, file)).open();
    else if (m.type === "save" && typeof m.name === "string" && m.data instanceof Uint8Array) await this.keep(m.name, m.data);
  }
  private async beside(path: string): Promise<string> {
    const parts = (this.file?.parent?.path ?? "").split("/").filter(Boolean);
    for (const p of path.split("/")) { if (p === "..") { if (!parts.length) throw new Error("It is outside of this vault."); parts.pop(); } else if (p && p !== ".") parts.push(p); }
    const file = this.app.vault.getFileByPath(normalizePath(parts.join("/")));
    if (!file) throw new Error("There is no such file.");
    this.read.add(file.path);
    return this.app.vault.cachedRead(file);
  }
  private async answer(address: string): Promise<unknown> {
    const { pathname } = new URL(address, "https://page");
    if (pathname === "/api/products") return [["docs", "https://md2docs.cybertechmind.com"], ["slides", SLIDES], ["arch", ARCH], ["db", DB]].map(([id, url]) => ({ id, url, startUrl: id === "db" ? url : `md2magic-edit:${id}`, online: true, accepts: null }));
    if (pathname.endsWith("/file")) return { text: this.live };
    if (pathname.endsWith("/versions")) return { versions: [], more: false };
    const file = this.file;
    if (pathname.endsWith("/files") && file) return { files: [{ path: file.path, title: file.basename, app: file.extension === "arch" ? "arch" : "docs", tagged: false }], truncated: false };
    const voice = pathname.endsWith("/voice") && file ? this.app.vault.getFileByPath(`${file.path}.voice`) : null;
    if (voice) return new Uint8Array(await this.app.vault.readBinary(voice));
    throw new Error("Not found");
  }
  /** Saves what the page made beside the file. */
  private async keep(name: string, data: Uint8Array) {
    const path = await this.app.fileManager.getAvailablePathForAttachment(name.replace(/[\\/:]/g, "-"), this.file?.path);
    await this.app.vault.createBinary(path, new Uint8Array(data).buffer);
    new Notice(`Saved as ${path}`);
  }
}

/** The note itself, beside its page. */
async function editNote(view: PageView, file: TFile, line?: number) {
  const { workspace } = view.app;
  const there = workspace.getLeavesOfType("markdown").find((l) => l.view instanceof MarkdownView && l.view.file === file);
  const leaf = there ?? workspace.createLeafBySplit(view.leaf, "vertical", true);
  if (!there) await leaf.openFile(file, { state: { mode: "source" } });
  workspace.setActiveLeaf(leaf, { focus: true });
  if (line && leaf.view instanceof MarkdownView) leaf.view.setEphemeralState({ line: line - 1 });
}

export const openPage = (leaf: WorkspaceLeaf, file: TFile) => leaf.setViewState({ type: VIEW, state: { file: file.path }, active: true });

export class Find extends FuzzySuggestModal<TFile> {
  constructor(app: PageView["app"], private readonly chosen: (file: TFile) => void) { super(app); this.setPlaceholder("Find a file"); }
  getItems() { return this.app.vault.getFiles().filter((f) => OURS.test(f.extension)).sort((a, b) => b.stat.mtime - a.stat.mtime); }
  getItemText(file: TFile) { return file.path; }
  onChooseItem(file: TFile) { this.chosen(file); }
}
