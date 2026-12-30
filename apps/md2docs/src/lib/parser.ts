import { frontMatterEnd, parseFrontMatter } from "./frontMatter";
/* Markdown → block tokens with inline runs.
   One parser feeds three renderers: HTML preview, .docx export, PDF export. */

import { MarkdownBlock, MarkdownRun } from "../types";
import { colorOf } from "./architecture/parse";
import { withLook } from "./architecture/looks";

/* Inline alternatives, in priority order. Named groups keep this readable. */
const URL_PART = String.raw`(?:[^()\s]|\([^()\s]*\))+`;
const TITLE = String.raw`(?:\s+"[^"]*")?`;
const INLINE_RE = new RegExp(
  [
    String.raw`\\(?<esc>[\\\x60*_{}\[\]()#+\-.!~|<>$])`,
    String.raw`(?<ticks>\x60+)(?<code>[\s\S]*?[^\x60])\k<ticks>(?!\x60)`,
    String.raw`\$(?<math>[^\s$](?:[^$\n]*?[^\s$])?)\$(?!\d)`,
    String.raw`\[\^(?<fn>[\w-]+)\]`,
    String.raw`\[!\[(?<lalt>[^\]]*)\]\((?<lsrc>${URL_PART})${TITLE}\)\]\((?<lhref>${URL_PART})${TITLE}\)`,
    String.raw`!\[(?<alt>[^\]]*)\]\((?<src>${URL_PART})(?:\s+"(?<title>[^"]*)")?\)`,
    String.raw`\[(?<label>(?:[^\[\]]|\[[^\]]*\])+)\]\((?<href>${URL_PART})${TITLE}\)`,
    String.raw`<(?<auto>(?:https?:\/\/|mailto:)[^\s>]+)>`,
    String.raw`(?<br><br\s*\/?>)`,
    String.raw`\*\*\*(?<bi>\S(?:[\s\S]*?\S)?)\*\*\*`,
    String.raw`\*\*(?<b1>\S(?:[\s\S]*?\S)??)\*\*`,
    String.raw`(?<![\p{L}\p{N}_])__(?<b2>\S(?:[\s\S]*?\S)??)__(?![\p{L}\p{N}_])`,
    String.raw`~~(?<del>\S(?:[\s\S]*?\S)??)~~`,
    String.raw`\*(?<i1>[^\s*](?:(?:\*\*[^*]+\*\*|[^*])*?[^\s*])?)\*(?!\*)`,
    String.raw`(?<![\p{L}\p{N}_])_(?<i2>[^\s_](?:[\s\S]*?[^\s_])??)_(?![\p{L}\p{N}_])`,
    String.raw`(?<url>(?<![\w/="'])https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"*_~])`,
  ].join("|"),
  "gu"
);

export function parseInline(text: string, flags: any = {}): MarkdownRun[] {
  const runs: MarkdownRun[] = [];
  const re = new RegExp(INLINE_RE.source, "gu");
  let last = 0;
  let m;
  const plain = (t: string) => {
    if (!t) return;
    const prev: any = runs[runs.length - 1];
    if (prev?.plain) prev.text += t;
    else runs.push({ t: "text", text: t, ...flags, plain: true } as any);
  };
  const link = (label: string, href: string) => {
    for (const r of parseInline(label, flags)) {
      runs.push(r.t === "text" ? { ...r, t: "link", href } : r);
    }
  };
  while ((m = re.exec(text)) !== null) {
    plain(text.slice(last, m.index));
    last = re.lastIndex;
    const g = m.groups as any;
    if (g.esc !== undefined) plain(g.esc);
    else if (g.code !== undefined) {
      const c = /^ .*[^ ].* $/.test(g.code) ? g.code.slice(1, -1) : g.code;
      runs.push({ t: "code", text: c, ...flags });
    } else if (g.math !== undefined) runs.push({ t: "math", math: g.math, text: g.math, ...flags });
    else if (g.fn !== undefined) runs.push({ t: "footnote-ref", footnoteId: g.fn, text: `[${g.fn}]`, ...flags });
    else if (g.lsrc !== undefined) runs.push({ t: "linked-image", text: g.lalt, src: g.lsrc, href: g.lhref, ...flags });
    else if (g.src !== undefined) runs.push({ t: "image", text: g.alt, src: g.src, ...(g.title === "md2arch" ? { diagram: true } : {}), ...flags });
    else if (g.href !== undefined) link(g.label, g.href);
    else if (g.auto !== undefined) runs.push({ t: "link", text: g.auto.replace(/^mailto:/, ""), href: g.auto, ...flags });
    else if (g.url !== undefined) runs.push({ t: "link", text: g.url, href: g.url, ...flags });
    else if (g.br !== undefined) plain("\n");
    else if (g.bi !== undefined) runs.push(...parseInline(g.bi, { ...flags, bold: true, italic: true }));
    else if (g.b1 ?? g.b2) runs.push(...parseInline(g.b1 ?? g.b2, { ...flags, bold: true }));
    else if (g.del !== undefined) runs.push(...parseInline(g.del, { ...flags, strike: true }));
    else runs.push(...parseInline(g.i1 ?? g.i2, { ...flags, italic: true }));
  }
  plain(text.slice(last));
  runs.forEach((r: any) => delete r.plain);
  return runs;
}

