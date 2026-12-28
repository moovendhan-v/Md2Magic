import apiCss from "../pages/api.css";
import apiJs from "../pages/api.page.js";
import apiLogo from "../pages/api.svg";
import dbCss from "../pages/db.css";
import dbJs from "../pages/db.page.js";
import dbLogo from "../pages/db.svg";
import fonts from "../pages/fonts.css";
import magicCss from "../pages/magic.css";
import magicJs from "../pages/magic.page.js";
import magicLogo from "../pages/magic.svg";

/** Which page shows a file: that of Md2Magic, md2db or md2api. */
export type Kind = "magic" | "db" | "api";
export const ARCH = "https://md2arch.cybertechmind.com";
export const SLIDES = "https://md2slides.cybertechmind.com";
export const DB = "https://md2db.cybertechmind.com";

const PAGES: Record<Kind, { js: string; css: string; logo: string }> = {
  magic: { js: magicJs, css: magicCss, logo: magicLogo },
  db: { js: dbJs, css: dbCss, logo: dbLogo },
  api: { js: apiJs, css: apiCss, logo: apiLogo },
};

/**
 * Md2Magic's page was made for VS Code, so it is given what it knows from there. It keeps its settings beside those of
 * Obsidian, under names of its own, and hands on links and keys that it has no use for.
 */
const AS_IN_VSCODE = `(() => {
  const tell = (m) => parent.postMessage(m, "*");
  window.acquireVsCodeApi = () => ({ postMessage: tell });
  const real = window.localStorage, own = (k) => "md2magic:" + k;
  Object.defineProperty(window, "localStorage", { value: { getItem: (k) => real.getItem(own(k)), setItem: (k, v) => real.setItem(own(k), v), removeItem: (k) => real.removeItem(own(k)) } });
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.isTrusted) return;
    e.stopImmediatePropagation();
    if (e.data.type === "dark") document.body.className = e.data.dark ? "vscode-dark" : "vscode-light";
    else dispatchEvent(new MessageEvent("message", { data: e.data, origin: location.origin }));
  }, true);
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a");
    if (!a || e.defaultPrevented || !/^https?:/.test(a.href)) return;
    e.preventDefault();
    tell({ type: "open", url: a.href });
  });
  addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.defaultPrevented || /^[acvxyz]$/i.test(e.key)) return;
    e.preventDefault();
    tell({ type: "key", key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey });
  });
})();`;

const quoted = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The whole page as text. Only its own script runs, whatever is in a file. */
export function htmlOf(kind: Kind, start: object, dark: boolean): string {
  const page = PAGES[kind];
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const csp = [
    "default-src 'none'", `script-src 'nonce-${nonce}'`, "style-src 'unsafe-inline'", "font-src data:", "img-src data: blob: https:", "media-src blob:",
    `frame-src ${kind === "magic" ? `${ARCH} ${SLIDES} ${DB}` : "'none'"}`, "base-uri 'none'", "form-action 'none'",
  ].join("; ");
  const told = quoted(JSON.stringify({ ...start, logo: `data:image/svg+xml,${encodeURIComponent(page.logo)}` }));
  return `<!doctype html><html lang="en" class="${dark ? "dark" : "light"}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${fonts}</style><style>${page.css}${"still" in start ? "html{overflow:hidden}" : ""}</style></head><body class="${dark ? "vscode-dark" : "vscode-light"}" style="padding:0"><div id="root" data-start="${told}"></div>${kind === "magic" ? `<script nonce="${nonce}">${AS_IN_VSCODE}</script>` : ""}<script nonce="${nonce}">${page.js}</script></body></html>`;
}
