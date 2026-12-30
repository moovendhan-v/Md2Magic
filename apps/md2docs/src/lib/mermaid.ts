/* Lazy-loaded mermaid singleton.
   Renders <div class="mermaid-diagram"> elements into SVG once the DOM is ready.
   Architecture blocks take the same way: they carry the room they have in data-arch. */
import mermaid from "mermaid";
import { drawArchitecture } from "./architecture";

let initialized = false;

export function initMermaid() {
  if (initialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "neutral",
    themeVariables: {
      fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontSize: "15px",
      primaryColor: "#f0f7ff",
      primaryTextColor: "#0f172a",
      primaryBorderColor: "#0284c7",
      lineColor: "#475569",
      secondaryColor: "#f0fdf4",
      tertiaryColor: "#faf5ff",
      clusterBkg: "#f8fafc",
      clusterBorder: "#cbd5e1",
      mainBkg: "#ffffff",
      nodeBorder: "#0284c7",
    },
    flowchart: {
      curve: "basis",
      padding: 16,
      useMaxWidth: true,
      htmlLabels: true,
    },
    securityLevel: "strict", // documents and shared links are untrusted
  });
  initialized = true;
}

let counter = 0;

/* Diagrams go into the HTML string itself. Writing SVG into the live DOM doesn't
   survive React re-renders, and pagination needs the real height up front. */
const cache = new Map<string, string>(); // diagram source → inner HTML
const PLACEHOLDER = /<div class="mermaid-diagram"([^>]*?) data-mermaid="([^"]*)"([^>]*)><\/div>/g;

/* An architecture block is drawn for the room it has, so that is part of its key. */
const keyOf = (before: string, code: string) => (before.match(/data-arch="([^"]*)"/)?.[1] ?? "") + "\n" + decode(code);
const text = (err: any) => String(err?.message || "Diagram error").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const failed = (err: any) => `<pre class="mermaid-error" style="color:red;font-size:11px;white-space:pre-wrap;">${text(err)}</pre>`;

const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

export function fillMermaid(html: string) {
  return html.replace(PLACEHOLDER, (match, before, code, after) => {
    const inner = cache.get(keyOf(before, code));
    return inner === undefined
      ? match
      : `<div class="mermaid-diagram rendered"${before} data-mermaid="${code}"${after}>${inner}</div>`;
  });
}

/* Renders any diagram not cached yet; resolves true if something new was drawn. */
export async function prepareMermaid(html: string) {
  const missing = [...new Set(Array.from(html.matchAll(PLACEHOLDER), (m) => keyOf(m[1], m[2])))]
    .filter((key) => !cache.has(key));
  if (!missing.length) return false;
  for (const key of missing) {
    const cut = key.indexOf("\n");
    const [room, code] = [key.slice(0, cut), key.slice(cut + 1)];
    if (room) {
      const [width, height] = room.split("x").map((v) => parseInt(v, 10));
      try {
        const { svg } = await drawArchitecture(code, { width, height }, room.endsWith("l"));
        cache.set(key, svg.replace("<svg", '<svg style="display:block;margin:0 auto;max-width:none;"'));
      } catch (err) { cache.set(key, failed(err)); }
      continue;
    }
    initMermaid();
    try {
      const { svg } = await mermaid.render(`mermaid-${counter++}`, code);
      const holder = document.createElement("div");
      holder.innerHTML = svg;
      const el = holder.querySelector("svg");
      if (el) Object.assign(el.style, { width: "100%", maxWidth: "560px", height: "auto", maxHeight: "360px", display: "block", margin: "0 auto" });
      cache.set(key, holder.innerHTML);
    } catch (err: any) {
      cache.set(key, failed(err));
    }
  }
  return true;
}

/* The exact SVG the preview shows, for the Word export. */
export async function mermaidSvg(code: string) {
  await prepareMermaid(`<div class="mermaid-diagram" data-mermaid="${code.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"></div>`);
  const svg = cache.get(`\n${code}`) || "";
  return svg.startsWith("<svg") ? svg : null;
}
