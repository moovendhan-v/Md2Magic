/* The lines between "---" at the top of a Markdown file. They set the document
   up: what headers, footers and the cover print, and which template to use. */

export const FIELDS = ["title", "subtitle", "author", "organization", "date", "version"] as const;

export interface FrontMatter {
  meta: Partial<Record<(typeof FIELDS)[number], string>>;
  template?: string;
  /* the style of the architecture diagrams, see architecture/looks.ts */
  diagrams?: string;
  cover?: boolean;
  /* how the pages are: turned, how wide the margins, what stands at the top and bottom */
  page?: { orientation?: "landscape" | "portrait"; margin?: "narrow" | "normal" | "wide"; header?: string; footer?: string };
}

/* Where the block ends, or -1 when the file doesn't start with one. */
export function frontMatterEnd(lines: string[]) {
  if (lines[0]?.trim() !== "---" || !/^[\w-]+\s*:/.test(lines[1] || "")) return -1;
  return lines.findIndex((l, n) => n > 0 && /^(---|\.\.\.)\s*$/.test(l));
}

/* Simple "key: value" lines only; lists and nested YAML are ignored. */
export function parseFrontMatter(markdown = ""): FrontMatter {
  const out: FrontMatter = { meta: {} };
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const end = frontMatterEnd(lines);
  for (const line of lines.slice(1, Math.max(end, 1))) {
    const [, key, raw] = line.match(/^([\w-]+)\s*:\s*(.*?)\s*$/) || [];
    if (!key) continue;
    const value = raw.replace(/^(["'])(.*)\1$/, "$2").slice(0, 300);
    const name = key.toLowerCase() === "organisation" ? "organization" : key.toLowerCase();
    if (!value) continue;
    if (name === "template") out.template = value;
    else if (name === "diagrams") out.diagrams = value;
    else if (name === "cover") out.cover = /^(true|yes|on)$/i.test(value);
    else if (name === "page" || name === "orientation") {
      if (/^(landscape|portrait)$/i.test(value)) out.page = { ...out.page, orientation: value.toLowerCase() as "landscape" };
    } else if (name === "margin") {
      if (/^(narrow|normal|wide)$/i.test(value)) out.page = { ...out.page, margin: value.toLowerCase() as "narrow" };
    } else if (name === "header" || name === "footer") out.page = { ...out.page, [name]: value };
    else if ((FIELDS as readonly string[]).includes(name)) out.meta[name as (typeof FIELDS)[number]] = value;
  }
  return out;
}

const NAMES: Record<string, string> = { orientation: "page", organisation: "organization" };

/* Gives a setting that the file already has another value. A file without that line stays as it is. */
export function setFileLine(markdown: string, name: string, value: string) {
  const lines = markdown.split("\n");
  const end = frontMatterEnd(lines);
  for (let n = 1; n < end; n++) {
    const key = lines[n].match(/^([\w-]+)\s*:\s*\S/)?.[1]?.toLowerCase();
    if (key && (NAMES[key] || key) === name) lines[n] = `${lines[n].split(":")[0]}: ${value}`;
  }
  return lines.join("\n");
}

/* "Editorial", "editorial" or a custom template's name → its key. */
export function findTemplate(name: string | undefined, ...sets: Record<string, any>[]) {
  if (!name) return undefined;
  const wanted = name.toLowerCase();
  for (const set of sets) {
    const found = Object.keys(set).find((key) => key.toLowerCase() === wanted || set[key]?.name?.toLowerCase() === wanted);
    if (found) return found;
  }
}
