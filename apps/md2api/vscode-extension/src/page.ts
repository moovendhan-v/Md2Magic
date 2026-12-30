import * as vscode from "vscode";
import type { FromPage, ToPage } from "../../src/lib/host";
import { type Repository, repositoryOf } from "./git";
import { pageHtml } from "./html";
import { FILE, fits, GLOB, NAME, NONE, VIEW } from "./product";
import { send } from "./send";

/** Typing is shown after this pause. */
const PAUSE = 300;
const MOST_VERSIONS = 100;
const NOW = "now";
const same = (a: string, b: string) => a.replace(/\r\n?/g, "\n") === b.replace(/\r\n?/g, "\n");
const isDark = () => [vscode.ColorThemeKind.Dark, vscode.ColorThemeKind.HighContrast].includes(vscode.window.activeColorTheme.kind);

/** A file as the page that the website shows of it. The text stays in the document of the editor. */
export class Pages implements vscode.CustomTextEditorProvider, vscode.Disposable {
  private readonly heard = new vscode.EventEmitter<FromPage>();
  /** What the pages say, for the tests. */
  readonly onMessage = this.heard.event;
  private readonly told = new vscode.EventEmitter<ToPage>();
  readonly onAnswer = this.told.event;

  constructor(private readonly extension: vscode.Uri) {}

  async resolveCustomTextEditor(document: vscode.TextDocument, panel: vscode.WebviewPanel) {
    const gone: vscode.Disposable[] = [];
    let closed = false;
    panel.onDidDispose(() => {
      closed = true;
      gone.forEach((d) => d.dispose());
    });
    panel.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.joinPath(this.extension, "dist")] };
    const repository = await repositoryOf(document.uri);
    if (closed) return;
    const source = new Source(document, repository);
    const tell = (m: ToPage) => {
      if (closed) return;
      this.told.fire(m);
      void panel.webview.postMessage(m);
    };

    let timer: NodeJS.Timeout | undefined;
    let was: string | undefined;
    /** The list of versions changes with a commit, and with the first letter that differs from it. */
    const look = async () => {
      const now = `${repository?.state.HEAD?.commit} ${await source.isChanged()}`;
      if (was !== undefined && was !== now) tell({ type: "versions" });
      was = now;
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        tell({ type: "text" });
        void look();
      }, PAUSE);
    };
    const running = new Map<number, AbortController>();
    gone.push(
      { dispose: () => { clearTimeout(timer); running.forEach((c) => c.abort()); } },
      vscode.workspace.onDidChangeTextDocument((e) => { if (e.contentChanges.length && (e.document === document || source.read.has(e.document.uri.toString()))) later(); }),
      panel.webview.onDidReceiveMessage(async (m: FromPage) => {
        this.heard.fire(m);
        if (m.type === "ask") {
          try {
            if (m.what === "text") tell({ type: "answer", id: m.id, value: await source.text(m.version, m.path) });
            else if (m.what === "versions") tell({ type: "answer", id: m.id, value: await source.versions() });
            else {
              const c = new AbortController();
              running.set(m.id, c);
              let begun = false;
              await send(m.request, c.signal, (value) => { begun = true; tell({ type: "answer", id: m.id, value }); }, (data) => tell({ type: "piece", id: m.id, data }))
                .catch((e: Error) => { if (begun) tell({ type: "piece", id: m.id, error: e.message }); else throw e; })
                .finally(() => running.delete(m.id));
            }
          } catch (e) { tell({ type: "answer", id: m.id, error: e instanceof Error ? e.message : String(e) }); }
        } else if (m.type === "stop") running.get(m.id)?.abort();
        else if (m.type === "edit") void showText(document, m.line);
        else if (m.type === "save") void save(document, m.name, m.data);
      }),
    );
    if (repository) gone.push(repository.state.onDidChange(() => void look()));
    void look();
    panel.webview.html = pageHtml(panel.webview, this.extension, { program: "VS Code", file: source.name, dark: isDark() });
  }

  dispose() {
    this.heard.dispose();
    this.told.dispose();
  }
}

/** The file, those beside it, and what they were in Git. */
class Source {
  readonly name: string;
  /** The other files that belong to it. */
  readonly read = new Set<string>();
  private readonly root: vscode.Uri;
  constructor(private readonly document: vscode.TextDocument, private readonly repository: Repository | null) {
    this.root = repository?.rootUri ?? vscode.workspace.getWorkspaceFolder(document.uri)?.uri ?? vscode.Uri.joinPath(document.uri, "..");
    this.name = this.inside(document.uri) ? document.uri.path.slice(this.root.path.length + 1) : document.uri.path.split("/").pop()!;
  }
  private inside(uri: vscode.Uri) { return uri.path.startsWith(`${this.root.path.replace(/\/$/, "")}/`); }

