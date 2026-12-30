import { type App, MarkdownView, Notice, Plugin, PluginSettingTab, Setting, TFile, type WorkspaceLeaf } from "obsidian";
import { Block, type Language, LANGUAGES } from "./blocks";
import { isApi } from "./text";
import { APIS, Find, openPage, OURS, PageView, VIEW } from "./view";

interface Settings { blocks: boolean; apis: boolean }
const FIRST: Settings = { blocks: true, apis: true };
const FORMAT = "https://md2magic.cybertechmind.com/llms-full.txt";
const FOR_AI = `Read ${FORMAT} and write what I ask for as a Markdown file in this vault: text, architecture diagrams (md2arch blocks), slides (md2slides blocks) and databases (dbml blocks) in one file, by topic. I open it with the Md2Magic plugin.`;

export default class Md2Magic extends Plugin {
  settings: Settings = FIRST;

  async onload() {
    this.settings = { ...FIRST, ...((await this.loadData()) as Partial<Settings> | null) };
    this.registerView(VIEW, (leaf) => new PageView(leaf));
    this.take(["dbml", "arch"]);
    if (this.settings.apis) this.take(["yaml", "yml", "json"]);
    if (this.settings.blocks) for (const language of LANGUAGES) this.draw(language);
    this.addRibbonIcon("sparkles", "Open as a page", () => this.openCurrent());
    this.addCommand({ id: "open-page", name: "Open this file as a page", checkCallback: (checking) => {
      const file = this.app.workspace.getActiveFile();
      if (!file || !OURS.test(file.extension)) return false;
      if (!checking) void this.beside(file);
      return true;
    } });
    this.addCommand({ id: "turn", name: "Switch between the page and its text", checkCallback: (checking) => {
      const view = this.app.workspace.getActiveViewOfType(PageView);
      if (view && !checking) void view.turn();
      return !!view;
    } });
    this.addCommand({ id: "find", name: "Find a file to open as a page", callback: () => new Find(this.app, (file) => void openPage(this.app.workspace.getLeaf("tab"), file)).open() });
    this.addCommand({ id: "find-apis", name: "Find an API in this vault", callback: () => void this.findApi() });
    this.addCommand({ id: "ask-ai", name: "Copy what to tell your AI agent", callback: () => { void navigator.clipboard.writeText(FOR_AI); new Notice("Copied. Paste it into your AI agent, and add what you want to have explained."); } });
    this.registerEvent(this.app.workspace.on("file-menu", (menu, file) => {
      if (file instanceof TFile && OURS.test(file.extension)) menu.addItem((item) => item.setTitle("Open as a page").setIcon("sparkles").setSection("open").onClick(() => void openPage(this.app.workspace.getLeaf("tab"), file)));
    }));
    this.addSettingTab(new Tab(this.app, this));
  }

  /** Another plugin may draw these blocks already. */
  private draw(language: Language) {
    try {
      this.registerMarkdownCodeBlockProcessor(language, (source, el, context) => {
        context.addChild(new Block(this.app, el, language, source, context, (path) => { const file = this.app.vault.getFileByPath(path); if (file) void this.beside(file); }));
      });
    } catch { /* It does. */ }
  }
  /** Another plugin may have these files already. Then they stay with it. */
  private take(extensions: string[]) {
    for (const e of extensions) try { this.registerExtensions([e], VIEW); } catch { /* It has them. */ }
  }
  private openCurrent() {
    const file = this.app.workspace.getActiveFile();
    if (file && (OURS.test(file.extension) || APIS.test(file.extension))) void this.beside(file);
    else new Find(this.app, (f) => void openPage(this.app.workspace.getLeaf("tab"), f)).open();
  }
  /** Beside its text, or where its page is open already. */
  private async beside(file: TFile) {
    const { workspace } = this.app;
    const there = workspace.getLeavesOfType(VIEW).find((l) => l.view instanceof PageView && l.view.file === file);
    if (there) return workspace.revealLeaf(there);
    const from = workspace.getActiveViewOfType(MarkdownView);
    const leaf: WorkspaceLeaf = from?.file === file ? workspace.getLeaf("split", "vertical") : workspace.getLeaf("tab");
    await openPage(leaf, file);
  }
  private async findApi() {
    const files = this.app.vault.getFiles().filter((f) => APIS.test(f.extension));
    const found = (await Promise.all(files.map(async (f) => (isApi(await this.app.vault.cachedRead(f)) ? f : undefined)))).filter((f) => f !== undefined);
    if (!found[0]) return void new Notice("There is no OpenAPI or Swagger file in this vault.");
    const open = (file: TFile) => void openPage(this.app.workspace.getLeaf("tab"), file);
    if (found.length === 1) return open(found[0]);
    const find = new Find(this.app, open);
    find.getItems = () => found;
    find.open();
  }
}

const AGAIN = "Takes effect when Obsidian starts again.";
const SWITCHES: { key: keyof Settings; name: string; desc: string }[] = [
  { key: "blocks", name: "Draw blocks inside notes", desc: `Blocks marked md2arch, md2slides or dbml become diagrams, slides and databases where they stand. ${AGAIN}` },
  { key: "apis", name: "Open YAML and JSON files", desc: `An OpenAPI or Swagger file becomes API docs. Other YAML and JSON files open as text. ${AGAIN}` },
];
class Tab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: Md2Magic) { super(app, plugin); }
  getSettingDefinitions() {
    return SWITCHES.map(({ key, name, desc }) => ({ name, desc, control: { type: "toggle" as const, key } }));
  }
  /** Before Obsidian 1.13, a tab draws its switches itself. */
  display() {
    this.containerEl.empty();
    for (const { key, name, desc } of SWITCHES) new Setting(this.containerEl).setName(name).setDesc(desc).addToggle((t) => t.setValue(this.plugin.settings[key]).onChange(async (on) => {
      this.plugin.settings[key] = on;
      await this.plugin.saveData(this.plugin.settings);
    }));
  }
}
