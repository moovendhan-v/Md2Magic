import { imagesIn, type Ref, type Scene } from "./film.ts";
import type { Part } from "./parts.ts";

/**
 * A scene that is in another file: `![](deck.md#3)` is the third slide of `deck.md`, `![](notes.md#checkout)` what is
 * below the heading “Checkout”, and `![](notes.md#diagram-2)` its second diagram. The film shows it as it is there now.
 */
const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]+/gu, "").trim().replace(/\s+/g, "-");
export function partAt(parts: Part[], at: string): Part | undefined {
  if (!at) return parts[0];
  const slides = parts.filter((p) => p.kind === "slide");
  if (/^\d+$/.test(at)) return (slides.length ? slides : parts)[Number(at) - 1];
  const [, kind, n] = /^([a-z]+)-(\d+)$/.exec(at) ?? [];
  return parts.find((p) => slug(p.name) === at.toLowerCase()) ?? parts.filter((p) => p.kind === kind)[Number(n) - 1];
}
/** The name of a part in a link. By its heading, so that it is still right when others are put before it. */
export function addressOf(parts: Part[], part: Part): string {
  const name = slug(part.name);
  if (name && !/^\d+$/.test(name) && !/^[a-z]+-\d+$/.test(name) && parts.filter((p) => slug(p.name) === name).length === 1) return name;
  const n = parts.filter((p) => p.kind === part.kind).indexOf(part) + 1;
  return part.kind === "slide" ? String(n) : `${part.kind}-${n}`;
}
/** `../a/b.md` as seen from the folder of `from`. Null if it leaves the repository. */
export function pathFrom(from: string, to: string): string | null {
  const out = from.split("/").slice(0, -1);
  for (const p of to.replace(/^\//, () => { out.length = 0; return ""; }).split("/")) {
    if (p === "..") { if (!out.length) return null; out.pop(); } else if (p && p !== ".") out.push(p);
  }
  return out.join("/");
}
/** The way from one file to another, as GitHub also understands it. */
export function linkTo(from: string, to: string): string {
  const [a, b] = [from.split("/").slice(0, -1), to.split("/")];
  while (a.length && b.length > 1 && a[0] === b[0]) { a.shift(); b.shift(); }
  return [...a.map(() => ".."), ...b].join("/");
}
/** A slide has a heading of its own, so it gets the whole picture. */
const headOf = (part: Part) => (part.kind === "slide" ? "---" : `## ${part.name}`);
export const shownAs = (part: Part) => (part.kind === "slide" ? part.text.replace(/^## .*\n+/, "") : part.text);
/** The scene that a part becomes when it is linked, and not copied. What the voice says is a copy, to be changed. */
export function linked(part: Part, link: string): string {
  const say = part.text.split("\n").filter((l) => l.startsWith("@say ")).at(-1);
  return `${headOf(part)}\n\n![](${link})${say ? `\n\n${say}` : ""}`;
}

/** Puts what the other files say into the scenes. `read` gives the parts of a file. */
export async function fillRefs(scenes: Scene[], read: (path: string) => Promise<Part[]>, turn: (text: string) => Scene, picture: (path: string, src: string) => string): Promise<{ scenes: Scene[]; problems: Map<number, string> }> {
  const problems = new Map<number, string>();
  const all = await Promise.all(scenes.map(async (s) => {
    if (!s.ref || s.ref.got) return s;
    const { path, part: at, line } = s.ref;
    try {
      const part = partAt(await read(path), at);
      if (!part) throw new Error(at ? `${path} has nothing with the name “${at}”.` : `There is nothing to show in ${path}.`);
      const { items, ordered, columns, quote, table, code, block, media } = turn(part.text);
      const ref: Ref = { ...s.ref, got: true };
      return {
        ...s, ref, items, ordered, ...(columns && { columns }), ...(quote && { quote }), ...(table && { table }), ...(code && { code: { ...code, line } }), ...(media && { media: { ...media, line, src: ELSEWHERE.test(media.src) ? media.src : picture(path, media.src) } }),
        ...(block && { block: { ...block, line, md: block.app === "slides" ? picturesTo(block.md, (src) => picture(path, src)) : block.md } }),
      };
    } catch (e) {
      problems.set(s.id, e instanceof Error ? e.message : String(e));
      return s;
    }
  }));
  return { scenes: all, problems };
}
const ELSEWHERE = /^(https?:|data:|repo:|\/\/)/i;
/** Pictures in a slide are named from the place of their own file. */
export function picturesTo(md: string, to: (src: string) => string): string {
  for (const i of imagesIn(md).reverse()) if (i.src && !ELSEWHERE.test(i.src)) md = md.slice(0, i.from) + to(i.src) + md.slice(i.to);
  return md;
}