export const plainText = (runs: MarkdownRun[] = []) => runs.map((r) => r.text || "").join("");

/* GitHub-style slugs so [link](#some-heading) anchors resolve. */
function slugify(text: string, used: Set<string>) {
  const base = text.toLowerCase().trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-") || "section";
  let slug = base;
  for (let n = 1; used.has(slug); n++) slug = `${base}-${n}`;
  used.add(slug);
  return slug;
}

const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TASK_RE = /^\[([ xX])\]\s+(.*)$/;
const FOOTNOTE_DEF_RE = /^\[\^([a-zA-Z0-9_-]+)\]:\s+(.*)$/;

const HR_RE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const FENCE_RE = /^\\?(`{3,}|~{3,})\s*([^`]*)$/;
const TABLE_SEP_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const isTableStart = (lines: string[], i: number) =>
  lines[i].includes("|") && i + 1 < lines.length && lines[i + 1].includes("-") &&
  (lines[i + 1].includes("|") || /^\s*\|/.test(lines[i])) && TABLE_SEP_RE.test(lines[i + 1]);

/* Split a table row on unescaped pipes; outer pipes are optional. */
const splitRow = (l: string) =>
  l.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, "|"));

// HTML block-level tags that should be passed through verbatim
const BLOCK_HTML_RE = /^<(div|img|table|thead|tbody|tr|td|th|section|article|header|footer|figure|figcaption|details|summary|br|hr|p|ul|ol|li|blockquote|pre|h[1-6]|sub|sup)[\s>\/]/i;

/* ── ::: blocks ::: ── */

const OPEN_RE = /^:{3,}\s*([a-z]+)\s*(.*)$/i;
const CLOSE_RE = /^:{3,}\s*$/;
const LAYOUTS = ["columns", "steps", "flow", "figures", "panel", "lead", "small", "center"];
const ALERTS: Record<string, string> = { note: "note", info: "note", tip: "tip", important: "important", warning: "warning", caution: "caution", danger: "caution" };
const isOpening = (line: string) => {
  const name = line.trim().match(OPEN_RE)?.[1].toLowerCase() || "";
  return LAYOUTS.includes(name) || Object.hasOwn(ALERTS, name);
};

