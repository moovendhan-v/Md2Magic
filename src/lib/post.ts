import { frontOf, numberIn } from "./doc.ts";

/**
 * Makes a file of images from an article, without an AI. It takes sentences that are in the article and adds none of its
 * own: headings become parts, and lists, tables, code and quotes stay what they are. What is cut ends with `…`.
 */
export type Aim = "infographic" | "carousel";
const SKIP = /^(table of contents|contents|references|sources|further reading|related( posts| articles)?|comments?|footnotes|share( this)?|about the author|tags|subscribe.*)$/i;
const MOST = 11;
/** A share, a factor or money: worth a part of its own. */
const BIG = /\d[\d.,]*\s?(?:%|percent\b|x\b|times\b)|[$€£₹]\s?\d/i;

const clean = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[\^?\d+\]/g, "").replace(/<[^>]+>/g, " ").replace(/(\*\*|__|==|~~|`)/g, "").replace(/(^|\s)[*_](\S(?:.*?\S)?)[*_](?=\W|$)/g, "$1$2").replace(/\s+/g, " ").trim();
/** A line of text that is not read as a heading, a list or a command. */
const safe = (s: string) => s.replace(/^(?:[#>|@*+-]+\s*|\d+[.)]\s+)+/, "");
export function sentences(s: string): string[] {
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(s)) {
    // "e.g. this" is not two sentences.
    if (out.length && /\b(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr|no|approx)\.\s*$/i.test(out.at(-1)!)) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out.map((x) => x.trim()).filter(Boolean);
}
export function shorten(s: string, most: number): string {
  if (s.length <= most) return s;
  const cut = s.slice(0, most);
  const at = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf("; "), cut.lastIndexOf(" – "), cut.lastIndexOf(" — "));
  return `${(at > most * 0.55 ? cut.slice(0, at) : cut.slice(0, Math.max(cut.lastIndexOf(" "), most * 0.6))).replace(/[\s,;:–—.-]+$/, "")}…`;
}
/** A point without the full stop that a heading doesn't have either. */
const point = (s: string, most: number) => shorten(sentences(s)[0] ?? s, most).replace(/(?<!\.)\.$/, "");
const itemOf = (raw: string) => {
  const box = /^\[[ xX]\]\s+/.exec(raw)?.[0] ?? "";
  const rest = raw.slice(box.length);
  const m = /^(?:\*\*|__)(.+?)(?:\*\*|__)\s*[:.–—-]?\s*(.*)$/.exec(rest) ?? /^([^:.]{2,40}):\s+(.+)$/.exec(rest);
  const [title, text] = m ? [clean(m[1]).replace(/[:.]$/, ""), clean(m[2])] : [clean(rest), ""];
  return title && `${box}${text ? `${title.replaceAll(":", " –").slice(0, 48)}: ${point(text, 90)}` : safe(point(title, 92))}`;
};

interface Part { title: string; words: string[]; blocks: { kind: "list" | "table" | "code" | "quote"; md: string }[]; from: number }
function partsIn(text: string): Part[] {
  const parts: Part[] = [];
  let part: Part = { title: "", words: [], blocks: [], from: 0 };
  parts.push(part);
  const lines = text.split("\n");
  const marked = lines.some((l) => /^#{1,6}\s+\S/.test(l));
  const open = (title: string, from: number) => parts.push((part = { title: clean(title), words: [], blocks: [], from }));
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)(.*)$/.exec(line);
    if (fence) {
      const inside: string[] = [];
      const end = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}[ \\t]*$`);
      while (++i < lines.length && !end.test(lines[i])) inside.push(lines[i]);
      const own = /^md2(arch|slides)$/.test(fence[2]);
      if (own || (!/^(mermaid|plantuml|math)$/.test(fence[2]) && inside.some((l) => l.trim()) && inside.length <= 18 && Math.max(...inside.map((l) => l.length)) <= 76)) part.blocks.push({ kind: "code", md: `${fence[1]}${fence[2]}${fence[3]}\n${inside.join("\n")}\n${fence[1]}` });
      continue;
    }
    const s = line.trim();
    const head = /^(#{1,6})\s+(.+?)\s*#*$/.exec(s);
    if (head) { open(head[2], i); continue; }
    // `Heading` with a line of `===` or `---` below it.
    if (s && /^(={3,}|-{3,})$/.test(lines[i + 1]?.trim() ?? "") && !/^[|>*+-]/.test(s)) { open(s, i); i++; continue; }
    if (!s || /^(-{3,}|\*{3,}|_{3,})$/.test(s) || /^<!--.*-->$/.test(s)) continue;
    // Text without marks: a short line on its own, without a full stop, is a heading.
    if (!marked && s.length < 90 && !/[.!:,;…]$/.test(s) && !/^([-*+•]|\d+[.)]|>|\|)/.test(s) && !lines[i - 1]?.trim() && !lines[i + 1]?.trim()) { open(s, i); continue; }
    if (/^\|.*\|$/.test(s)) {
      const rows = [s];
      while (/^\|.*\|$/.test(lines[i + 1]?.trim() ?? "")) rows.push(lines[++i].trim());
      const cols = rows[0].split("|").length - 2;
      if (rows.length > 2 && rows.length <= 10 && cols <= 4) part.blocks.push({ kind: "table", md: rows.map((r) => (/^\|[\s:|-]+\|$/.test(r) ? r : `| ${r.slice(1, -1).split("|").map((x) => shorten(clean(x), 60)).join(" | ")} |`)).join("\n") });
      continue;
    }
    if (s.startsWith(">")) {
      const said = [s];
      while (lines[i + 1]?.trim().startsWith(">")) said.push(lines[++i].trim());
      const words = said.map((l) => l.replace(/^>\s?/, "")).filter((l) => !/^\[!\w+\]/.test(l));
      const by = /^\s*(?:—|--|-)\s*(.+)$/.exec(words.at(-1) ?? "");
      const quote = shorten(clean((by ? words.slice(0, -1) : words).join(" ")), 170);
      if (quote) part.blocks.push({ kind: "quote", md: `> ${quote}${by ? `\n> — ${clean(by[1])}` : ""}` });
      continue;
    }
    const item = /^(?:[-*+•]|(\d+)[.)])\s+(.+)$/.exec(s);
    if (item) {
      const items = [item[2]];
      const ordered = !!item[1];
      for (;;) {
        let k = i + 1;
        while (k < lines.length && !lines[k].trim()) k++;
        const more = /^(\s*)(?:[-*+•]|\d+[.)])\s+(.+)$/.exec(lines[k] ?? "");
        if (more) { if (more[1].length < 2) items.push(more[2]); i = k; continue; }
        // The rest of an item on its next line.
        if (k === i + 1 && /^\s+\S/.test(lines[k] ?? "")) { items[items.length - 1] += ` ${lines[k].trim()}`; i = k; continue; }
        break;
      }
      const all = items.map(itemOf).filter(Boolean);
      if (all.length > 1) part.blocks.push({ kind: "list", md: all.slice(0, ordered ? 7 : 6).map((x, n) => (ordered ? `${n + 1}. ${x}` : `- ${x}`)).join("\n") });
      else if (all[0]) part.words.push(clean(items[0]));
      continue;
    }
    let words = s;
    while (lines[i + 1]?.trim() && !/^\s*([#>|`~]|[-*+•]\s|\d+[.)]\s)/.test(lines[i + 1])) words += ` ${lines[++i].trim()}`;
    if (clean(words)) part.words.push(clean(words));
  }
  return parts.filter((p) => p.title || p.words.length || p.blocks.length);
}

/** `cut`: how many parts of the article had no room. */
export function fromPost(source: string, aim: Aim): { md: string; cut: number } {
  const [front, body] = frontOf(source.replace(/\r\n?/g, "\n").trim());
  const all = partsIn(body).filter((p) => !SKIP.test(p.title));
  if (!all.length) return { md: "", cut: 0 };
  const [first, ...rest] = all;
  const title = clean(front.title ?? "") || first.title || point(first.words.shift() ?? "", 80) || "What it says";
  // A heading that only says the title again is no part of its own.
  const intro = sentences(first.words[0] ?? clean(front.description ?? ""))[0];
  const begun: Part = { ...first, title: "", words: first.words.slice(1) };
  const out: string[] = [];
  let numbers = 0;
  for (const p of [...(begun.blocks.length ? [begun] : []), ...rest]) {
    if (!p.words.length && !p.blocks.length) continue;
    const head = p.title ? `## ${shorten(p.title, 80)}` : "---";
    const said = p.words.flatMap(sentences);
    const stat = numbers < 2 ? said.find((s) => s.length < 130 && BIG.test(s)) : undefined;
    const value = stat && /(?:[$€£₹]\s?)?\d[\d.,]*\d?\s?(?:%|percent\b|x\b|times\b|[kKmMbB]\b)?/i.exec(stat.slice(Math.max(0, stat.search(BIG))))?.[0].trim();
    const large = !!value && value.length < 13 && numberIn(value);
    const main = p.blocks.find((b) => b.kind !== "quote") ?? p.blocks[0];
    // An image shows one thing, so what else is in this part gets its own.
    if (main) out.push(`${head}\n\n${main.md}`, ...p.blocks.filter((b) => b !== main && b.kind !== "quote").slice(0, 2).map((b) => `---\n\n${b.md}`));
    else {
      const points = p.words.filter((w) => !(large && sentences(w)[0] === stat)).map((w) => safe(point(w, 92))).filter((w) => w.length > 12);
      out.push(`${head}\n\n${points.length > 1 ? points.slice(0, 4).map((x) => `- ${x.replace(/:\s/g, " – ")}`).join("\n") : safe(shorten(said.slice(0, 2).join(" "), 190))}`);
    }
    if (large && !(said.length === 1 && !main)) { out.push(`---\n\n**${value.replace(/\s?percent/i, "%")}** ${stat}`); numbers++; }
    const quote = main?.kind !== "quote" && p.blocks.find((b) => b.kind === "quote");
    if (quote) out.push(`---\n\n${quote.md}`);
  }
  const kept = out.slice(0, aim === "carousel" ? 9 : MOST);
  const about = rest.filter((p) => p.title).slice(0, 8).map((p) => `→ ${p.title}`).join("\n");
  const look = aim === "carousel" ? "sizes: carousel, instagram" : "sizes: infographic";
  return {
    cut: out.length - kept.length,
    md: `---\napp: md2image\nversion: 1\ntitle: ${title.replace(/^["']|["']$/g, "")}\n${look}\ntheme: light\naccent: "#2563eb"\nbackground: ${aim === "carousel" ? "glow" : "plain"}\n---\n\n# ${shorten(title, 100)}\n${intro ? `\n${safe(shorten(intro, 150))}\n` : ""}\n${kept.join("\n\n")}\n\n\`\`\`caption\n${[title, intro, about].filter(Boolean).join("\n\n")}\n\`\`\`\n`,
  };
}

/** What was copied from a website, as Markdown. The page is only read: nothing in it runs or is loaded. */
export function fromHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,noscript,svg,nav,footer,aside,form,button,iframe,figcaption,[hidden],[aria-hidden=true]").forEach((x) => x.remove());
  const line = (el: Node): string => [...el.childNodes].map((n) => {
    if (n.nodeType === 3) return n.textContent!.replace(/\s+/g, " ");
    if (!(n instanceof Element)) return "";
    const s = line(n);
    return n.localName === "br" ? " " : /^(b|strong)$/.test(n.localName) && s.trim() ? `**${s.trim()}**${/\s$/.test(s) ? " " : ""}` : n.localName === "code" && s.trim() ? `\`${s.trim()}\`` : s;
  }).join("");
  const out: string[] = [];
  const walk = (el: Element) => {
    let loose = "";
    const flush = () => { if (loose.trim()) out.push(loose.trim()); loose = ""; };
    for (const n of el.childNodes) {
      if (!(n instanceof Element)) { if (n.nodeType === 3) loose += n.textContent!.replace(/\s+/g, " "); continue; }
      const tag = n.localName;
      const h = /^h([1-6])$/.exec(tag);
      if (/^(a|b|strong|em|i|span|code|small|mark|sup|sub|u|s|time|abbr|br)$/.test(tag) && !n.querySelector("p,div,h1,h2,h3,h4,ul,ol,pre,table")) { loose += line({ childNodes: [n] } as unknown as Node); continue; }
      flush();
      if (h) out.push(`${"#".repeat(Number(h[1]))} ${line(n).replace(/\*\*/g, "").trim()}`);
      else if (tag === "p") out.push(line(n).trim());
      else if (tag === "ul" || tag === "ol") out.push([...n.children].filter((x) => x.localName === "li").map((li, i) => {
        const own = li.cloneNode(true) as Element;
        own.querySelectorAll("ul,ol").forEach((x) => x.remove());
        return `${tag === "ol" ? `${i + 1}.` : "-"} ${line(own).trim()}`;
      }).join("\n"));
      else if (tag === "pre") out.push(`\`\`\`${/language-([\w+#-]+)/.exec(`${n.className} ${n.querySelector("code")?.className ?? ""}`)?.[1] ?? "text"}\n${n.textContent!.replace(/\n+$/, "")}\n\`\`\``);
      else if (tag === "blockquote") out.push(line(n).trim().split("\n").map((l) => `> ${l}`).join("\n"));
      else if (tag === "table") {
        const rows = [...n.querySelectorAll("tr")].map((r) => `| ${[...r.children].map((x) => line(x).trim().replaceAll("|", "/")).join(" | ")} |`);
        if (rows.length > 1) out.push([rows[0], rows[0].replace(/[^|]+/g, " --- "), ...rows.slice(1)].join("\n"));
      } else walk(n);
    }
    flush();
  };
  walk(doc.querySelector("article") ?? doc.querySelector("main") ?? doc.body);
  return out.filter((s) => s.trim()).join("\n\n");
}
