import * as vscode from "vscode";

const SKIP = "**/{node_modules,vendor,dist,build,out,.*}/**";
const MOST_READ = 2000;

/** The files of the folder that an extension opens. `fits` looks at the text; without it, the name is enough. */
export async function findFiles(glob: string, fits?: (text: string, path: string) => boolean): Promise<vscode.Uri[]> {
  const files = await vscode.workspace.findFiles(glob, SKIP, MOST_READ);
  const found: vscode.Uri[] = fits ? [] : files;
  // A few at a time, so that a folder on another computer stays quick.
  if (fits) await Promise.all(Array.from({ length: 20 }, async () => {
    for (let uri = files.pop(); uri; uri = files.pop()) {
      const text = await vscode.workspace.fs.readFile(uri).then((b) => new TextDecoder().decode(b), () => "");
      if (fits(text, uri.path)) found.push(uri);
    }
  }));
  return found.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}

/**
 * The sidebar of an extension: its files, and a click opens one. In package.json it needs the view `<name>.files`
 * and the command `<name>.refresh`.
 */
export class FilesView implements vscode.TreeDataProvider<vscode.Uri>, vscode.Disposable {
  private readonly changed = new vscode.EventEmitter<undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  private readonly view: vscode.TreeView<vscode.Uri>;
  private readonly subscriptions: vscode.Disposable[];
  private timer?: ReturnType<typeof setTimeout>;
  private old = false;

  constructor(name: string, glob: string, private readonly files: () => Promise<vscode.Uri[]>) {
    this.command = `${name}.open`;
    this.view = vscode.window.createTreeView(`${name}.files`, { treeDataProvider: this });
    const watcher = vscode.workspace.createFileSystemWatcher(glob);
    const later = () => {
      this.old = true;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.view.visible && this.refresh(), 400);
    };
    this.subscriptions = [
      this.changed, this.view, watcher,
      watcher.onDidCreate(later), watcher.onDidChange(later), watcher.onDidDelete(later),
      vscode.workspace.onDidChangeWorkspaceFolders(later),
      // Nothing is read while nobody looks.
      this.view.onDidChangeVisibility((e) => { if (e.visible && this.old) this.refresh(); }),
      vscode.commands.registerCommand(`${name}.refresh`, () => this.refresh()),
    ];
  }
  private readonly command: string;

  refresh() {
    this.old = false;
    this.changed.fire(undefined);
  }
  async getChildren(uri?: vscode.Uri) { return uri ? [] : this.files(); }
  getTreeItem(uri: vscode.Uri): vscode.TreeItem {
    const item = new vscode.TreeItem(uri.path.split("/").pop()!);
    const path = vscode.workspace.asRelativePath(uri);
    item.description = path.split("/").slice(0, -1).join("/");
    item.tooltip = path;
    // With the address of the file, its icon and what Git says about it are those of the Explorer.
    item.resourceUri = uri;
    item.iconPath = vscode.ThemeIcon.File;
    item.command = { command: this.command, title: "Open", arguments: [uri] };
    return item;
  }
  dispose() {
    clearTimeout(this.timer);
    for (const s of this.subscriptions) s.dispose();
  }
}
