import { randomBytes } from "node:crypto";
import * as vscode from "vscode";
import type { Start } from "../../apps/web/src/vscode/protocol";
import { APPS } from "./apps";

const quoted = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The page itself comes with the extension. Diagrams, slides and voices are made by the apps, in frames of their own. */
export function pageHtml(webview: vscode.Webview, extension: vscode.Uri, start: Start): string {
  const asset = (file: string) => webview.asWebviewUri(vscode.Uri.joinPath(extension, "dist", file)).toString();
  const nonce = randomBytes(16).toString("base64");
  const own = webview.cspSource;
  const csp = [
    "default-src 'none'", `script-src 'nonce-${nonce}'`, `style-src ${own} 'unsafe-inline'`, `font-src ${own}`, `img-src ${own} data: https:`,
    "media-src blob:", `frame-src ${APPS.filter((a) => a.id !== "docs").map((a) => a.url).join(" ")}`,
  ].join("; ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="${asset("page.css")}" />
  <title>Md2Magic</title>
</head>
<body style="padding: 0">
  <div id="root" data-start="${quoted(JSON.stringify(start))}"></div>
  <script nonce="${nonce}" src="${asset("page.js")}"></script>
</body>
</html>`;
}
