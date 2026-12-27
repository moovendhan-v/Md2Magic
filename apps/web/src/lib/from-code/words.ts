/** Names and sentences from an API's file: taken apart into words, and without anything that could be a secret. */

const ODD: Record<string, string> = { people: "person", children: "child", movies: "movie", cookies: "cookie", caches: "cache", statuses: "status", indices: "index", series: "series", news: "news" };
/** `orders` is about one `order`. */
export function singular(word: string): string {
  if (Object.hasOwn(ODD, word)) return ODD[word];
  if (word.length < 4 || /(ss|us|is)$/.test(word)) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  return word.replace(/(ss|x|ch|sh|zz)es$|s$/, "$1");
}
/** `orderItemId`, `order_item_id` and `order-item-id` are the same three words. */
export const wordsOf = (name: string): string[] => name.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const oneOf = (words: string[]): string => words.map((w, i) => (i === words.length - 1 ? singular(w) : w)).join(" ");
export const a = (thing: string) => `${/^([aeio]|u(?!ser|ni|se|sage|rl|uid|til))/.test(thing) ? "an" : "a"} ${thing}`;
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** `ORDER_ID`, for the shell. */
export const variable = (name: string) => wordsOf(name).join("_").toUpperCase().replace(/[^A-Z\d_]/g, "").replace(/^(?=\d|$)/, "X_");

const KNOWN_SECRET = /(?:^|[^A-Za-z\d])(?:[srp]k[_-](?:live|test|proj|ant)|gh[pousr]_|github_pat_|xox[abeoprs]-|AKIA|ASIA|AIza|ya29\.|eyJ|glpat-|whsec_|SG\.|npm_)/;
/** Long, and letters mixed with numbers: a key, a token or a hash. */
export const looksSecret = (text: string) => KNOWN_SECRET.test(text) || text.split(/[\s"'`<>(),;/:=]+/).some((w) => (w.length >= 16 && /\d/.test(w) && /[A-Za-z]/.test(w) && !/^[\d-]+T[\d:.Z+-]+$/.test(w)) || w.length >= 40);
/** What a field with such a name holds is never shown, not even an example of it. */
export const secretName = (name: string) => /pass(word|wd|phrase|code)?s?$|pwd|secret|token|jwt|credential|authori[sz]ation|signature|cookie|session|private|bearer|api.?key|access.?key|^(key|pin|otp|cvv|cvc|csc|code.?verifier|assertion)$|\bcard|card.?number|iban|ssn|account.?number/i.test(name);
/** An example of these is too often a real person. */
export const personalName = (name: string) => /mail|phone|mobile|fax|birth|passport|street|address/i.test(name);

/** `the password is abc`, or a word in quotes after one that says it is secret. */
const TELLS = /(pass(word|phrase|code)?|pwd|secret|token|credentials?|key)s?\b(\s*(is|are|=|:)\s*\S|[^.]{0,30}[`"'“‘][^`"'”’]+[`"'”’])|\S@\S|bearer\s+\S{8}/i;

/** Text from a file as a part of a page. Sentences that could hold a secret are left out, and so are addresses. */
export function prose(text: unknown, most = 140): string {
  if (typeof text !== "string") return "";
  const block = text.slice(0, 5000).replace(/<!--[\s\S]*?-->/g, " ").split(/\n\s*\n/).map((b) => b.trim()).find((b) => b && !/^(#|[-*+] |\||```|~~~|!\[|<|={3}|-{3})/.test(b)) ?? "";
  let out = "";
  for (const sentence of block.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=\S)/)) {
    const read = sentence.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
    if (TELLS.test(read) || looksSecret(read) || read.includes("://")) continue;
    const plain = read
      .replace(/<[^>]*>/g, " ")
      .replace(/[^\p{L}\p{N} _.,:;!?%&+()'’/-]+/gu, " ")
      .replace(/-{2,}/g, "-").replace(/\s+/g, " ").replace(/ ([.,;:!?])/g, "$1").trim().replace(/^[^\p{L}\p{N}]+/u, "");
    if (!plain) continue;
    if (out && out.length + plain.length > most) break;
    out = out ? `${out} ${plain}` : plain;
  }
  return out.length > most ? `${out.slice(0, most - 1).replace(/\s+\S*$/, "")}…` : out;
}
