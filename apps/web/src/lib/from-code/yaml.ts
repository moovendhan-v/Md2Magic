/** Reads YAML that nobody checked before: with a limit on aliases, and problems that never quote the text. */
export type Values = Record<string, unknown>;
export class Unreadable extends Error {}

/** Aliases can make a small file unfold into gigabytes. Real files use far fewer. */
const MOST_ALIASES = 1000;
const MOST_DOCS = 1000;

export const isValues = (v: unknown): v is Values => typeof v === "object" && v !== null && !Array.isArray(v);
export const valuesOf = (v: unknown): Values => (isValues(v) ? v : {});
export const listOf = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const textOf = (v: unknown): string | undefined => (typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : undefined);

/** What is wrong, in our own words: the parser's messages quote the file, where a password can be. */
const WRONG: Record<string, string> = {
  BAD_INDENT: "the indentation does not fit",
  TAB_AS_INDENT: "a tab is used for indentation, and YAML needs spaces",
  DUPLICATE_KEY: "the same key is there twice",
  MISSING_CHAR: "a character is missing, such as a quote, a bracket or a colon",
  BLOCK_AS_IMPLICIT_KEY: "a colon or the indentation is in the wrong place",
  MULTILINE_IMPLICIT_KEY: "a key goes over more than one line, so a colon may be missing",
  BAD_ALIAS: "an alias (*name) does not fit",
  UNEXPECTED_TOKEN: "something is where it does not belong",
};

export async function readYaml(text: string): Promise<Values[]> {
  // An API may show templates of its own in its descriptions.
  if (!/^["']?(openapi|swagger)["']?:/m.test(text) && /^\s*(?:-\s+)?\{\{-?\s|:\s*\{\{/m.test(text)) throw new Unreadable("This looks like a Helm template. Run helm template, and use what it prints.");
  // It is only loaded when there is YAML to read.
  const { LineCounter, parseAllDocuments } = await import("yaml");
  const lines = new LineCounter();
  try {
    const docs = parseAllDocuments(text, { merge: true, lineCounter: lines, prettyErrors: false, logLevel: "silent" });
    if (!Array.isArray(docs)) return [];
    if (docs.length > MOST_DOCS) throw new Unreadable(`There are more than ${MOST_DOCS} documents in this file.`);
    return docs.flatMap((d) => {
      const e = d.errors[0];
      if (e) throw new Unreadable(`Line ${lines.linePos(e.pos[0]).line}: ${WRONG[e.code] ?? "this is not valid YAML"}.`);
      const value: unknown = d.toJS({ maxAliasCount: MOST_ALIASES });
      return isValues(value) ? [value] : [];
    });
  } catch (err) {
    if (err instanceof Unreadable) throw err;
    if (err instanceof RangeError) throw new Unreadable("This file is nested too deeply.");
    if (err instanceof ReferenceError) throw new Unreadable("This file uses its aliases (*name) in a way that cannot be followed.");
    throw new Unreadable("This is not valid YAML.");
  }
}

/** Every text in a value, with the key it stands under. It stops after a while, whatever the value is. */
export function* texts(value: unknown, key = "", left = { n: 20_000 }): Generator<[key: string, text: string]> {
  if (left.n-- <= 0) return;
  if (typeof value === "string") yield [key, value];
  else if (Array.isArray(value)) for (const v of value) yield* texts(v, key, left);
  else if (isValues(value)) for (const [k, v] of Object.entries(value)) yield* texts(v, k, left);
}

/** Every mapping in a value, however deep. It stops after a while too. */
export function* mappings(value: unknown, left = { n: 20_000 }): Generator<Values> {
  if (left.n-- <= 0) return;
  if (Array.isArray(value)) for (const v of value) yield* mappings(v, left);
  else if (isValues(value)) {
    yield value;
    for (const v of Object.values(value)) yield* mappings(v, left);
  }
}
