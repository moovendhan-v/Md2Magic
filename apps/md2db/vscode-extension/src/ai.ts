import * as vscode from "vscode";
import { NAME } from "./product";

const server = { command: "npx", args: ["-y", `https://${NAME}.cybertechmind.com/${NAME}.tgz`, "mcp"] };
const PLACES = [
  { label: "GitHub Copilot in VS Code", file: ".vscode/mcp.json", under: "servers" },
  { label: "Claude Code", file: ".mcp.json", under: "mcpServers" },
  { label: "Cursor", file: ".cursor/mcp.json", under: "mcpServers" },
] as const;

/** Adds the server to a file with settings, and leaves the rest of it as it is. Undefined when it can't be read. */
export function added(text: string, under: string): string | undefined {
  let all: Record<string, unknown>;
  try { all = text.trim() ? JSON.parse(text) : {}; } catch { return undefined; }
  if (typeof all !== "object" || !all || Array.isArray(all)) return undefined;
  const has = all[under] ?? {};
  if (typeof has !== "object" || Array.isArray(has)) return undefined;
  return `${JSON.stringify({ ...all, [under]: { ...has, [NAME]: server } }, null, 2)}\n`;
}

export async function connectAi() {
  const folder = vscode.workspace.workspaceFolders?.[0]?.uri;
  if (!folder) return void vscode.window.showInformationMessage("Open the folder of your project first.");
  const to = await vscode.window.showQuickPick(PLACES.map((p) => ({ ...p, description: p.file })), { placeHolder: `Which assistant may ask ${NAME}?` });
  if (!to) return;
  const uri = vscode.Uri.joinPath(folder, ...to.file.split("/"));
  const old = await vscode.workspace.fs.readFile(uri).then((b) => new TextDecoder().decode(b), () => "");
  const text = added(old, to.under);
  if (text === undefined) {
    await vscode.env.clipboard.writeText(JSON.stringify({ [NAME]: server }, null, 2));
    void vscode.window.showWarningMessage(`${to.file} has comments or a mistake in it, so it was not changed. What to add under “${to.under}” is copied.`);
  } else await vscode.workspace.fs.writeFile(uri, new TextEncoder().encode(text));
  await vscode.window.showTextDocument(uri);
}
