import type { FileApp, ProductId } from "./config.js";

/** A file of a repository that one of the products can open. */
export interface FileEntry {
  path: string;
  title: string;
  app: FileApp;
  /** The file says itself which app it is for, with `app: md2slides` in its front matter. */
  tagged: boolean;
  /** What md2arch drew of each page, saved beside the file. */
  pictures?: Picture[];
  /** How a document or deck begins, for its thumbnail. */
  excerpt?: string;
}

export interface Picture {
  path: string;
  name: string;
  sha: string;
}

export interface Entry {
  path: string;
  sha: string;
  size: number;
}

const APPS: Record<string, ProductId> = { md2docs: "docs", md2slides: "slides", md2arch: "arch" };
const OTHERS = /(^|\/)(\.[^/]+|node_modules|vendor|dist|build)\//;

export const isOurs = (path: string) => /\.(md|markdown|arch|dbml)$/i.test(path) && !OTHERS.test(path);

/** `shop.md` → `shop.checkout.svg`, which is named "Checkout". */
export function picturesOf(path: string, svgs: Entry[]): Picture[] {
  const stem = path.replace(/\.(md|arch)$/, ".");
  return svgs.flatMap(({ path: p, sha }) => {
    const page = p.startsWith(stem) ? /^([a-z0-9-]+)\.svg$/.exec(p.slice(stem.length))?.[1] : undefined;
    if (!page) return [];
    const name = page.replace(/-/g, " ");
    return [{ path: p, name: name.charAt(0).toUpperCase() + name.slice(1), sha }];
  });
}

const FRONT_MATTER = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/;

/** `title: "Q3"` in the lines between two `---` at the top of a file. */
function frontMatter(text: string): Map<string, string> {
  const block = FRONT_MATTER.exec(text)?.[1] ?? "";
  const found = new Map<string, string>();
  for (const line of block.split(/\r?\n/)) {
    const [, key, value] = /^([\w-]+)[ \t]*:[ \t]*(.*?)[ \t]*$/.exec(line) ?? [];
    if (key && value) found.set(key.toLowerCase(), value.replace(/^(["'])(.*)\1$/, "$2"));
  }
  return found;
}

function guess(path: string, text: string): ProductId {
  if (/\.arch$/i.test(path) || /^ {0,3}(`{3,}|~{3,})[ \t]*md2arch\b/m.test(text)) return "arch";
  // md2slides also has ```arch blocks, in a language of its own that never starts with the kind of diagram.
  if (/^ {0,3}(`{3,}|~{3,})[ \t]*arch[ \t]*\r?\n\s*diagram[ \t]+\w/m.test(text)) return "arch";
  if (/^:::\w/m.test(text) || /^<!--\s*(layout|transition|split)\s*:/m.test(text)) return "slides";
  if (/(^|\/)(decks?|slides?|presentations?)\//i.test(path) || /(^|[/._-])(deck|slides|presentation)\.md$/i.test(path)) return "slides";
  // Without the text there is only the folder that md2arch saves to.
  return !text && /(^|\/)docs\/architecture\//i.test(path) ? "arch" : "docs";
}

const nameOf = (path: string) => {
  const words = path.split("/").pop()!.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const plain = (heading: string) => heading.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]|==/g, "").trim();

const EXCERPT = 600;

/** The first lines, without what comes before them, and without half a line at the end. */
function excerptOf(text: string) {
  const body = text.replace(FRONT_MATTER, "").trim();
  return body.length <= EXCERPT ? body : body.slice(0, EXCERPT).replace(/\n[^\n]*$/, "");
}

/** Which app a file is for, and what it calls itself. `text` is empty when it was not read. */
export function describe(path: string, text: string): FileEntry {
  if (/\.dbml$/i.test(path)) return { path, title: nameOf(path), app: "db", tagged: false };
  const meta = frontMatter(text);
  const tag = Object.hasOwn(APPS, meta.get("app")?.toLowerCase() ?? "") ? APPS[meta.get("app")!.toLowerCase()] : undefined;
  const heading = /^ {0,3}#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*\r?$/m.exec(text)?.[1];
  const app = tag ?? guess(path, text);
  const excerpt = app === "arch" ? "" : excerptOf(text);
  return { path, title: (meta.get("title") || plain(heading ?? "") || nameOf(path)).slice(0, 200), app, tagged: Boolean(tag), ...(excerpt ? { excerpt } : {}) };
}
