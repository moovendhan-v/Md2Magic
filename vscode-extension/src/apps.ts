import * as vscode from "vscode";

/** The apps that draw diagrams and slides, and the extensions that edit them. For tests, an address can be another one. */
export const APPS = [
  { id: "docs", name: "md2docs", url: "https://md2docs.cybertechmind.com", extension: "moovendhan-the-cybertechmind.md-to-docs", command: "md-to-docs.preview" },
  { id: "slides", name: "md2slides", url: process.env.MD2MAGIC_SLIDES || "https://md2slides.cybertechmind.com", extension: "moovendhan-the-cybertechmind.md2slides", command: "slidewise.openPreview" },
  { id: "arch", name: "md2arch", url: process.env.MD2MAGIC_ARCH || "https://md2arch.cybertechmind.com", extension: "moovendhan-the-cybertechmind.md2arch", command: "md2arch.open" },
] as const;

const beside = (document: vscode.TextDocument) => vscode.window.showTextDocument(document, { viewColumn: vscode.window.visibleTextEditors.find((e) => e.document === document)?.viewColumn ?? vscode.ViewColumn.Beside });

/** The text beside the page, or the file in the extension of an app. `part`: which diagram of the file. */
export async function edit(as: string, document: vscode.TextDocument, part?: number) {
  if (as === "text") return void (await beside(document));
  const app = APPS.find((a) => a.id === as);
  if (!app) return;
  if (!vscode.extensions.getExtension(app.extension)) {
    const chosen = await vscode.window.showInformationMessage(`The extension ${app.name} edits this. It is not installed, or turned off.`, `Show ${app.name}`);
    if (chosen) await vscode.commands.executeCommand("extension.open", app.extension);
    return;
  }
  await vscode.commands.executeCommand(app.command, document.uri, ...(app.id === "arch" && part !== undefined ? [part] : []));
}
