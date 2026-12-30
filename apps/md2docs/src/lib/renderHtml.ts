//@ts-nocheck
/* Tokens + styles → inline-styled HTML (used by preview + PDF renderer).
   Each block gets a data-eid="<index>" attribute so the ElementInspector can
   write per-element inline-style overrides that only affect that one block. */
import { LOOKS, lookOf } from "./architecture/looks";
import katex from "katex";
import { pictures } from "./pictures";
import { allBlocks, codeFontSize } from "./parser";
import { getPageGeometry } from "./page";
import { accentOf, columnWidths, COLUMN_GAP, DOTS, DOT_RE, inRows, isDark, mix, mutedOf, onAccent, PANEL_PAD, paperOf, perRow } from "./blocks";
import DOMPurify from "dompurify";

export const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const baseStyle = (st) =>
  `font-family:${st.page.fontFamily};font-size:${st.page.fontSize}pt;color:${st.page.textColor};line-height:${st.page.lineHeight};overflow-wrap:break-word;`;

/* Markdown files are untrusted input: no script URLs, no inline handlers. */
// browsers ignore tabs and newlines inside a scheme, so strip them before testing
const safeUrl = (u = "") => (/^(javascript|vbscript|data:text)/i.test(u.replace(/[\u0000-\u0020]/g, "")) ? "#" : u);

