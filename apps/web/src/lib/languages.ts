import { frontOf } from "./canvas.ts";

/**
 * A file in other languages. Each translation is a whole file beside the main one: docs/page.md has docs/page.ta.md. The
 * main file says which there are at its beginning, so nobody has to look for them:
 *
 *   language: en
 *   languages: ta, hi, de
 */
export interface Languages {
  /** Of the file itself, if it says so. */
  own?: string;
  /** What it was translated to, as it is written: the names of the files have it in them. */
  others: string[];
}
const MOST = 30;
/** Where a file doesn't say it. */
export const USUAL = "en";

/** The same code for different ways to write it. Undefined for what is none. */
function canonical(code: string): string | undefined {
  if (!/^[a-z]{2,3}(-[a-z\d]{2,8}){0,3}$/i.test(code)) return undefined;
  try {
    return Intl.getCanonicalLocales(code)[0];
  } catch {
    return undefined;
  }
}
const base = (code: string) => canonical(code)?.split("-")[0];
export const isSame = (a: string, b: string) => !!canonical(a) && canonical(a) === canonical(b);
/** A code from an address or a file, or undefined. */
export const codeOf = (v: unknown) => (typeof v === "string" && canonical(v.trim()) ? v.trim() : undefined);

export function languagesIn(text: string): Languages {
  const front = frontOf(text);
  const bare = (s: string) => s.replace(/(^|\s)#.*$/, "").replace(/["'[\]]/g, "").trim();
  const own = codeOf(bare(/^language[ \t]*:(.*)$/im.exec(front)?.[1] ?? ""));
  // On one line, or as a list below it.
  const [, line = "", list = ""] = /^languages[ \t]*:(.*)((?:\n[ \t]*-[ \t]+.*)*)/im.exec(front) ?? [];
  const others: string[] = [];
  for (const name of [...bare(line).split(","), ...list.split("\n").map((l) => l.replace(/^[ \t]*-[ \t]+/, ""))]) {
    const code = codeOf(bare(name));
    if (code && !isSame(code, own ?? USUAL) && !others.some((o) => isSame(o, code)) && others.length < MOST) others.push(code);
  }
  return { own, others };
}

const FILE = /\.(md|markdown)$/i;
/** Where the translation of a file is: docs/page.ta.md for docs/page.md. */
export const translationOf = (file: string, code: string) => (FILE.test(file) ? file.replace(FILE, `.${code}$&`) : undefined);
/** Back from a translation to its main file. `own` is the language that the translation says it has: a name alone may mean something else, as in tour.ts.md. */
export function mainOf(file: string, own?: string): string | undefined {
  const [, path, code, end] = /^(.*[^/])\.([a-z\d-]+)(\.(?:md|markdown))$/i.exec(file) ?? [];
  return code && own && isSame(code, own) ? path + end : undefined;
}

export const isEnglish = (code: string) => base(code) === "en";

function named(code: string, by: string) {
  try {
    const name = new Intl.DisplayNames([by], { type: "language" }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(by) + name.slice(1);
  } catch {
    return code;
  }
}
/** What its speakers call a language: Deutsch, தமிழ். */
export const ownName = (code: string) => named(code, code);
export const englishName = (code: string) => named(code, "en");

const RIGHT_TO_LEFT = new Set(["Arab", "Hebr", "Thaa", "Syrc", "Nkoo", "Adlm", "Rohg"]);
/** For the element that holds text in this language. Without one, it is as the page around it. */
export function inLanguage(code?: string): { lang?: string; dir?: "ltr" | "rtl" } {
  const lang = code && canonical(code);
  return lang ? { lang, dir: RIGHT_TO_LEFT.has(new Intl.Locale(lang).maximize().script ?? "") ? "rtl" : "ltr" } : {};
}

/** The language that a reader may rather have, from what their browser is set to. Undefined if they are likely to read the one that is shown. */
export function suggested(reader: readonly string[], shown: string, all: string[]): string | undefined {
  for (const wish of reader) {
    if (base(wish) === base(shown)) return undefined;
    const found = all.find((code) => isSame(code, wish)) ?? all.find((code) => base(code) === base(wish));
    if (found) return found;
  }
  return undefined;
}

/** How long it takes to say a text, in English letters: one sign of Chinese is a whole syllable. */
export const lettersIn = (text: string) => {
  const count = (signs: RegExp) => text.match(signs)?.length ?? 0;
  return text.length + 2 * count(/\p{Script=Han}/gu) + count(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu);
};
