/* What is written around a block in a note. No lookbehind here: older iPhones could not even load the plugin. */

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([^\s`]*)/;
const HEADING = /^ {0,3}#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
interface Line { text: string; /** Which block of code it is in. */ block?: number; language?: string }

function linesOf(text: string): Line[] {
  let open: { marks: string; block: number } | undefined;
  let blocks = 0;
  return text.replace(/\r\n?/g, "\n").split("\n").map((line) => {
    const [, marks, language] = FENCE.exec(line) ?? [];
    if (open) {
      const { block } = open;
      if (marks?.startsWith(open.marks) && !language) open = undefined;
      return { text: line, block };
    }
    if (!marks) return { text: line };
    open = { marks, block: ++blocks };
    return { text: line, block: blocks, language: (language ?? "").toLowerCase() };
  });
}
const plain = (s: string) => s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]|==/g, "").trim();

export const fenced = (language: string, source: string) => {
  const longest = Math.max(2, ...[...source.matchAll(/^ {0,3}(`{3,})/gm)].map((m) => m[1]?.length ?? 0));
  const marks = "`".repeat(longest + 1);
  return `${marks}${language}\n${source}\n${marks}\n`;
};

/** The heading above the block that begins in this line, and the text right before and after it, which says what happens in the steps of a diagram. */
export function around(text: string, start: number): { heading?: string; before: string; after: string } {
  const lines = linesOf(text);
  const block = lines[start]?.block;
  const before: string[] = [];
  const after: string[] = [];
  let i = start - 1;
  for (let l = lines[i]; l && !l.block && !HEADING.test(l.text); l = lines[--i]) before.unshift(l.text);
  const above = lines.slice(0, start).reverse().find((l) => !l.block && HEADING.test(l.text));
  i = start;
  while (block && lines[i]?.block === block) i++;
  for (let l = lines[i]; l && !l.block && !HEADING.test(l.text); l = lines[++i]) after.push(l.text);
  const heading = above && plain(HEADING.exec(above.text)?.[1] ?? "");
  return { ...(heading && { heading }), before: before.join("\n").trim(), after: after.join("\n").trim() };
}

const NAMES: Record<string, RegExp> = { arch: /^(md2arch|arch)$/, slides: /^(md2slides|slides)$/, db: /^dbml$/ };
/** The line, from 1, of the `part`-th block that this app draws. */
export function lineOfPart(text: string, app: string, part: number): number {
  let left = part;
  const at = linesOf(text).findIndex((l) => l.language !== undefined && NAMES[app]?.test(l.language) && left-- === 0);
  return at + 1 || 1;
}

/** Whether a file describes an API. */
export const isApi = (text: string) => /^\s*["']?(openapi|swagger)["']?\s*:\s*["']?[23]/m.test(text.slice(0, 20_000));
