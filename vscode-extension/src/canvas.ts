import * as vscode from "vscode";
import type { FromPage, Start, ToPage } from "../../apps/web/src/vscode/protocol";
import { describe } from "../../apps/server/src/files";
import { rightVoice } from "../../apps/server/src/voice-head";
import { APPS, edit } from "./apps";
import { type Repository, onGitHub, repositoryOf } from "./git";
import { pageHtml } from "./html";

export const VIEW = "md2magic.file";
const SITE = "https://md2magic.cybertechmind.com";
const PAGE = 30;
/** Typing is shown after this pause. */
const PAUSE = 250;
/** The id of what is not in a commit yet. */
const NOW = "now";
/** The branch that voices are saved on. */
const VOICES = "origin/md2magic-voice";
const same = (a: string, b: string) => a.replace(/\r\n?/g, "\n") === b.replace(/\r\n?/g, "\n");

class Refused extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/** A Markdown file as one page, the way the website shows it. The text stays in the document of the editor. */
export class Canvases implements vscode.CustomTextEditorProvider, vscode.Disposable {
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
    const root = repository?.rootUri ?? vscode.workspace.getWorkspaceFolder(document.uri)?.uri ?? vscode.Uri.joinPath(document.uri, "..");
    const file = document.uri.path.startsWith(`${root.path}/`) ? document.uri.path.slice(root.path.length + 1) : document.uri.path.split("/").pop()!;
    const github = onGitHub(repository);
    const start: Start = {
      repo: github ?? "this/computer",
      file,
      logo: panel.webview.asWebviewUri(vscode.Uri.joinPath(this.extension, "dist/logo.svg")).toString(),
      web: github && `${SITE}/file?${new URLSearchParams({ repo: github, file })}`,
    };
    const source = new Source(document, repository, file);
    const send = (m: ToPage) => {
      this.told.fire(m);
      void panel.webview.postMessage(m);
    };

    let timer: NodeJS.Timeout | undefined;
    let was: string | undefined;
    /** The list of versions changes with a commit, and with the first letter that differs from it. */
    const look = async () => {
      const now = `${repository?.state.HEAD?.commit} ${await source.isChanged()}`;
      if (was !== undefined && was !== now) send({ type: "versions" });
      was = now;
    };
    gone.push(
      { dispose: () => clearTimeout(timer) },
      vscode.workspace.onDidChangeTextDocument((e) => {
        if (e.document !== document || !e.contentChanges.length) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          send({ type: "text", text: document.getText() });
          void look();
        }, PAUSE);
      }),
      panel.webview.onDidReceiveMessage((m: FromPage) => {
        this.heard.fire(m);
        if (m.type === "ask") {
          source.answer(m.url).then(
            (data) => send({ type: "answer", id: m.id, status: 200, data }),
            (e: unknown) => send({ type: "answer", id: m.id, status: e instanceof Refused ? e.status : 500, data: { message: e instanceof Error ? e.message : String(e) } }),
          );
        } else if (m.type === "edit") void edit(m.as, document, m.part);
        else if (m.type === "open") void open(root, m.file);
        else if (m.type === "find") void find();
      }),
    );
    if (repository) gone.push(repository.state.onDidChange(() => void look()));
    void look();
    panel.webview.html = pageHtml(panel.webview, this.extension, start);
  }

  dispose() {
    this.heard.dispose();
    this.told.dispose();
  }
}

/** Answers what the page would ask the server of the website, from the document and from Git. */
class Source {
  constructor(private readonly document: vscode.TextDocument, private readonly repository: Repository | null, private readonly file: string) {}

  private committed(version = "HEAD") {
    return this.repository!.show(version, this.document.uri.fsPath);
  }
  /** Whether it differs from the last commit. */
  async isChanged() {
    if (!this.repository) return false;
    return this.committed().then((text) => !same(text, this.document.getText()), () => false);
  }

  async answer(address: string): Promise<unknown> {
    const { pathname, searchParams } = new URL(address, SITE);
    if (pathname === "/api/products") return APPS.map(({ id, url }) => ({ id, url, startUrl: `md2magic-edit:${id}`, online: true, accepts: null }));
    if (pathname.endsWith("/files")) return { files: [describe(this.file, this.document.getText())], truncated: false };
    if (pathname.endsWith("/file")) {
      const version = searchParams.get("version");
      if (!version) return { text: this.document.getText() };
      if (!this.repository || !/^[0-9a-f]{40,64}$/.test(version)) throw new Refused(404, "Not Found");
      return { text: await this.committed(version).catch(() => { throw new Refused(404, "Not Found"); }) };
    }
    if (pathname.endsWith("/voice")) return this.voice(searchParams.get("hash") ?? undefined);
    if (pathname.endsWith("/versions")) return this.versions(Math.max(1, Number(searchParams.get("page")) || 1));
    throw new Refused(404, "Not Found");
  }

  /** The voice that was saved with the file: beside it, or on the branch for voices as Git last fetched it. */
  private async voice(hash?: string) {
    const { uri } = this.document;
    const saved = await rightVoice(
      hash,
      () => Promise.resolve(vscode.workspace.fs.readFile(uri.with({ path: `${uri.path}.voice` }))).catch(() => null),
      async () => (await this.repository?.buffer(VOICES, `${uri.fsPath}.voice`).catch(() => null)) ?? null,
    );
    if (!saved?.length) throw new Refused(404, "Not Found");
    return new Uint8Array(saved);
  }

  private async versions(page: number) {
    if (!this.repository) return { versions: [], more: false };
    // There are none in a new repository, which Git calls a mistake.
    const all = await this.repository.log({ path: this.document.uri.fsPath, maxEntries: page * PAGE + 1 }).catch(() => []);
    const versions = all.slice((page - 1) * PAGE, page * PAGE).map((c) => ({ id: c.hash, message: c.message.split("\n")[0], author: c.authorName ?? "", avatar: "", date: (c.authorDate ?? new Date(0)).toISOString() }));
    if (page === 1 && versions.length && (await this.isChanged())) versions.unshift({ id: NOW, message: "Not committed yet", author: "you", avatar: "", date: new Date().toISOString() });
    return { versions, more: all.length > page * PAGE };
  }
}

const show = (uri: vscode.Uri) => vscode.commands.executeCommand("vscode.openWith", uri, VIEW);

/** A link from one file to another. */
async function open(root: vscode.Uri, file: string) {
  const parts = file.split("/");
  if (!file || parts.includes("..") || !/\.(md|markdown|arch|dbml)$/i.test(file)) return;
  const uri = vscode.Uri.joinPath(root, ...parts);
  try {
    await vscode.workspace.fs.stat(uri);
  } catch {
    return void vscode.window.showWarningMessage(`There is no file ${file} here.`);
  }
  await show(uri);
}

async function find() {
  const files = await vscode.workspace.findFiles("**/*.{md,markdown,arch,dbml}", "**/{node_modules,vendor,dist,build,.*}/**", 5000);
  const items = files.map((uri) => ({ label: uri.path.split("/").pop()!, description: vscode.workspace.asRelativePath(uri), uri })).sort((a, b) => a.description.localeCompare(b.description));
  const chosen = await vscode.window.showQuickPick(items, { placeHolder: items.length ? "Find a file" : "There are no Markdown files in this folder", matchOnDescription: true });
  if (chosen) await show(chosen.uri);
}
