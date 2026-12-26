import * as vscode from "vscode";

/** The part of VS Code's own Git extension that is used here. */
interface Commit { hash: string; message: string; authorName?: string; authorDate?: Date }
export interface Repository {
  rootUri: vscode.Uri;
  state: { HEAD?: { commit?: string }; remotes: { name: string; fetchUrl?: string }[]; onDidChange: vscode.Event<void> };
  /** Reads the repository: before that, its state is empty. */
  status(): Promise<void>;
  log(options: { path: string; maxEntries: number }): Promise<Commit[]>;
  show(ref: string, path: string): Promise<string>;
  buffer(ref: string, path: string): Promise<Uint8Array>;
}
interface Api {
  state: "uninitialized" | "initialized";
  onDidChangeState: vscode.Event<string>;
  getRepository(uri: vscode.Uri): Repository | null;
  openRepository?(root: vscode.Uri): Promise<Repository | null>;
}

const PATIENCE = 5000;

/** The repository a file is in. Null without Git, or outside of a repository. */
export async function repositoryOf(file: vscode.Uri): Promise<Repository | null> {
  if (file.scheme !== "file" && file.scheme !== "vscode-remote") return null;
  try {
    const extension = vscode.extensions.getExtension<{ enabled: boolean; getAPI(version: 1): Api }>("vscode.git");
    const git = extension && (await extension.activate());
    if (!git?.enabled) return null;
    const api = git.getAPI(1);
    if (api.state !== "initialized") {
      await new Promise<void>((done) => {
        const timer = setTimeout(done, PATIENCE);
        const wait = api.onDidChangeState(() => {
          clearTimeout(timer);
          wait.dispose();
          done();
        });
      });
    }
    const found = api.getRepository(file) ?? (await api.openRepository?.(vscode.Uri.joinPath(file, ".."))) ?? null;
    // Right after VS Code has started, the commit and the remotes are not known yet. The page waits a moment for them.
    if (found && !found.state.HEAD) await Promise.race([found.status().catch(() => {}), new Promise((done) => setTimeout(done, PATIENCE))]);
    return found;
  } catch {
    return null;
  }
}

/** `owner/name` of a repository on GitHub. */
export function onGitHub(repository: Repository | null): string | undefined {
  const remotes = repository?.state.remotes ?? [];
  const url = (remotes.find((r) => r.name === "origin") ?? remotes[0])?.fetchUrl ?? "";
  return /github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(url)?.[1];
}
