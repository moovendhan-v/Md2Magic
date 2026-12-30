import { readFilm } from "./film.ts";

/** The colours of the text: what each piece of a line is. The names are classes in index.css. */
export type Piece = readonly [kind: string, text: string];
export interface ColoredLine { pieces: Piece[]; /** The scene that it belongs to, or -1 for the settings. */ scene: number }

type Rule = readonly [pattern: string, kind: string];
function pieces(text: string, rules: readonly Rule[]): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(new RegExp(rules.map(([p]) => `(${p})`).join("|"), "g"))) {
    if (!m[0]) continue;
    if (m.index > at) out.push(["", text.slice(at, m.index)]);
    out.push([rules[m.slice(1).findIndex((g) => g !== undefined)][1], m[0]]);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(["", text.slice(at)]);
  return out;
}

const INLINE: Rule[] = [["\\*\\*[^*]+\\*\\*", "strong"], ["`[^`]+`", "text"], ["(?<=\\s|^):[a-z][a-z0-9-]*:", "name"], ["\\[[ xX]\\](?=\\s)", "name"], ["\\|", "mark"]];
const MARKDOWN: Rule[] = [["^\\s*(?:[-*+]|\\d+[.)])(?=\\s)", "mark"], ["^\\s*>", "mark"], ...INLINE];
const ARCH: Rule[] = [
  ['"[^"]*"', "text"], ["(?:^|(?<=\\s))#(?![0-9a-f]{3,8}\\b).*$", "quiet"], ["<?--?>", "mark"], ["^\\s*\\d+[a-z]?[.)](?=\\s)", "number"],
  ["^\\s*(?:diagram|direction|group|entity|style|theme|title)(?=\\s)", "word"], ["[a-z]+(?=:\\s)", "name"], ["#[0-9a-f]{3,8}\\b", "number"], ["[\\[\\]{}]", "mark"],
];
const SLIDES: Rule[] = [["^\\s*#{1,6}\\s.*$", "head"], ["^\\s*:::\\s*[\\w-]*", "word"], ["[a-zA-Z]+(?==)", "name"], ...MARKDOWN];
const CODE: Rule[] = [
  ["\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*'|`[^`]*`", "text"], ["(?:^|(?<=\\s))(?://|#\\s).*$", "quiet"], ["\\b\\d[\\d_.]*\\b", "number"],
  ["\\b(?:const|let|var|function|return|if|else|for|while|import|export|from|class|new|await|async|def|fn|func|type|interface|struct|public|private|static|true|false|null|none|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|CREATE|TABLE|GET|POST|PUT|PATCH)\\b", "word"],
];

export function colored(md: string): ColoredLine[] {
  const lines = md.split("\n");
  const starts = readFilm(md).scenes.map((s) => s.line - 1);
  let scene = -1;
  let fence: { mark: string; language: string } | undefined;
  let front = /^---[ \t]*$/.test(lines[0] ?? "") && lines.findIndex((l, i) => i > 0 && /^---[ \t]*$/.test(l)) > 0;
  return lines.map((l, i) => {
    while (starts[scene + 1] === i) scene++;
    const line = (p: Piece[]): ColoredLine => ({ pieces: p, scene });
    if (front) {
      if (/^---[ \t]*$/.test(l)) {
        if (i) front = false;
        return line([["quiet", l]]);
      }
      const m = /^([\w-]+)(:[ \t]*)(.*)$/.exec(l);
      return line(m ? [["name", m[1]], ["mark", m[2]], ["text", m[3]]] : [["", l]]);
    }
    const f = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+#-]*)(.*)$/.exec(l);
    if (fence) {
      if (f && f[1][0] === fence.mark[0] && f[1].length >= fence.mark.length && !f[2] && !f[3].trim()) {
        fence = undefined;
        return line([["quiet", l]]);
      }
      const { language } = fence;
      if (language === "diff") return line([[/^\+/.test(l) ? "more" : /^-/.test(l) ? "less" : "", l]]);
      return line(pieces(l, /^(md2)?arch$/.test(language) ? ARCH : /^(md2)?slides$/.test(language) ? SLIDES : CODE));
    }
    if (f) {
      fence = { mark: f[1], language: f[2].toLowerCase() };
      const at = l.indexOf(f[2], l.indexOf(f[1]) + f[1].length);
      return line([["quiet", l.slice(0, at)], ["word", f[2]], ["text", f[3]]]);
    }
    if (/^#{1,6}[ \t]/.test(l)) return line([["head", l]]);
    if (/^\s*-{3,}\s*$/.test(l)) return line([["head", l]]);
    const own = /^(\s*!\[)([^\]]*)(\]\(\s*)(.+?)(\s*\)\s*)$/.exec(l);
    if (own) return line([["mark", own[1]], ["said", own[2]], ["mark", own[3]], ["name", own[4]], ["mark", own[5]]]);
    if (/^\s*<!--.*-->\s*$/.test(l)) return line([["quiet", l]]);
    // `@show api, db: Text`: the command, what it is about, and what is said.
    const at = /^(\s*@(say|all|show|step|use|wait|length|enter|camera|adjust|add)\b)([ \t]*)(.*)$/i.exec(l);
    if (at) {
      const what = at[2].toLowerCase();
      if (what === "say") return line([["voice", at[1]], ["", at[3]], ["said", at[4]]]);
      if (["use", "wait", "length", "enter", "camera", "adjust", "add"].includes(what)) return line([[what === "wait" || what === "length" ? "number" : "word", at[1]], ["", at[3]], ["text", at[4]]]);
      const colon = at[4].indexOf(":");
      return line(colon < 0 ? [["voice", at[1]], ["", at[3]], ["name", at[4]]] : [["voice", at[1]], ["", at[3]], ["name", at[4].slice(0, colon)], ["mark", ":"], ["said", at[4].slice(colon + 1)]]);
    }
    return line(pieces(l, MARKDOWN));
  });
}
