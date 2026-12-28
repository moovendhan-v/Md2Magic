import { isEnglish, languagesIn } from "./languages.ts";
import { type Adr, adrOf, type DecisionBlock, decisionOf } from "./decision.ts";
import type { ProductId } from "./products";
import { type Question, type Quiz, quizOf } from "./quiz.ts";

/**
 * A Markdown file taken apart: its topics, and in each the text, the diagrams and the slides.
 *   ```md2arch or ```arch   a diagram, in md2arch's language or in the one md2slides uses
 *   ```md2slides            slides, separated by `---`
 *   ```dbml                 a database
 *   ```openapi              an API, also as ```swagger
 *   ```quiz                 questions for the reader
 *   ```decision             why something is as it is
 */
export type Part =
  | { kind: "text"; md: string }
  /** `md` is a file of its own for md2arch, with the text around the diagram, which says what happens in its steps. */
  | { kind: "diagram"; name: string; md: string; app: "arch" | "slides" }
  | { kind: "slides"; name: string; md: string; titles: string[] }
  /** `md` is DBML. */
  | { kind: "database"; name: string; md: string }
  /** `md` is an OpenAPI file, in YAML or JSON. */
  | { kind: "api"; name: string; md: string }
  | ({ kind: "quiz" } & Quiz)
  | ({ kind: "decision" } & DecisionBlock);
/** What an app draws, and a tour plays. */
export type Shown = Extract<Part, { kind: "diagram" | "slides" }>;
export const isShown = (p: Part): p is Shown => p.kind === "diagram" || p.kind === "slides";
export interface Topic {
  id: string;
  title: string;
  parts: Part[];
  /** As it is written, to see whether it changed. */
  raw: string;
}
export interface Canvas {
  title: string;
  topics: Topic[];
  /** It says that it is a runbook. runbook.ts reads its steps. */
  runbook?: true;
  /** The file is one decision. */
  adr?: Adr;
}

interface Piece { fence?: { language: string; source: string }; lines: string[] }

/** Blocks of code apart from everything else, so that a `#` or `---` in them counts for nothing. */
function pieces(text: string): Piece[] {
  const lines = text.split("\n");
  const out: Piece[] = [];
  let open: string[] | null = null;
  for (let i = 0; i < lines.length; i++) {
    const [, marks, language] = /^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`]*)[^`]*$/.exec(lines[i]) ?? [];
    if (!marks) {
      if (!open) out.push({ lines: (open = []) });
      open.push(lines[i]);
      continue;
    }
    const close = new RegExp(`^ {0,3}${marks[0]}{${marks.length},}[ \\t]*$`);
    let end = i + 1;
    while (end < lines.length && !close.test(lines[end])) end++;
    out.push({ fence: { language: language.toLowerCase(), source: lines.slice(i + 1, end).join("\n") }, lines: lines.slice(i, end + 1) });
    open = null;
    i = end;
  }
  return out;
}

const FRONT = /^\uFEFF?---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/;
/** The lines between two `---` at the top. */
export const frontOf = (text: string) => FRONT.exec(text.replace(/\r\n?/g, "\n"))?.[1] ?? "";
const DATA = /\.(ya?ml|json)$/i;
/** Which app a file is for, by its name and by what it says itself at its beginning, not in an example further down. */
export const appOf = (text: string, file = "page.md"): ProductId => (/\.dbml$/i.test(file) ? "db" : DATA.test(file) ? "api" : /\.arch$/i.test(file) ? "arch" : /^app:[ \t]*["']?md2slides\b/m.test(frontOf(text)) ? "slides" : "docs");
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
/** The same test as in md2arch and md2slides: both have ```arch, in two languages. */
const OF_SLIDES = /=>|\]\s*\||^(?!\s*(?:group|entity)\s)[^"\n]*\{\s*$/m;
/** md2arch saves this picture beside its diagram, for GitHub. */
const PICTURE = /^!\[[^\]]*\]\([^)\s]+ "md2arch"\)[ \t]*$/gm;