  async text(version?: string, path?: string): Promise<string> {
    const uri = path ? vscode.Uri.joinPath(this.document.uri, "..", path) : this.document.uri;
    if (path && !this.inside(uri)) throw new Error("It is outside of this folder.");
    if (version && version !== NOW) {
      if (!this.repository || !/^[0-9a-f]{40,64}$/.test(version)) throw new Error("There is no such version.");
      return this.repository.show(version, uri.fsPath).catch(() => { throw new Error("This version can't be read from Git."); });
    }
    if (!path) return this.document.getText();
    this.read.add(uri.toString());
    const open = vscode.workspace.textDocuments.find((d) => d.uri.toString() === uri.toString());
    return open?.getText() ?? vscode.workspace.fs.readFile(uri).then((b) => new TextDecoder().decode(b), () => { throw new Error("There is no such file."); });
  }
  /** Whether it differs from the last commit. */
  async isChanged() {
    if (!this.repository) return false;
    return this.repository.show("HEAD", this.document.uri.fsPath).then((text) => !same(text, this.document.getText()), () => false);
  }
  async versions() {
    if (!this.repository) return [];
    // There are none in a new repository, which Git calls a mistake.
    const all = await this.repository.log({ path: this.document.uri.fsPath, maxEntries: MOST_VERSIONS }).catch(() => []);
    const versions = all.map((c) => {
      const [title, ...text] = c.message.split("\n");
      return { id: c.hash, title, text: text.join("\n").trim() || undefined, author: c.authorName ?? "", date: (c.authorDate ?? new Date(0)).toISOString() };
    });
    if (versions.length && (await this.isChanged())) versions.unshift({ id: NOW, title: "Not committed yet", text: undefined, author: "You", date: new Date().toISOString() });
    return versions;
  }
}

/** The text beside the page, or where it is open already. */
export async function showText(document: vscode.TextDocument, line?: number) {
  const at = vscode.window.visibleTextEditors.find((e) => e.document === document)?.viewColumn ?? vscode.ViewColumn.Beside;
  const editor = await vscode.window.showTextDocument(document, { viewColumn: at });
  if (!line) return;
  const place = new vscode.Position(Math.min(line, document.lineCount) - 1, 0);
  editor.selection = new vscode.Selection(place, place);
  editor.revealRange(new vscode.Range(place, place), vscode.TextEditorRevealType.InCenter);
}
async function save(document: vscode.TextDocument, name: string, data: Uint8Array) {
  const to = await vscode.window.showSaveDialog({ defaultUri: vscode.Uri.joinPath(document.uri, "..", name.replace(/[\\/]/g, "-")) });
  if (to) await vscode.workspace.fs.writeFile(to, data);
}
export const show = (uri: vscode.Uri) => vscode.commands.executeCommand("vscode.openWith", uri, VIEW);

const MOST_READ = 2000;
export async function filesHere(): Promise<vscode.Uri[]> {
  const files = await vscode.workspace.findFiles(GLOB, "**/{node_modules,vendor,dist,build,out,.*}/**", MOST_READ);
  const found: vscode.Uri[] = [];
  await Promise.all(Array.from({ length: 20 }, async () => {
    for (let uri = files.pop(); uri; uri = files.pop()) {
      const text = await vscode.workspace.fs.readFile(uri).then((b) => new TextDecoder().decode(b), () => "");
      if (fits(text, uri.path)) found.push(uri);
    }
  }));
  return found.sort((a, b) => a.path.localeCompare(b.path));
}
export async function find() {
  const files = await vscode.window.withProgress({ location: vscode.ProgressLocation.Window, title: `${NAME}: looking for files` }, filesHere);
  if (!files.length) return void vscode.window.showInformationMessage(`${NONE}.`);
  const items = files.map((uri) => ({ label: uri.path.split("/").pop()!, description: vscode.workspace.asRelativePath(uri), uri }));
  const chosen = items.length === 1 ? items[0] : await vscode.window.showQuickPick(items, { placeHolder: `Open with ${NAME}`, matchOnDescription: true });
  if (chosen) await show(chosen.uri);
}
export const isOurs = (uri: vscode.Uri) => FILE.test(uri.path);
