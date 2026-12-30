import { plain } from "./canvas";
import { DOC_GROUPS, DOC_ORDER } from "./doc-order";

const FILES = import.meta.glob<string>(["../../../../docs/*.md", "!../../../../docs/monorepo.md"], { query: "?raw", import: "default", eager: true });

export interface Doc {
  id: string;
  title: string;
  /** Without the title. */
  text: string;
  /** The file as it is written. */
  raw: string;
  sections: { id: string; title: string }[];
}

export const idOf = (heading: string) => heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

function read(id: string): Doc {
  const raw = FILES[`../../../../docs/${id}.md`];
  const [, title, text] = /^# (.+)\n([\s\S]*)$/.exec(raw)!;
  return { id, title, text, raw, sections: headings(text).map((h) => ({ id: idOf(h), title: h })) };
}

/** The `##` headings, but not those in blocks of code. */
function headings(text: string) {
  let fence = "";
  return text.split("\n").flatMap((l) => {
    const marks = /^(`{3,})/.exec(l)?.[1];
    if (marks) fence = !fence ? marks : marks.length >= fence.length && l.trim() === marks ? "" : fence;
    return !fence && !marks && l.startsWith("## ") ? [plain(l.slice(3))] : [];
  });
}

export const DOCS = DOC_ORDER.map(read);
export const GROUPS = DOC_GROUPS.map(([name, pages]) => ({ name, docs: pages.map((id) => DOCS.find((d) => d.id === id)!) }));

export interface Found { doc: Doc; section?: { id: string; title: string }; text: string }

/** Sections in which every word stands, titles first. */
export function search(query: string): Found[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const found: (Found & { rank: number })[] = [];
  for (const doc of DOCS) {
    const names = new Set(doc.sections.map((s) => `## ${s.title}`));
    let section: Found["section"];
    let lines: string[] = [];
    const end = () => {
      const body = plain(lines.filter((l) => !/^(`{3,}|\|[\s:|-]+\|$)/.test(l)).join(" ").replace(/\s*\|\s*/g, " "));
      const title = section?.title ?? doc.title;
      if (words.every((w) => `${doc.title} ${title} ${body}`.toLowerCase().includes(w))) {
        const at = Math.max(0, Math.min(...words.map((w) => body.toLowerCase().indexOf(w)).filter((i) => i >= 0), body.length));
        const from = at < 40 || at === body.length ? 0 : body.indexOf(" ", at - 40) + 1;
        found.push({ doc, section, text: `${from ? "… " : ""}${body.slice(from, from + 110)}`, rank: words.every((w) => title.toLowerCase().includes(w)) ? 0 : 1 });
      }
      lines = [];
    };
    for (const l of doc.text.split("\n")) {
      if (names.has(`## ${plain(l.slice(3))}`) && l.startsWith("## ")) {
        end();
        section = doc.sections.find((s) => s.title === plain(l.slice(3)));
      } else lines.push(l);
    }
    end();
  }
  return found.sort((a, b) => a.rank - b.rank).slice(0, 12);
}