export const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]|==/g, "").trim();
const fenced = (language: string, source: string) => {
  const longest = Math.max(2, ...[...source.matchAll(/^ {0,3}(`{3,})/gm)].map((m) => m[1].length));
  const marks = "`".repeat(longest + 1);
  return `${marks}${language}\n${source}\n${marks}\n`;
};

/** What each slide is called; its first heading, or its first words. */
export function slideTitles(deck: string): string[] {
  const slides: string[][] = [[]];
  for (const p of pieces(deck.replace(FRONT, ""))) {
    if (p.fence) slides.at(-1)!.push(...p.lines.map(() => ""));
    else for (const l of p.lines) if (/^---[ \t]*$/.test(l)) slides.push([]); else slides.at(-1)!.push(l);
  }
  return slides.map((lines, i) => {
    const heading = lines.map((l) => HEADING.exec(l)?.[2]).find(Boolean);
    const first = lines.find((l) => /^[\p{L}\p{N}*]/u.test(l) && !/^Notes?:/i.test(l));
    return plain(heading ?? first ?? "").slice(0, 80) || `Slide ${i + 1}`;
  });
}

/** Nobody sees it. It says that a quote is a remark, where no English word does. */
export const REMARK = "\u2063";
/** The lines `@note`, `@summary`, `@audio` and `@down`, which md2arch reads: shown as quotes, or not at all. Code stays as it is. `bare`: without the English words, for a text in another language. */
export const remarks = (text: string, bare = false) => pieces(text).map((p) => (p.fence ? p.lines.join("\n") : remarked(p.lines.join("\n"), bare))).join("\n");
const remarked = (text: string, bare: boolean) =>
  text
    // One in a sentence about comments, as `<!-- this -->`, is not a comment.
    .replace(/(`+)[^`\n]+?\1(?!`)|<!--[\s\S]*?-->/g, (m) => (m.startsWith("<!--") ? "" : m))
    .replace(/^ {0,3}@audio\b.*$/gim, "")
    .replace(/^ {0,3}@down[ \t]+"?([^:"\n]{1,80}?)"?[ \t]*:[ \t]*(\S.*)$/gim, (_, box: string, said: string) => `\n> ${bare ? `${REMARK}**` : "**Down · "}${box}:** ${said}\n`)
    .replace(/^ {0,3}@(note|summary|summari[sz]e)\b(?:[ \t]+(\d{1,3})(?=[ \t]*[:.)]))?[ \t]*[:.)]?[ \t]*(\S.*)$/gim, (_, kind: string, step: string | undefined, said: string) => bare ? `\n> ${REMARK}${step ? `**${step}.** ` : ""}${said}\n` : `\n> **${/^note$/i.test(kind) ? "Note" : "Summary"}${step ? ` · step ${step}` : ""}:** ${said}\n`);

const slug = (title: string, taken: Set<string>) => {
  const base = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "topic";
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
  taken.add(id);
  return id;
};

/** What an API calls itself. */
function apiTitle(text: string) {
  const block = (/^info[ \t]*:[ \t]*(.*(?:\n(?:[ \t]+.*|[ \t]*))*)/m.exec(text) ?? /"info"\s*:\s*(\{[^}]*)/.exec(text))?.[1] ?? "";
  const found = /(?:^|[\s{,])["']?title["']?[ \t]*:[ \t]*(?:"([^"\n]*)"|'([^'\n]*)'|([^\s"'|>][^\n]*))/.exec(block);
  return (found?.[1] ?? found?.[2] ?? found?.[3]?.replace(/\s+#.*$|,\s*["']?\w+["']?\s*:.*$|\s*\}.*$/g, ""))?.trim() || undefined;
}

export function canvasOf(file: { text: string; app: ProductId; path: string }): Canvas {
  const text = file.text.replace(/\r\n?/g, "\n");
  const name = file.path.split("/").pop()!.replace(/\.\w+$/, "");
  if (/\.arch$/i.test(file.path)) return { title: name, topics: [{ id: "diagram", title: name, raw: text, parts: [{ kind: "diagram", app: "arch", name, md: `## ${name}\n\n${fenced("md2arch", text)}` }] }] };
  if (/\.dbml$/i.test(file.path)) return { title: name, topics: [{ id: "database", title: name, raw: text, parts: [{ kind: "database", name, md: text }] }] };
  if (DATA.test(file.path)) {
    const title = apiTitle(text) ?? name;
    return { title, topics: [{ id: "api", title, raw: text, parts: [{ kind: "api", name: title, md: text }] }] };
  }
  const front = FRONT.exec(text)?.[1] ?? "";
  const own = /^title[ \t]*:[ \t]*(["']?)(.+?)\1[ \t]*$/im.exec(front)?.[2];
  if (file.app === "slides") {
    const titles = slideTitles(text);
    const title = own ?? titles[0] ?? name;
    return { title, topics: [{ id: "slides", title, raw: text, parts: [{ kind: "slides", name: title, md: text, titles }] }] };
  }

  const all = pieces(text.replace(FRONT, ""));
  const levels = all.flatMap((p) => (p.fence ? [] : p.lines.flatMap((l) => HEADING.exec(l)?.[1].length ?? [])));
  // The first `#` is the name of the file. Topics are the largest headings after it.
  const titled = levels[0] === 1;
  const rest = titled ? levels.slice(1) : levels;
  const level = rest.length ? Math.min(...rest) : 0;

  const taken = new Set<string>();
  const topics: (Omit<Topic, "raw" | "parts"> & { pieces: Piece[] })[] = [];
  let title = own ?? "";
  const start = (heading: string) => topics.push({ id: slug(heading, taken), title: heading, pieces: [] });
  let first = titled;
  for (const p of all) {
    if (p.fence) {
      if (!topics.length) start("Overview");
      topics.at(-1)!.pieces.push(p);
      continue;
    }
    let lines: string[] = [];
    const flush = () => {
      if (lines.some((l) => l.trim())) {
        if (!topics.length) start("Overview");
        topics.at(-1)!.pieces.push({ lines });
      }
      lines = [];
    };
    for (const l of p.lines) {
      const h = HEADING.exec(l);
      if (h && first && h[1] === "#") {
        flush();
        first = false;
        title ||= plain(h[2]);
      } else if (h && h[1].length === level) {
        flush();
        start(plain(h[2]));
      } else lines.push(l);
    }
    flush();
  }

  // What stands before the first heading has the name of the file, where "Overview" would be the only English word.
  const { own: language } = languagesIn(text);
  const opening = topics[0]?.title === "Overview" && title && language && !isEnglish(language) ? title : "";
  const adr = adrOf(front, ...underHeadings(all));
  return {
    ...(/^runbook[ \t]*:[ \t]*["']?(?:true|yes)\b/im.test(front) && { runbook: true as const }),
    ...(adr && { adr }),
    title: title || name.charAt(0).toUpperCase() + name.slice(1).replace(/[-_]+/g, " "),
    topics: topics.map(({ pieces: ps, ...t }, i) => ({ ...t, title: (i === 0 && opening) || t.title, raw: ps.map((p) => p.lines.join("\n")).join("\n").trim(), parts: partsOf(ps, i === 0 && t.title === "Overview" && title ? title : t.title) })),
  };
}

/** What stands under each heading of any size but the first, and what comes before them. */
function underHeadings(all: Piece[]): [{ title: string; text: string }[], string] {
  const out = [{ title: "", text: "" }];
  for (const l of all.flatMap((p) => (p.fence ? [] : p.lines))) {
    const h = HEADING.exec(l);
    if (h && h[1] !== "#") out.push({ title: plain(h[2]), text: "" });
    else if (!h) out.at(-1)!.text += `${l}\n`;
  }
  return [out.slice(1), out[0].text];
}

function partsOf(ps: Piece[], topic: string): Part[] {
  const parts: Part[] = [];
  const isDiagram = (p?: Piece) => !!p?.fence && ["md2arch", "arch"].includes(p.fence.language);
  /** The nearest heading above names a diagram. */
  let heading = topic;
  const textOf = (p?: Piece) => (p && !p.fence ? p.lines.join("\n") : "");
  ps.forEach((p, i) => {
    if (!p.fence) {
      for (const l of p.lines) heading = plain(HEADING.exec(l)?.[2] ?? "") || heading;
      // Spaces before the first word stay: after code in a list, they say that the text is still in that item.
      const md = textOf(p).replace(PICTURE, "").trimEnd().replace(/^(?:[ \t]*\n)+/, "");
      if (md) addText(md);
    } else if (isDiagram(p)) {
      const { language, source } = p.fence;
      if (language === "arch" && OF_SLIDES.test(source)) parts.push({ kind: "diagram", app: "slides", name: heading, md: fenced("arch", source) });
      else {
        // Text between two diagrams belongs to the one above it.
        const before = isDiagram(ps[i - 2]) ? "" : textOf(ps[i - 1]).replace(/^ {0,3}#+[ \t].*$/gm, "");
        parts.push({ kind: "diagram", app: "arch", name: heading, md: `## ${heading}\n\n${before.trim()}\n\n${fenced("md2arch", source)}\n${textOf(ps[i + 1]).replace(/^ {0,3}#+[ \t][\s\S]*$/m, "")}` });
      }
    } else if (["md2slides", "slides"].includes(p.fence.language)) parts.push({ kind: "slides", name: heading, md: p.fence.source, titles: slideTitles(p.fence.source) });
    else if (p.fence.language === "dbml") parts.push({ kind: "database", name: heading, md: p.fence.source });
    else if (["openapi", "swagger"].includes(p.fence.language)) parts.push({ kind: "api", name: heading, md: p.fence.source });
    else if (p.fence.language === "quiz") parts.push({ kind: "quiz", ...quizOf(p.fence.source) });
    else if (p.fence.language === "decision") parts.push({ kind: "decision", ...decisionOf(p.fence.source) });
    else addText(p.lines.join("\n"));
  });
  function addText(md: string) {
    const last = parts.at(-1);
    if (last?.kind === "text") last.md += `\n\n${md}`;
    else parts.push({ kind: "text", md });
  }
  return parts;
}

/** Where a link in a file leads: to a file here, to anything else in the repository on GitHub, or out. */
export function linkIn(href: string, { repo, file }: { repo: string; file: string }): { file?: string; href: string } {
  if (!href || /^([a-z][a-z\d+.-]*:|\/\/|#)/i.test(href)) return { href };
  const { pathname, hash } = new URL(href, `https://x/${file.split("/").map(encodeURIComponent).join("/")}`);
  const path = decodeURIComponent(pathname.slice(1));
  return { ...((/\.(md|markdown|arch|dbml)$/i.test(path) || /(^|[/._-])(openapi|swagger)\.(ya?ml|json)$/i.test(path)) && { file: path }), href: `https://github.com/${repo}/blob/HEAD${pathname}${hash}` };
}

/** An example of the format, written as code: it has a diagram, slides, a quiz or a decision in it that can be shown. */
export const isSample = (language: string, source: string) => /^(md|markdown)$/i.test(language) && pieces(source).some((p) => p.fence && ["md2arch", "arch", "md2slides", "slides", "dbml", "openapi", "swagger", "quiz", "decision"].includes(p.fence.language));

/** What there is in a file or topic. */
export function countOf(topics: Topic[]) {
  const parts = topics.flatMap((t) => t.parts);
  return {
    docs: parts.filter((p) => p.kind === "text" && remarks(p.md).trim()).length,
    arch: parts.filter((p) => p.kind === "diagram").length,
    db: parts.filter((p) => p.kind === "database").length,
    api: parts.filter((p) => p.kind === "api").length,
    slides: parts.reduce((n, p) => n + (p.kind === "slides" ? p.titles.length : 0), 0),
  };
}

/** The questions of a file, each with the topic it is in. */
export const questionsIn = (topics: Topic[]): (Question & { topic: string })[] => topics.flatMap((t) => t.parts.flatMap((p) => (p.kind === "quiz" ? p.questions.map((q) => ({ ...q, topic: t.id })) : [])));
/** A topic that only asks. A tour has nothing to say about it, and nobody can read there what they did not know. */
export const onlyAsks = (t: Topic) => t.parts.length > 0 && t.parts.every((p) => p.kind === "quiz");

/** A decision with the topic it is in. */
export type Decided = Extract<Part, { kind: "decision" }> & { topic: string };
/** The decisions of a file, in its order. What could not be read has no title, and is only shown in its topic. */
export const decisionsIn = (topics: Topic[]): Decided[] => topics.flatMap((t) => t.parts.flatMap((p) => (p.kind === "decision" && p.decision.title ? [{ ...p, topic: t.id }] : [])));

export type Change = "new" | "changed";
/** What is different from the version before, by topic. */
export function changesOf(now: Canvas, before: Canvas) {
  const was = new Map(before.topics.map((t) => [t.id, t]));
  const changes = new Map<string, Change>();
  for (const t of now.topics) {
    const old = was.get(t.id);
    if (!old) changes.set(t.id, "new");
    else if (old.raw !== t.raw) changes.set(t.id, "changed");
  }
  const still = new Set(now.topics.map((t) => t.id));
  return { changes, removed: before.topics.filter((t) => !still.has(t.id)) };
}