/* The line that closes the block opened at `from`, or -1. Fenced code is passed over. */
function closing(lines: string[], from: number) {
  let depth = 0;
  let fence = "";
  for (let i = from; i < lines.length; i++) {
    const t = lines[i].trim();
    const mark = t.match(/^(`{3,}|~{3,})/)?.[1];
    if (fence) { if (mark && t === mark && mark.startsWith(fence)) fence = ""; continue; }
    if (mark) { fence = mark; continue; }
    if (isOpening(t)) depth++;
    else if (CLOSE_RE.test(t) && --depth === 0) return i;
  }
  return -1;
}

/* Lists inside steps, flow and figures: "**Title** text", and "**$40** Name | small text". */
function cards(body: string[]) {
  const items: Array<{ number?: number; raw: string }> = [];
  for (const line of body) {
    const m = line.match(LIST_RE);
    if (m && m[1].length < 2) items.push({ raw: m[3], ...(/\d/.test(m[2]) && { number: parseInt(m[2], 10) }) });
    else if (items.length && line.trim()) items[items.length - 1].raw += ` ${line.trim()}`;
  }
  return items.map(({ raw, number }) => {
    const [, title = "", rest = raw] = raw.match(/^\*\*(.+?)\*\*:?\s*([\s\S]*)$/) || [];
    const [text, ...small] = rest.split(/\s+\|\s+/);
    return { number, title: parseInline(title), text: parseInline(text), small: parseInline(small.join(" ")) };
  });
}

interface Shared { slugs: Set<string>; firstH1: boolean; footnotes: Array<{ id: string; text: string; runs: MarkdownRun[] }>; diagrams?: string }

/* Every block, also those inside columns and panels. */
export const allBlocks = (blocks: MarkdownBlock[]): MarkdownBlock[] =>
  blocks.flatMap((b) => (b.type === "container" ? [b, ...(b.columns || []).flatMap(allBlocks)] : [b]));

export function parseMarkdown(md: string, shared?: Shared): MarkdownBlock[] {
  const doc: Shared = shared || { slugs: new Set(), firstH1: true, footnotes: [] };
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  const { slugs, footnotes: footnoteDefs } = doc;
  let i = 0;
  let lastWasEmpty = false;

  // YAML front matter is metadata, not document content
  const frontEnd = shared ? -1 : frontMatterEnd(lines);
  if (frontEnd > 0) {
    i = frontEnd + 1;
    doc.diagrams = parseFrontMatter(md).diagrams;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      if (lastWasEmpty) {
        blocks.push({ type: "paragraph", inline: [{ t: "text", text: "" }] });
      }
      lastWasEmpty = true;
      i++;
      continue;
    }
    lastWasEmpty = false;

    if (/^<!--\s*pagebreak\s*-->$/i.test(line.trim())) {
      blocks.push({ type: "hr", pageBreak: true });
      i++;
      continue;
    }

    // HTML comments are invisible
    if (line.trim().startsWith("<!--")) {
      while (i < lines.length && !lines[i].includes("-->")) i++;
      const rest = (lines[i] || "").split("-->").slice(1).join("-->");
      if (rest.trim()) lines[i] = rest; else i++;
      continue;
    }

    // Footnote definition: [^id]: Text
    const fnMatch = line.match(FOOTNOTE_DEF_RE);
    if (fnMatch) {
      const fnId = fnMatch[1];
      const fnLines = [fnMatch[2]];
      i++;
      while (i < lines.length && (lines[i].startsWith("    ") || lines[i].startsWith("\t"))) {
        fnLines.push(lines[i].trim());
        i++;
      }
      footnoteDefs.push({
        id: fnId,
        text: fnLines.join(" "),
        runs: parseInline(fnLines.join(" ")),
      });
      continue;
    }

    // Table of Contents marker: [TOC] or [[toc]]
    if (/^\[\[?[Tt][Oo][Cc]\]?\]$/.test(line.trim())) {
      blocks.push({ type: "toc" });
      i++;
      continue;
    }

    // Math block: $$ ... $$
    if (line.trim().startsWith("$$")) {
      const mathLines: string[] = [];
      const inlineMath = line.trim().slice(2);
      if (inlineMath.endsWith("$$") && inlineMath.length > 2) {
        blocks.push({ type: "math", math: inlineMath.slice(0, -2).trim() });
        i++;
        continue;
      }
      if (inlineMath.length > 0) mathLines.push(inlineMath);
      i++;
      while (i < lines.length && !lines[i].trim().endsWith("$$")) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().endsWith("$$")) {
        const lastPart = lines[i].trim().slice(0, -2);
        if (lastPart.length > 0) mathLines.push(lastPart);
        i++;
      }
      blocks.push({ type: "math", math: mathLines.join("\n").trim() });
      continue;
    }

    // ── raw HTML block ──────────────────────────────────────────────────────
    const trimmed = line.trim();
    if (trimmed.startsWith("<") && (BLOCK_HTML_RE.test(trimmed) || trimmed.startsWith("</"))) {
      const htmlLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^#{1,6}\s/.test(lines[i]) &&
        !lines[i].trim().startsWith("```")
      ) {
        htmlLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "html", raw: htmlLines.join("\n") });
      continue;
    }

    // ::: columns, steps, flow, figures, panel, lead, small, center, and callouts
    const end = isOpening(line) ? closing(lines, i) : -1;
    if (end > 0) {
      const [, word, head] = line.trim().match(OPEN_RE)!;
      const kind = word.toLowerCase();
      const body = lines.slice(i + 1, end);
      i = end + 1;
      if (Object.hasOwn(ALERTS, kind)) {
        const alertType = ALERTS[kind] as "note";
        const text = body.join("\n").trim().split("\n");
        blocks.push({ type: "callout", alertType, alertTitle: head || alertType[0].toUpperCase() + alertType.slice(1), lines: text.map((l) => parseInline(l)) });
        continue;
      }
      const [, title, tint] = head.match(/^(.*?)\s*(?:\[([#\w]+)\])?$/)!;
      const [name, ...small] = title.split(/\s*\|\s*/);
      const block: MarkdownBlock = { type: "container", kind, color: colorOf(tint) };
      if (["steps", "flow", "figures"].includes(kind)) block.cards = cards(body);
      if (!block.cards?.length) {
        delete block.cards;
        const parts: string[][] = [[]];
        let depth = 0;
        for (const l of body) {
          if (isOpening(l)) depth++;
          else if (CLOSE_RE.test(l.trim())) depth--;
          if (kind === "columns" && !depth && /^\+{3,}\s*$/.test(l.trim())) parts.push([]);
          else parts[parts.length - 1].push(l);
        }
        block.columns = parts.map((p) => parseMarkdown(p.join("\n").trim(), doc));
      }
      if (kind === "columns") {
        const share = name.split(":").map(Number);
        block.widths = block.columns!.map((_, n) => (share[n] > 0 ? share[n] : 1));
      } else {
        block.title = parseInline(name);
        block.small = parseInline(small.join(" "));
      }
      blocks.push(block);
      continue;
    }

    // fenced code block
    const fence = line.trim().match(FENCE_RE);
    if (fence) {
      const marker = fence[1];
      const lang = fence[2].trim().split(/\s+/)[0].toLowerCase();
      const indent = line.length - line.trimStart().length;
      const closes = (l: string) => {
        const t = l.trim().replace(/^\\/, "");
        return t.startsWith(marker) && t === marker[0].repeat(t.length);
      };
      const buf = [];
      i++;
      while (i < lines.length && !closes(lines[i])) {
        buf.push(lines[i].replace(new RegExp(`^ {0,${indent}}`), ""));
        i++;
      }
      i++;
      if (lang === "mermaid") {
        blocks.push({ type: "mermaid", text: buf.join("\n") });
      } else if (lang === "architecture" || (lang === "md2arch" && !/^\s*(diagram\s+(erd|sequence)\b|entity\s)/m.test(buf.join("\n")))) {
        // a block of md2arch may hold what only md2arch knows, so what can't be read is left out
        blocks.push({ type: "architecture", text: withLook(buf.join("\n"), doc.diagrams), lenient: lang === "md2arch" });
      } else {
        blocks.push({ type: "code", text: buf.join("\n"), lang });
      }
      continue;
    }

    // heading
    const h = line.match(/^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
    if (h) {
      const level = h[1].length;
      const isTitle = level === 1 && doc.firstH1;
      if (isTitle) doc.firstH1 = false;
      const inline = parseInline(h[2]);
      blocks.push({ type: "heading", level, isTitle, id: slugify(plainText(inline), slugs), inline });
      i++;
      continue;
    }

    // horizontal rule
    if (HR_RE.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // blockquote OR GFM Alert / Callout
    if (line.trim().startsWith(">")) {
      const quoteLinesRaw: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLinesRaw.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }

      // Check for GFM Alert syntax: > [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION]
      const firstLine = quoteLinesRaw[0]?.trim() || "";
      const alertMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s+(.*))?$/i);

      if (alertMatch) {
        const alertType = alertMatch[1].toLowerCase() as "note" | "tip" | "important" | "warning" | "caution";
        const customTitle = alertMatch[2]?.trim() || "";
        const remainingLines = quoteLinesRaw.slice(1);
        const parsedLines = remainingLines.map((l) => parseInline(l));
        blocks.push({
          type: "callout",
          alertType,
          alertTitle: customTitle || (alertType.charAt(0).toUpperCase() + alertType.slice(1)),
          lines: parsedLines.length ? parsedLines : [[]],
        });
        continue;
      }

      const quoteLines = quoteLinesRaw.map((l) => parseInline(l));
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    // table
    if (isTableStart(lines, i)) {
      const headers = splitRow(line).map((c) => parseInline(c));
      const alignments = splitRow(lines[i + 1]).map((col) => {
        const left = col.startsWith(":");
        const right = col.endsWith(":");
        if (left && right) return "center";
        if (right) return "right";
        return left ? "left" : undefined;
      });
      i += 2;
      const rows = [];
      const marked: number[] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        const cells = splitRow(lines[i]);
        // ==first cell== lifts the row out
        const lifted = cells[0]?.match(/^==(.+)==$/);
        if (lifted) { cells[0] = lifted[1]; marked.push(rows.length); }
        rows.push(headers.map((_, c) => parseInline(cells[c] || "")));
        i++;
      }
      blocks.push({ type: "table", headers, rows, alignments, ...(marked.length && { marked }) });
      continue;
    }

    // lists & task lists (any nesting depth)
    if (LIST_RE.test(line)) {
      const root: any = { type: "list", items: [] };
      const stack: Array<{ indent: number; list: any }> = [];
      let lastItem: any = null;

      while (i < lines.length) {
        const m2 = lines[i].match(LIST_RE);
        if (!m2 || HR_RE.test(lines[i])) {
          const next = lines[i];
          if (next.trim() === "") {
            // a blank line only continues the list if another item or indented text follows
            const after = lines[i + 1] || "";
            if (LIST_RE.test(after) || (/^\s{2,}\S/.test(after) && !FENCE_RE.test(after.trim()))) { i++; continue; }
            break;
          }
          if (lastItem && /^\s{2,}\S/.test(next) && !FENCE_RE.test(next.trim())) {
            lastItem.raw += "\n" + next.trim();
            i++;
            continue;
          }
          break;
        }

        const indent = m2[1].replace(/\t/g, "    ").length;
        const ordered = /\d/.test(m2[2]);
        const num = ordered ? parseInt(m2[2], 10) : 1;
        let content = m2[3];
        let checked: boolean | undefined;
        const tm = content.match(TASK_RE);
        if (tm) {
          checked = tm[1].toLowerCase() === "x";
          content = tm[2];
        }

        if (!stack.length) {
          Object.assign(root, { ordered, start: num });
          stack.push({ indent, list: root });
        } else if (indent >= stack[stack.length - 1].indent + 2 && lastItem) {
          lastItem.children = { ordered, start: num, items: [] };
          stack.push({ indent, list: lastItem.children });
        } else {
          while (stack.length > 1 && indent < stack[stack.length - 1].indent) stack.pop();
          // switching between bullets and numbers at the top level starts a new list
          if (stack.length === 1 && ordered !== root.ordered) break;
        }

        lastItem = { raw: content, checked, children: null };
        stack[stack.length - 1].list.items.push(lastItem);
        i++;
      }

      const finish = (list: any) => list.items.forEach((it: any) => {
        it.inline = parseInline(it.raw);
        delete it.raw;
        if (it.children) finish(it.children);
      });
      finish(root);
      blocks.push(root);
      continue;
    }

    // paragraph
    const buf = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^\s*(#{1,6}\s|>|\$\$|```|~~~)/.test(lines[i]) &&
      !LIST_RE.test(lines[i]) &&
      !HR_RE.test(lines[i]) &&
      !isTableStart(lines, i) &&
      !BLOCK_HTML_RE.test(lines[i].trim()) &&
      !FOOTNOTE_DEF_RE.test(lines[i]) &&
      !(isOpening(lines[i]) && closing(lines, i) > 0)
    ) { buf.push(lines[i]); i++; }
    // trailing two spaces / backslash are explicit breaks; newlines are kept either way
    blocks.push({ type: "paragraph", inline: parseInline(buf.map((l) => l.replace(/(\\|\s+)$/, "")).join("\n")) });
  }

  // Append footnotes section at the end if any were defined
  if (!shared && footnoteDefs.length > 0) {
    blocks.push({
      type: "footnotes",
      notes: footnoteDefs,
    });
  }

  return blocks;
}

export function codeFontSize(_text: string, defaultPt: number = 9): number {
  return defaultPt;
}

