import { FilesView } from "@md2magic/vscode/files-view";
import * as vscode from "vscode";
import { connectAi } from "./ai";
import { filesHere, find, isOurs, Pages, show, showText } from "./page";
import { FIRST, fits, GLOB, NAME, VIEW } from "./product";
import { send } from "./send";

/** From a menu there is a file; from the command list or a key, it is the one that is open. */
function target(uri: unknown): vscode.Uri | undefined {
  if (uri instanceof vscode.Uri) return uri;
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  return vscode.window.activeTextEditor?.document.uri ?? (input instanceof vscode.TabInputCustom || input instanceof vscode.TabInputText ? input.uri : undefined);
}

export function activate(context: vscode.ExtensionContext) {
  const pages = new Pages(context.extensionUri);
  const files = new FilesView(NAME, GLOB, filesHere);
  // The button is only there for files that fit.
  let timer: NodeJS.Timeout | undefined;
  let said: boolean | undefined;
  const look = () => {
    const d = vscode.window.activeTextEditor?.document;
    const now = !!d && isOurs(d.uri) && fits(d.getText(), d.uri.path);
    if (now !== said) void vscode.commands.executeCommand("setContext", `${NAME}.fits`, (said = now));
  };
  context.subscriptions.push(
    pages,
    files,
    { dispose: () => clearTimeout(timer) },
    vscode.window.registerCustomEditorProvider(VIEW, pages, { webviewOptions: { retainContextWhenHidden: true, enableFindWidget: true } }),
    vscode.window.onDidChangeActiveTextEditor(look),
    vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document !== vscode.window.activeTextEditor?.document) return;
      clearTimeout(timer);
      timer = setTimeout(look, 500);
    }),
    vscode.commands.registerCommand(`${NAME}.open`, async (uri?: unknown) => {
      const file = target(uri);
      if (!file || !isOurs(file)) return void vscode.window.showInformationMessage(FIRST);
      await show(file);
    }),
    vscode.commands.registerCommand(`${NAME}.text`, async (uri?: unknown) => {
      const file = target(uri);
      if (file) await showText(await vscode.workspace.openTextDocument(file));
    }),
    vscode.commands.registerCommand(`${NAME}.find`, find),
    vscode.commands.registerCommand(`${NAME}.ai`, connectAi),
  );
  look();
  return { onMessage: pages.onMessage, onAnswer: pages.onAnswer, isShown: () => said, files: () => files.getChildren(), send };
}
