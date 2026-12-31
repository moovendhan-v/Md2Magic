import { FilesView, findFiles } from "@md2magic/vscode/files-view";
import * as vscode from "vscode";
import { edit } from "./apps";
import { Canvases, VIEW } from "./canvas";

const GLOB = "**/*.{md,markdown,arch,dbml}";

/** From a menu there is a file; from the command list or a key, it is the one that is open. */
function target(uri: unknown): vscode.Uri | undefined {
  if (uri instanceof vscode.Uri) return uri;
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  return vscode.window.activeTextEditor?.document.uri ?? (input instanceof vscode.TabInputCustom || input instanceof vscode.TabInputText ? input.uri : undefined);
}

export function activate(context: vscode.ExtensionContext) {
  const canvases = new Canvases(context.extensionUri);
  const files = new FilesView("md2magic", GLOB, () => findFiles(GLOB));
  context.subscriptions.push(
    canvases,
    files,
    vscode.window.registerCustomEditorProvider(VIEW, canvases, { webviewOptions: { retainContextWhenHidden: true } }),
    vscode.commands.registerCommand("md2magic.open", async (uri?: unknown) => {
      const file = target(uri);
      if (!file || !/\.(md|markdown|arch|dbml)$/i.test(file.path)) return void vscode.window.showInformationMessage("Open a Markdown, .arch or .dbml file first.");
      await vscode.commands.executeCommand("vscode.openWith", file, VIEW);
    }),
    vscode.commands.registerCommand("md2magic.text", async (uri?: unknown) => {
      const file = target(uri);
      if (file) await edit("text", await vscode.workspace.openTextDocument(file));
    }),
  );
  return { onMessage: canvases.onMessage, onAnswer: canvases.onAnswer, files: () => files.getChildren() };
}