/* Relative image paths resolve against the source file's folder (VS Code). */
export function resolveSrc(src = "", base = "") {
  if (Object.hasOwn(pictures, src)) return pictures[src];
  if (!base || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(src)) return safeUrl(src);
  try { return new URL(src.replace(/^\//, ""), base).href; } catch { return src; }
}

function sanitizeHtml(raw, base) {
  // no DOM (tests, CLI): show the markup as text rather than guess at cleaning it
  if (!DOMPurify.isSupported) return esc(raw);
  const clean = DOMPurify.sanitize(raw, { FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select"] });
  const doc = new DOMParser().parseFromString(`<body>${clean}</body>`, "text/html");
  doc.body.querySelectorAll("img[src]").forEach((el) => el.setAttribute("src", resolveSrc(el.getAttribute("src"), base)));
  return doc.body.innerHTML;
}

/* Text with its line breaks, and 🟢 as a drawn dot. */
const plain = (s) => esc(s).split(DOT_RE).map((part) => (Object.hasOwn(DOTS, part)
  ? `<span style="display:inline-block;width:0.78em;height:0.78em;border-radius:50%;background:${DOTS[part]};margin-right:0.15em;vertical-align:-0.05em;"></span>` : part)).join("").replace(/\n/g, "<br/>");

function wrapFlags(html, r) {
  if (r.italic) html = `<em>${html}</em>`;
  if (r.bold) html = `<strong>${html}</strong>`;
  if (r.strike) html = `<del style="text-decoration:line-through;">${html}</del>`;
  return html;
}

function inlineHtml(runs, st, base = "") {
  if (!runs || (runs.length === 1 && runs[0].text === "")) return "&nbsp;";
  return runs
    .map((r) => {
      const text = plain(r.text || "");
      switch (r.t) {
        case "code":
          return wrapFlags(
            `<code style="background:${st.code.bg};color:${st.code.color};padding:1px 5px;border-radius:3px;font-family:Consolas,'Courier New',monospace;font-size:0.9em;">${text}</code>`, r);
        case "math": {
          try {
            return katex.renderToString(r.math || r.text || "", { throwOnError: false, displayMode: false });
          } catch {
            return wrapFlags(`<code>${esc(r.math || r.text || "")}</code>`, r);
          }
        }
        case "footnote-ref":
          return `<sup><a href="#fn-${esc(r.footnoteId)}" id="fnref-${esc(r.footnoteId)}" style="color:${st.link.color};text-decoration:none;font-weight:bold;font-size:0.78em;padding:0 1px;">[${esc(r.footnoteId)}]</a></sup>`;
        case "link": {
          const underline = st.link.underline !== false ? "text-decoration:underline;" : "text-decoration:none;";
          return wrapFlags(`<a href="${esc(safeUrl(r.href))}" style="color:${st.link.color};${underline}">${text}</a>`, r);
        }
        case "image":
          return wrapFlags(`<img src="${esc(resolveSrc(r.src, base))}" alt="${esc(r.text || "")}" style="display:block;margin:12pt auto;max-width:100%;max-height:${r.diagram ? 480 : 220}px;border-radius:8px;object-fit:contain;" />`, r);
        case "linked-image":
          return wrapFlags(`<a href="${esc(safeUrl(r.href))}" style="display:inline-block;"><img src="${esc(resolveSrc(r.src, base))}" alt="${esc(r.text || "")}" style="height:28px;margin:2px;vertical-align:middle;" /></a>`, r);
        default:
          return wrapFlags(text, r);
      }
    })
    .join("");
}

function headingStyle(block, st) {
  const fontFam = st.heading.fontFamily && st.heading.fontFamily !== "default"
    ? `font-family:${st.heading.fontFamily};` : "";
  const letterSpacing = st.heading.letterSpacing ? `letter-spacing:${st.heading.letterSpacing}px;` : "";
  if (block.isTitle || (st.title.everyH1 && block.level === 1)) {
    const titleFontFam = st.title.fontFamily && st.title.fontFamily !== "default"
      ? `font-family:${st.title.fontFamily};` : fontFam;
    const titleLetterSpacing = st.title.letterSpacing ? `letter-spacing:${st.title.letterSpacing}px;` : "";
    const ruleWidth = st.title.ruleWidth || 2;
    return (
      titleFontFam +
      `font-size:${st.title.fontSize}pt;color:${st.title.color};text-align:${st.title.align};` +
      (st.title.uppercase ? "text-transform:uppercase;" : "") +
      titleLetterSpacing +
      (st.title.rule ? `border-bottom:${ruleWidth}px solid ${st.title.ruleColor};padding-bottom:8pt;` : "") +
      "margin:0 0 14pt 0;font-weight:bold;"
    );
  }
  const size = block.level <= 2 ? st.heading.fontSize : Math.max(st.heading.fontSize - 2, st.page.fontSize + 1);
  const headingRuleWidth = st.heading.ruleWidth || 1;
  return (
    fontFam +
    `font-size:${size}pt;color:${st.heading.color};` +
    (st.heading.uppercase ? "text-transform:uppercase;" : "") +
    letterSpacing +
    (st.heading.rule ? `border-bottom:${headingRuleWidth}px solid ${st.heading.ruleColor || st.heading.color};padding-bottom:4pt;` : "") +
    "margin:16pt 0 6pt 0;font-weight:bold;"
  );
}

const ALERT_STYLES = {
  note: {
    color: "#0284c7",
    bg: "rgba(2,132,199,0.06)",
    borderColor: "#0284c7",
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5pt;display:inline-block;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
  },
  tip: {
    color: "#059669",
    bg: "rgba(5,150,105,0.06)",
    borderColor: "#059669",
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5pt;display:inline-block;"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>`,
  },
  important: {
    color: "#7c3aed",
    bg: "rgba(124,58,237,0.06)",
    borderColor: "#7c3aed",
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5pt;display:inline-block;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  },
  warning: {
    color: "#d97706",
    bg: "rgba(217,119,6,0.06)",
    borderColor: "#d97706",
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5pt;display:inline-block;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
  },
  caution: {
    color: "#dc2626",
    bg: "rgba(220,38,38,0.06)",
    borderColor: "#dc2626",
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5pt;display:inline-block;"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  },
};

function listHtml(list, st, base, depth = 0, attrs = "", style = "margin:2pt 0;padding-left:0;list-style:none;") {
  const tag = list.ordered ? "ol" : "ul";
  const start = list.ordered ? Number(list.start ?? 1) : 1;
  const bullet = ["•", "◦", "▪"][depth % 3];
  const accent = st.heading.color || st.title.color;

  const items = list.items
    .map((it, idx) => {
      let marker = list.ordered ? `${start + idx}.` : bullet;
      if (it.checked !== undefined) {
        const box = "display:inline-block;width:10pt;height:10pt;border-radius:2.5px;box-sizing:border-box;vertical-align:middle;";
        marker = it.checked
          ? `<span style="${box}border:1.5px solid ${accent};background:${accent};position:relative;"><span style="position:absolute;left:3.5px;top:1px;width:3px;height:6px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);"></span></span>`
          : `<span style="${box}border:1.5px solid #94a3b8;"></span>`;
      }
      const child = it.children ? listHtml(it.children, st, base, depth + 1) : "";
      return `<li style="display:flex;align-items:flex-start;margin:3pt 0;">` +
        `<span style="display:inline-block;width:18pt;flex-shrink:0;user-select:none;">${marker}</span>` +
        `<div style="flex:1;min-width:0;">${inlineHtml(it.inline, st, base)}${child}</div>` +
        `</li>`;
    })
    .join("");
  const startAttr = list.ordered ? ` start="${start}"` : "";
  return `<${tag}${startAttr}${attrs} style="${style}">${items}</${tag}>`;
}

/* Merge override CSS string into a base style string.
   If the override string already contains a given property, it wins. */
function mergeStyle(base, override) {
  if (!override) return base;
  // Strip duplicate props from base that exist in override
  const overrideProps = new Set(
    override.split(";").map((p) => p.split(":")[0].trim()).filter(Boolean)
  );
  const filtered = base
    .split(";")
    .filter((p) => {
      const key = p.split(":")[0].trim();
      return key && !overrideProps.has(key);
    })
    .join(";");
  return filtered + ";" + override;
}

/* ── Word-style Table of Contents renderer ───────────────────────────────── */

/**
 * Build a complete Word-style TOC HTML string.
 * @param {Array}  headings      - filtered array of heading blocks (type=="heading")
 * @param {Object} st            - styles object
 * @param {Object} tocOptions    - { title, style, maxDepth }
 * @param {Object} pageMap       - { [headingId]: pageNumber } — may be empty on first pass
 * @param {String} eidAttr       - data-eid attribute for the element inspector
 */
export function buildTocHtml(headings, st, tocOptions = {}, pageMap = {}, eidAttr = "") {
  const title     = tocOptions.title    ?? "Table of Contents";
  const style     = tocOptions.style    ?? "dotted";  // "dotted" | "lines" | "plain"
  const maxDepth  = tocOptions.maxDepth ?? 3;

  const fontFam   = st.page.fontFamily;
  const bodySize  = st.page.fontSize;
  const textColor = st.page.textColor;
  const accentColor = st.heading.color || st.title.color;

  // TOC container background — slightly tinted
  const tocEntries = headings.filter((h) => !h.isTitle && h.level <= maxDepth);

  if (tocEntries.length === 0) return "";

  // Title bar
  const titleHtml = `<div style="
    font-family:${fontFam};
    font-size:${bodySize + 4}pt;
    font-weight:bold;
    color:${accentColor};
    margin:0 0 10pt 0;
    padding-bottom:6pt;
    border-bottom:2px solid ${accentColor};
    letter-spacing:0.02em;
  ">${esc(title)}</div>`;

  // Build each entry row
  const entryRows = tocEntries.map((h) => {
    const depth   = h.level - 2;   // H2 = depth 0, H3 = depth 1, H4 = depth 2
    const indent  = Math.max(0, depth) * 16;  // 16pt per level
    const isBold  = h.level === 2;
    const fontSize = Math.max(bodySize - 0.5, 9);

    // Extract plain text from inline tokens
    const text = (h.inline || []).map((r) => r.text || "").join("");
    const page = pageMap[h.id] ? String(pageMap[h.id]) : "";

    // Leader styles per TOC style option
    let leaderStyle = "";
    if (style === "dotted") {
      leaderStyle = `flex:1;
        height:0;
        border-bottom:1px dotted ${textColor};
        opacity:0.45;
        margin:0 5pt;
        position:relative;
        top:-3px;
        min-width:20pt;`;
    } else if (style === "lines") {
      leaderStyle = `flex:1;
        height:0;
        border-bottom:1px solid ${textColor};
        opacity:0.18;
        margin:0 5pt;
        position:relative;
        top:-3px;
        min-width:20pt;`;
    } else {
      // plain — just a spacer
      leaderStyle = `flex:1; min-width:8pt;`;
    }

    return `<a href="#${h.id}" style="
      display:flex;
      align-items:baseline;
      margin:${isBold ? "5pt" : "2.5pt"} 0;
      padding-left:${indent}pt;
      font-family:${fontFam};
      font-size:${fontSize}pt;
      color:${textColor};
      text-decoration:none;
    ">
      <span style="
        flex-shrink:0;
        font-weight:${isBold ? "bold" : "normal"};
        white-space:nowrap;
        overflow:hidden;
        text-overflow:ellipsis;
        max-width:75%;
      ">${esc(text)}</span>
      <span style="${leaderStyle}"></span>
      <span style="
        flex-shrink:0;
        font-weight:${isBold ? "bold" : "normal"};
        min-width:16pt;
        text-align:right;
        color:${textColor};
        opacity:${page ? "1" : "0.35"};
      ">${page || "—"}</span>
    </a>`;
  }).join("\n");

  return `<div data-toc="true"${eidAttr} style="
    font-family:${fontFam};
    margin:0 0 18pt 0;
    padding:14pt 16pt;
    background:rgba(128,128,128,0.04);
    border-left:3px solid ${accentColor};
    border-radius:0 4px 4px 0;
    page-break-inside:avoid;
  ">${titleHtml}${entryRows}</div>`;
}


/* ── ::: blocks ── */

/* The blocks inside a column or a panel. They fill it from its very top. */
function nested(blocks, st, opts, width) {
  return blocks.map((b, i) => {
    const html = blockToHtml(b, st, { ...opts, width });
    if (i && i < blocks.length - 1) return html;
    return html.replace(/^(<\w+[^>]*? style="[^"]*)"/, (m, tag) => `${tag};${i ? "" : "margin-top:0;"}${i === blocks.length - 1 ? "margin-bottom:0;" : ""}"`);
  }).join("");
}

function containerHtml(b, st, opts, room, attrs, ov) {
  const accent = accentOf(b, st);
  const paper = paperOf(st);
  const muted = mutedOf(st);
  const pt = st.page.fontSize;
  const inline = (runs) => (runs?.length ? inlineHtml(runs, st, opts.assetBase) : "");
  const box = (style, inner) => `<div${attrs} class="layout-${b.kind}" style="${mergeStyle(`margin:10pt 0;${style}`, ov)}">${inner}</div>`;
  const small = (runs, style = "") => (runs?.length ? `<div style="font-size:${pt - 1.5}pt;line-height:1.4;color:${muted};${style}">${inline(runs)}</div>` : "");
  const row = (cells, last) => `<div style="display:flex;align-items:stretch;gap:9px;${last ? "" : "margin-bottom:9px;"}">${cells}</div>`;
  const cell = (n, gap) => `flex:none;box-sizing:border-box;width:${Math.floor(((room - gap * (n - 1)) / n) * 10) / 10}px;`; // all rows share one width

  switch (b.kind) {
    case "columns": {
      const widths = columnWidths(b.widths, room);
      // panels side by side are equally tall
      const panels = b.columns.every((c) => c.length === 1 && c[0].kind === "panel");
      return box(`display:flex;align-items:${panels ? "stretch" : "flex-start"};gap:${COLUMN_GAP}px;`,
        b.columns.map((c, i) => {
          const html = nested(c, st, opts, widths[i]);
          return `<div style="width:${widths[i]}px;flex:none;min-width:0;">${panels ? html.replace('style="', 'style="height:100%;box-sizing:border-box;') : html}</div>`;
        }).join(""));
    }
    case "steps": {
      const n = perRow(b.cards.length, room);
      const rows = inRows(b.cards, n);
      return box("page-break-inside:avoid;", rows.map((cards, r) => row(cards.map((c) =>
        `<div style="${cell(n, 9)}padding:10px 11px;border-radius:7px;border:1px solid ${mix(accent, paper, 0.16)};background:${mix(accent, paper, 0.045)};">` +
        `<div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;">` +
        (c.number === undefined ? "" : `<span style="flex:none;width:19px;height:19px;line-height:19px;border-radius:50%;background:${accent};color:${onAccent(accent)};font-size:10px;font-weight:bold;text-align:center;">${c.number}</span>`) +
        `<span style="font-weight:bold;line-height:1.25;">${inline(c.title)}</span></div>${small(c.text)}${small(c.small, "opacity:0.85;")}</div>`).join(""), r === rows.length - 1)).join(""));
    }
    case "flow": {
      const n = perRow(b.cards.length, room, 155);
      const rows = inRows(b.cards, n);
      const arrow = `<div style="flex:none;width:14px;display:flex;align-items:center;justify-content:center;color:${muted};font-size:${pt + 5}pt;line-height:1;">›</div>`;
      return box("page-break-inside:avoid;", rows.map((cards, r) => row(cards.map((c, i) =>
        (i ? arrow : "") + `<div style="${cell(n, 32)}padding:10px 13px;border-radius:9px;background:${mix(accent, paper, 0.08)};">` +
        `<div style="font-weight:bold;line-height:1.35;">${c.number === undefined ? "" : `${c.number}. `}${inline(c.title)}</div><div style="line-height:1.4;">${inline(c.text)}</div>${small(c.small)}</div>`).join(""), r === rows.length - 1)).join(""));
    }
    case "figures": {
      const n = perRow(b.cards.length, room, 95);
      const rows = inRows(b.cards, n);
      return box("page-break-inside:avoid;", rows.map((cards, r) => row(cards.map((c) =>
        `<div style="${cell(n, 9)}padding:3px 0;"><div style="font-size:${pt + 7}pt;line-height:1.2;font-weight:bold;color:${accent};">${inline(c.title)}</div>` +
        `<div style="font-weight:bold;line-height:1.35;">${inline(c.text)}</div>${small(c.small)}</div>`).join(""), r === rows.length - 1)).join(""));
    }
    case "panel": {
      const look = b.color ? `background:${mix(b.color, paper, 0.08)};` : `border:1px solid ${st.table.borderColor};`;
      const head = b.title?.length && b.title[0].text
        ? `<div style="margin-bottom:7px;line-height:1.35;"><span style="font-weight:bold;font-size:${pt + 1.5}pt;color:${st.heading.color};">${inline(b.title)}</span>${b.small?.length ? ` <span style="font-size:${pt - 1.5}pt;color:${muted};">${inline(b.small)}</span>` : ""}</div>` : "";
      return box(`padding:12px ${PANEL_PAD}px;border-radius:9px;${look}`, head + b.columns.map((c) => nested(c, st, opts, room - PANEL_PAD * 2 - 2)).join(""));
    }
    default: {
      const size = { lead: pt + 0.5, small: Math.max(7, pt - 2.5), center: pt }[b.kind];
      const text = { ...st, page: { ...st.page, fontSize: size, textColor: muted } };
      return box(`font-size:${size}pt;color:${muted};line-height:1.45;${b.kind === "center" ? "text-align:center;" : ""}${b.kind === "lead" ? "margin:-9pt 0 13pt 0;" : ""}`,
        nested([...(b.title?.[0]?.text ? [{ type: "paragraph", inline: b.title }] : []), ...b.columns.flat()], text, opts, room));
    }
  }
}

export function blockToHtml(block, st, opts = {}, overrides = {}) {
  const eid = block._eid ?? "";
  const eidAttr = eid !== "" ? ` data-eid="${eid}"` : "";
  const ov = overrides[eid] || "";  // extra inline CSS for this specific element

  // the room there is, in px
  const geom = getPageGeometry(st.page);
  const room = opts.width || geom.contentWidth;

  switch (block.type) {
    case "container":
      return containerHtml(block, st, opts, room, eidAttr, ov);
    case "architecture": {
      // a style with its own ground needs no white card on a dark page
      const dark = isDark(st.page.bg) && !LOOKS[lookOf(block.text || "")]?.ground;
      const width = dark ? room - 28 : room;
      return `<div class="mermaid-diagram"${eidAttr} data-arch="${width}x${geom.contentHeight}${block.lenient ? "l" : ""}" data-mermaid="${esc(block.text)}" style="margin:12pt 0;page-break-inside:avoid;break-inside:avoid;${dark ? "background:#ffffff;border-radius:8px;padding:14px;" : ""}"></div>`;
    }
    case "toc": {
      // TOC rendered via buildTocHtml, called from blocksToHtml with heading context
      // This placeholder is replaced by the full TOC in blocksToHtml
      return `<div data-toc-placeholder="true"${eidAttr}></div>`;
    }
    case "heading": {
      const base = headingStyle(block, st);
      const style = mergeStyle(base, ov);
      return `<h${block.level} id="${block.id}"${eidAttr} style="${style}">${inlineHtml(block.inline, st, opts.assetBase)}</h${block.level}>`;
    }
    case "hr":
      return opts.hrPageBreak || block.pageBreak
        ? `<hr class="page-break"${eidAttr} style="border:none;border-top:1px dashed ${st.table.borderColor};margin:14pt 0;" />`
        : `<hr${eidAttr} style="border:none;border-top:1px dashed ${st.table.borderColor};margin:14pt 0;" />`;
    case "mermaid":
      return `<div class="mermaid-diagram"${eidAttr} data-mermaid="${esc(block.text)}" style="text-align:center;margin:14pt 0;min-height:180px;display:flex;justify-content:center;align-items:center;page-break-inside:avoid;break-inside:avoid;"></div>`;
    case "code": {
      const size = codeFontSize(block.text, st.page.fontSize - 1);
      const radius = st.code.borderRadius !== undefined ? `${st.code.borderRadius}px` : "4px";
      const codeBorder = st.code.border ? `border:1px solid ${st.code.borderColor || "#e5e7eb"};` : "";
      const base = `background:${st.code.bg};color:${st.code.color};padding:10pt;border-radius:${radius};${codeBorder}font-family:Consolas,'Courier New',monospace;font-size:${size}pt;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin:8pt 0;`;
      const style = mergeStyle(base, ov);
      // one span per source line, so pagination can split between lines even when they wrap
      const lines = block.text.split("\n").map((l) => `<span style="display:block;min-height:1.45em;">${esc(l)}</span>`).join("");
      return `<pre${eidAttr} style="${style}">${lines}</pre>`;
    }
    case "blockquote": {
      const bqBorderWidth = st.blockquote.borderWidth || 3;
      const bqBg = st.blockquote.bg && st.blockquote.bg !== "transparent"
        ? `background:${st.blockquote.bg};padding:4pt 12pt;`
        : "background:transparent;padding:2pt 0 2pt 12pt;";
      const base = `border-left:${bqBorderWidth}px solid ${st.blockquote.borderColor};margin:10pt 0;${bqBg}color:${st.blockquote.color};${st.blockquote.italic ? "font-style:italic;" : ""}`;
      const style = mergeStyle(base, ov);
      return `<blockquote${eidAttr} style="${style}">${block.lines.map((l) => inlineHtml(l, st, opts.assetBase)).join("<br/>")}</blockquote>`;
    }
    case "table": {
      // `lines: rows` draws only the lines between rows, as printed tables have them
      const lines = st.table.lines === "rows" ? `border:none;border-bottom:1px solid ${st.table.borderColor};` : `border:1px solid ${st.table.borderColor};`;
      const cellPad = "padding:5pt 8pt;";
      const headerAlign = st.table.headerAlign || "left";
      const th = block.headers
        .map((c, ci) => {
          const align = block.alignments?.[ci] || headerAlign;
          return `<th style="${cellPad}background:${st.table.headerBg};color:${st.table.headerColor};${lines}text-align:${align};font-weight:bold;">${inlineHtml(c, st, opts.assetBase)}</th>`;
        })
        .join("");
      const trs = block.rows
        .map((r, ri) => {
          const lifted = block.marked?.includes(ri);
          const bg = lifted ? `background:${mix(accentOf({}, st), paperOf(st), 0.1)};font-weight:bold;` : st.table.striped && ri % 2 === 1 ? `background:${st.table.stripeColor};` : "";
          return `<tr>${r.map((c, ci) => {
            const align = block.alignments?.[ci] || "left";
            const strong = !ci && st.table.boldFirst ? "font-weight:bold;" : "";
            return `<td style="${cellPad}${lines}text-align:${align};${st.table.lines === "rows" ? "vertical-align:top;" : ""}${bg}${strong}">${inlineHtml(c, st, opts.assetBase)}</td>`;
          }).join("")}</tr>`;
        })
        .join("");
      const base = `border-collapse:collapse;width:100%;margin:10pt 0;${baseStyle(st)}`;
      const style = mergeStyle(base, ov);
      return `<table${eidAttr} style="${style}"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table>`;
    }
    case "html":
      return `<div${eidAttr} class="raw-html" style="margin:8pt 0;">${sanitizeHtml(block.raw, opts.assetBase)}</div>`;
    case "list":
      return listHtml(block, st, opts.assetBase, 0, eidAttr, mergeStyle(`margin:8pt 0;padding-left:0;list-style:none;`, ov));
    case "callout": {
      const cfg = ALERT_STYLES[block.alertType] || ALERT_STYLES.note;
      const title = block.alertTitle || "Note";
      const content = block.lines.map((l) => inlineHtml(l, st, opts.assetBase)).join("<br/>");
      const base = `margin:10pt 0;padding:8pt 12pt;background:${cfg.bg};border-left:3.5px solid ${cfg.borderColor};border-radius:0 6px 6px 0;page-break-inside:avoid;`;
      const style = mergeStyle(base, ov);
      return `<div${eidAttr} class="gfm-callout gfm-callout-${block.alertType}" style="${style}">` +
        `<div style="display:flex;align-items:center;font-weight:bold;color:${cfg.color};font-size:${Math.max(st.page.fontSize - 0.5, 9)}pt;margin-bottom:4pt;letter-spacing:0.02em;">` +
        `${cfg.icon}<span>${esc(title)}</span>` +
        `</div>` +
        `<div style="color:${st.page.textColor};font-size:${st.page.fontSize}pt;line-height:${st.page.lineHeight};">${content}</div>` +
        `</div>`;
    }
    case "math": {
      let mathHtml = "";
      try {
        mathHtml = katex.renderToString(block.math || "", { throwOnError: false, displayMode: true });
      } catch {
        mathHtml = `<pre style="font-family:monospace;">${esc(block.math || "")}</pre>`;
      }
      const base = `margin:10pt 0;padding:10pt 14pt;text-align:center;overflow-x:auto;background:rgba(128,128,128,0.03);border:1px solid ${st.table.borderColor};border-radius:6px;page-break-inside:avoid;`;
      const style = mergeStyle(base, ov);
      return `<div${eidAttr} class="math-block" style="${style}">${mathHtml}</div>`;
    }
    case "footnotes": {
      const notesHtml = (block.notes || [])
        .map((n) => {
          return `<li id="fn-${esc(n.id)}" style="margin:4pt 0;font-size:${Math.max(st.page.fontSize - 1.5, 8)}pt;color:${st.page.textColor};opacity:0.85;">` +
            `${inlineHtml(n.runs, st, opts.assetBase)} <a href="#fnref-${esc(n.id)}" style="color:${st.link.color};text-decoration:none;margin-left:4pt;font-weight:bold;" title="Jump back">↩</a>` +
            `</li>`;
        })
        .join("");
      const base = `margin-top:20pt;padding-top:10pt;border-top:1px solid ${st.table.borderColor};page-break-inside:avoid;`;
      const style = mergeStyle(base, ov);
      return `<div${eidAttr} class="footnotes-section" style="${style}">` +
        `<div style="font-size:9pt;font-weight:bold;color:${st.page.textColor};opacity:0.7;margin-bottom:6pt;text-transform:uppercase;letter-spacing:0.04em;">Footnotes</div>` +
        `<ol style="padding-left:16pt;margin:0;">${notesHtml}</ol>` +
        `</div>`;
    }
    default: {
      const base = `margin:0 0 8pt 0;`;
      const style = mergeStyle(base, ov);
      return `<p${eidAttr} style="${style}">${inlineHtml(block.inline, st, opts.assetBase)}</p>`;
    }
  }
}

export function blocksToHtml(blocks, st, opts = {}, overrides = {}) {
  // Collect all heading blocks for TOC generation
  const headings = allBlocks(blocks).filter((b) => b.type === "heading");
  const pageMap  = opts.pageMap  || {};
  const tocOpts  = opts.tocOptions || {};

  // Decide whether to auto-prepend TOC at the top
  const hasTocMarker   = blocks.some((b) => b.type === "toc");
  const insertAtTop    = !hasTocMarker && tocOpts.enabled && tocOpts.insertAtTop;

  let blocksToRender = blocks;
  if (insertAtTop) {
    blocksToRender = [{ type: "toc" }, ...blocks];
  }

  const parts = blocksToRender.map((b, i) => {
    if (b.type === "toc") {
      // Only render if TOC is enabled (either by marker or by panel toggle)
      if (!tocOpts.enabled && !hasTocMarker) return "";
      return buildTocHtml(headings, st, tocOpts, pageMap, ` data-eid="${i}"`);
    }
    return blockToHtml({ ...b, _eid: i }, st, opts, overrides);
  });

  return parts.join("\n");
}
