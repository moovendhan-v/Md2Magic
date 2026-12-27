import { Unreadable } from "./yaml.ts";

/** What a setting is set to. What stands in quotes is kept apart from the code that refers to other things. */
export interface Expression {
  /** Without strings and comments, but with what is in `${…}`. */
  code: string;
  strings: string[];
}
export interface Block {
  type: string;
  labels: string[];
  settings: [name: string, value: Expression][];
  blocks: Block[];
}

/** Deeper than any real file, and safe for the browser. */
const DEEPEST = 200;

/** Reads Terraform's language as far as a drawing needs it: blocks, settings and what they refer to. */
export function readHcl(text: string): Block[] {
  let at = 0;
  let depth = 0;
  const lineAt = (i: number) => text.slice(0, i).split("\n").length;
  const wrong = (what: string, i = at): never => {
    throw new Unreadable(`Line ${lineAt(Math.min(i, text.length))}: ${what}.`);
  };
  const deeper = () => {
    if (++depth > DEEPEST) wrong("this is nested too deeply");
  };
  const take = (like: RegExp): string | undefined => {
    like.lastIndex = at;
    const found = like.exec(text)?.[0];
    at += found?.length ?? 0;
    return found;
  };
  /** A comment here, if there is one. The end of its line stays. */
  const comment = (): boolean => {
    if (text.startsWith("/*", at)) {
      const end = text.indexOf("*/", at + 2);
      if (end < 0) wrong("this comment is not closed");
      at = end + 2;
      return true;
    }
    if (text[at] !== "#" && !text.startsWith("//", at)) return false;
    const end = text.indexOf("\n", at);
    at = end < 0 ? text.length : end;
    return true;
  };
  const skip = () => { while (take(/\s+/y) || comment()); };

  /** `${…}` in a string: code again. False if there is none here. */
  const inserted = (into: Expression): boolean => {
    if (text.startsWith("$${", at) || text.startsWith("%%{", at)) {
      at += 3;
      return true;
    }
    if (!text.startsWith("${", at) && !text.startsWith("%{", at)) return false;
    const start = at;
    at += 2;
    into.code += " ";
    expression(into, true);
    if (text[at] !== "}") wrong("a ${ is not closed", start);
    at++;
    into.code += " ";
    return true;
  };
  const string = (into: Expression) => {
    const start = at++;
    let own = "";
    while (text[at] !== '"') {
      if (at >= text.length || text[at] === "\n") wrong("a quote is not closed", start);
      if (text[at] === "\\") at += 2;
      else if (!inserted(into)) own += text[at++];
    }
    at++;
    into.strings.push(own);
  };
  const heredoc = (into: Expression) => {
    const start = at;
    const tag = /^<<-?\s*"?([\w-]+)/.exec(take(/<<-?\s*"?[\w-]+"?[^\n]*(\n|$)/y) ?? "")?.[1];
    if (!tag) return wrong("this << is not followed by a name");
    const end = new RegExp(`[ \\t]*${tag}[ \\t]*(?=\\r?\\n|[),\\]}]|$)`, "y");
    for (;;) {
      if (at >= text.length) wrong(`the text that begins with <<${tag} does not end`, start);
      if (take(end) !== undefined) return;
      while (at < text.length && text[at] !== "\n") if (!inserted(into)) at++;
      at++;
    }
  };
  /** Up to the end of its line, or in `${…}` up to its bracket. */
  const expression = (into: Expression, inside = false) => {
    deeper();
    const open: [string, number][] = [];
    for (; at < text.length;) {
      const c = text[at];
      if (c === '"') string(into);
      else if (c === "<" && /^<<-?\s*"?[A-Za-z_]/.test(text.slice(at, at + 8))) heredoc(into);
      else if (comment()) into.code += " ";
      else if (c === "\n" && !open.length && !inside) break;
      else if ("([{".includes(c)) {
        open.push([c, at]);
        into.code += c;
        at++;
      } else if (")]}".includes(c)) {
        const from = open.pop();
        if (!from) {
          if (c === "}") break;
          wrong(`this ${c} closes nothing`);
        } else if ("([{".indexOf(from[0]) !== ")]}".indexOf(c)) wrong(`this ${from[0]} is not closed`, from[1]);
        into.code += c;
        at++;
      } else {
        into.code += c;
        at++;
      }
    }
    if (open.length) wrong(`this ${open.at(-1)![0]} is not closed`, open.at(-1)![1]);
    depth--;
    return into;
  };

  const body = (into: Block, opened?: number) => {
    deeper();
    for (;;) {
      skip();
      if (at >= text.length) {
        if (opened !== undefined) wrong("this { is not closed", opened);
        break;
      }
      if (text[at] === "}") {
        if (opened === undefined) wrong("this } closes nothing");
        at++;
        break;
      }
      const start = at;
      const name = take(/[\p{L}_][\p{L}\p{N}_-]*|"[^"\n]*"/uy)?.replaceAll('"', "") ?? wrong("a setting or a block should begin here");
      const labels: string[] = [];
      for (;;) {
        take(/[ \t]+/y);
        const label = take(/"[^"\n]*"|[\p{L}_][\p{L}\p{N}_-]*/uy);
        if (!label) break;
        labels.push(label.replaceAll('"', ""));
      }
      if (text[at] === "=" && !labels.length) {
        at++;
        into.settings.push([name, expression({ code: "", strings: [] })]);
      } else if (text[at] === "{") {
        const block: Block = { type: name, labels, settings: [], blocks: [] };
        into.blocks.push(block);
        body(block, at++);
      } else wrong("a = or a { is missing", start);
    }
    depth--;
  };
  const file: Block = { type: "", labels: [], settings: [], blocks: [] };
  body(file);
  return file.blocks;
}

/** All settings of a block and of the blocks in it, or only those with one of these names. */
export function settingsIn(b: Block, names?: string[]): Expression[] {
  return [
    ...b.settings.filter(([n]) => !names || names.includes(n)).map(([, v]) => v),
    ...b.blocks.flatMap((inner) => settingsIn(inner, names && !names.includes(inner.type) ? names : undefined)),
  ];
}
