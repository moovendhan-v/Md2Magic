import type { Block, Deck } from "@/engine/types";
import { assetCandidates, isRepoImage, relativeRef } from "./assets";
import { partAt, partsIn, pictureName } from "./parts";

/**
 * A part of another file on a slide: `![](notes.md#checkout)`, alone on its line. The slide shows what is there now.
 * It is put into the text before the deck is read, so everything after that works as if it was written here.
 */
export interface PartLink {
  /** The line in the text. */
  line: number;
  ref: string;
  /** The part, or nothing for the first one. */
  at: string;
  /** `{w=60}`, for a picture. */
  args?: string;
}
const LINK = /^\s*!\[[^\]]*\]\(\s*<?([^)>#?]+\.(?:md|markdown))(?:#([^)>\s]*))?>?\s*\)(\{[^}]*\})?\s*$/i;
const decoded = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** The links of a deck. Code that shows how to write one is no link. */
export function partLinks(md: string): PartLink[] {
  const out: PartLink[] = [];
  let end: RegExp | null = null;
  md.split("\n").forEach((l, line) => {
    const f = /^ {0,3}(`{3,}|~{3,})/.exec(l)?.[1];
    if (end) {
      if (end.test(l)) end = null;
    } else if (f) end = new RegExp(`^ {0,3}${f[0]}{${f.length},}[ \\t]*$`);
    else {
      const m = LINK.exec(l);
      if (m && !/^[a-z][\w+.-]*:/i.test(m[1])) out.push({ line, ref: m[1].trim(), at: decoded(m[2] ?? ""), ...(m[3] && { args: m[3] }) });
    }
  });
  return out;
}
/** Where the file of a link can be. */
export const linkCandidates = (deckPath: string, link: Pick<PartLink, "ref">) => assetCandidates(deckPath, link.ref);
/** The way from a deck to another file, as it is written in a link. */
export const writtenRef = (deckPath: string, target: string) => encodeURI(relativeRef(deckPath, target)).replace(/[()#?;]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export interface Files {
  /** The text of a file, null when it isn't there, undefined while it loads. */
  read: (candidates: string[]) => { path: string; text: string } | null | undefined;
  /** All files of the repository, if they are known. */
  paths?: readonly string[];
}

/** Pictures and data in a part are named from the place of its own file. In the deck they are named from there. */
function moved(md: string, from: string, deckPath: string, paths?: readonly string[]): string {
  const to = (ref: string) => {
    const all = assetCandidates(from, ref);
    return writtenRef(deckPath, all.find((p) => paths?.includes(p)) ?? all[0]);
  };
  const image = (whole: string, before: string, ref: string) => (isRepoImage(ref) ? before + to(ref) : whole);
  let gallery = false;
  let end: RegExp | null = null;
  return md
    .split("\n")
    .map((l) => {
      const f = /^ {0,3}(`{3,}|~{3,})/.exec(l)?.[1];
      if (end) {
        if (end.test(l)) end = null;
        return l;
      }
      if (f) {
        end = new RegExp(`^ {0,3}${f[0]}{${f.length},}[ \\t]*$`);
        return l;
      }
      if (/^\s*:::/.test(l)) gallery = /^\s*:::\s*(gallery|cards)\b/.test(l);
      if (gallery) l = l.replace(/^(\s*[-*]\s+)([^\s|]+)(?=\s*(?:\||$))/, image);
      return l
        .replace(/(!\[[^\]]*\]\(\s*<?)([^)>]+?)(?=>?\s*\))/g, image)
        .replace(/<!--.*?-->/g, (c) => c.replace(/(\b(?:image|bg):\s*)([^\s;]+)/g, image))
        .replace(/^(\s*:::csv\b.*?\bfile=)(\S+)/, (whole, before: string, ref: string) => (/^[a-z][\w+.-]*:/i.test(ref) ? whole : before + to(ref.replace(/^@\//, "/"))));
    })
    .join("\n");
}

/** A part can show parts of further files. A file that shows itself comes to an end. */
const DEEP = 3;

export interface Filled {
  md: string;
  /** For each line of the new text: the line of the deck it stands for, and the file it comes from. */
  lines: { line: number; from?: string }[];
  problems: { line: number; msg: string }[];
  /** Every file that is looked for, by where it can be. */
  wanted: string[][];
}

/** Puts what the other files have in the place of the links. What can't be read says so on the slide. */
export function fillLinks(md: string, deckPath: string, files: Files, depth = 0): Filled {
  const out: string[] = [];
  const lines: Filled["lines"] = [];
  const problems: Filled["problems"] = [];
  const wanted: string[][] = [];
  const links = new Map((/\.(md|markdown)\b/i.test(md) ? partLinks(md) : []).map((l) => [l.line, l]));

  const shown = (link: PartLink): string => {
    const name = decoded(link.ref);
    const candidates = linkCandidates(deckPath, link);
    wanted.push(candidates);
    const file = files.read(candidates);
    if (file === undefined) return `> [!NOTE] Reading ${name}`;
    if (!file) throw new Error(`There is no file ${name}, or it can't be read here.`);
    const part = partAt(partsIn(file.text, file.path), link.at);
    if (!part) throw new Error(link.at ? `${name} has nothing with the name “${link.at}”.` : `There is nothing to show in ${name}.`);
    if (part.md) {
      if (depth >= DEEP) return moved(part.md, file.path, deckPath, files.paths);
      const own = fillLinks(part.md, file.path, files, depth + 1);
      wanted.push(...own.wanted);
      if (own.problems.length) problems.push({ line: link.line, msg: own.problems[0].msg });
      return moved(own.md, file.path, deckPath, files.paths);
    }
    const picture = pictureName(file.path, part);
    if (files.paths && !files.paths.includes(picture)) throw new Error(`The diagram “${part.name}” of ${name} has no picture yet. Open the file in md2arch and save it with pictures.`);
    return `![${part.name.replace(/[[\]]/g, "")}](${writtenRef(deckPath, picture)})${link.args ?? "{fit=contain}"}`;
  };

  md.split("\n").forEach((l, line) => {
    const link = links.get(line);
    if (!link) {
      out.push(l);
      lines.push({ line });
      return;
    }
    let text: string;
    try {
      text = shown(link);
    } catch (e) {
      const { message } = e as Error;
      problems.push({ line, msg: message });
      text = `> [!WARNING] ${message}`;
    }
    // Apart from what is around it, or two lists would become one.
    for (const t of ["", ...text.split("\n"), ""]) {
      out.push(t);
      lines.push({ line, from: decoded(link.ref) });
    }
  });
  return { md: out.join("\n"), lines, problems, wanted };
}

/** A deck read from the new text, with every line as it is in the deck itself. What comes from elsewhere is marked. */
export function relink(deck: Deck, { lines, problems }: Filled): Deck {
  const at = (line: number) => lines[Math.min(line, lines.length - 1)] ?? { line };
  return {
    ...deck,
    problems: [...deck.problems.map((p) => ({ ...p, line: at(p.line).line })), ...problems.map((p) => ({ ...p, sev: "error" as const }))],
    slides: deck.slides.map((s) => {
      const title = s.titleLine >= 0 ? at(s.titleLine) : undefined;
      const groups = s.groups.map((g) =>
        g.map((b): Block => {
          const { line, from } = at(b.line);
          return { ...b, line, ...(from && { linked: from }) };
        }),
      );
      const blocks = groups.flat();
      // Nothing on it is the deck's own.
      const from = title ? title.from : !s.kicker && !s.body && blocks.length && blocks.every((b) => b.linked) ? blocks[0].linked : undefined;
      return { ...s, groups, startLine: at(s.startLine).line, titleLine: title?.line ?? s.titleLine, ...(from && { imported: from, linked: true }) };
    }),
  };
}
