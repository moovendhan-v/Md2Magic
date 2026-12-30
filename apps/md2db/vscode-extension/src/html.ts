import { randomBytes } from "node:crypto";
import * as vscode from "vscode";
import type { Start } from "../../src/lib/host";
import { NAME } from "./product";

const quoted = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The page comes with the extension, and it can't reach the internet itself. */
export function pageHtml(webview: vscode.Webview, extension: vscode.Uri, start: Omit<Start, "logo">): string {
  const asset = (file: string) => webview.asWebviewUri(vscode.Uri.joinPath(extension, "dist", file)).toString();
  const nonce = randomBytes(16).toString("base64");
  const own = webview.cspSource;
  const csp = ["default-src 'none'", `script-src 'nonce-${nonce}' ${own}`, `style-src ${own} 'unsafe-inline'`, `font-src ${own}`, `img-src ${own} data: blob: https:`, "base-uri 'none'", "form-action 'none'"].join("; ");
  return `<!doctype html>
<html lang="en" class="${start.dark ? "dark" : "light"}">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="${asset("page.css")}" />
  <title>${NAME}</title>
</head>
<body style="padding: 0">
  <div id="root" data-start="${quoted(JSON.stringify({ ...start, logo: asset("logo.svg") } satisfies Start))}"></div>
  <script type="module" nonce="${nonce}" src="${asset("page.js")}"></script>
</body>
</html>`;
}
