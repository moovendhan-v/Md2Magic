import { readDbml } from "./dbml.ts";
import type { Read } from "./schema.ts";

/* A database can be written as DBML, as SQL, or inside a Markdown file. */

export type Kind = "dbml" | "sql" | "md";
export const FILES = /\.(dbml|sql|md|markdown)$/i;
export const kindOf = (file: string): Kind => (/\.sql$/i.test(file) ? "sql" : /\.(md|markdown)$/i.test(file) ? "md" : "dbml");
/** What someone pasted, without a file name. */
export function kindOfText(text: string): Kind {
  if (/^ {0,3}(`{3,}|~{3,})[ \t]*dbml\b/im.test(text)) return "md";
  return /^\s*(?:create|alter|comment\s+on|insert|set|begin|drop|use)\b/im.test(text) && !/^\s*(?:table|project|ref|enum|tablegroup)\b[^;\n]*[{:]/im.test(text) ? "sql" : "dbml";
}

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w-]*)[^\n]*$/;
/** The `dbml` blocks of a Markdown file as one text with the same line numbers, and what is written around them. */
export function fromMarkdown(md: string): { dbml: string; text: string; blocks: number } {
  const dbml: string[] = [];
  const text: string[] = [];
  let open: { mark: string; ours: boolean } | undefined;
  let blocks = 0;
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  let front = lines[0]?.trim() === "---" && lines.indexOf("---", 1) > 0 ? lines.indexOf("---", 1) : -1;
  lines.forEach((line, i) => {
    if (i <= front) return void dbml.push("");
    front = -1;
    const [, mark, language] = FENCE.exec(line) ?? [];
    if (open) {
      const closes = mark && !language && mark[0] === open.mark[0] && mark.length >= open.mark.length;
      dbml.push(open.ours && !closes ? line : "");
      if (!open.ours) text.push(line);
      if (closes) open = undefined;
      return;
    }
    dbml.push("");
    if (mark) {
      open = { mark, ours: language.toLowerCase() === "dbml" };
      if (open.ours) return void blocks++;
    }
    text.push(line);
  });
  return { dbml: dbml.join("\n"), text: text.join("\n").replace(/\n{3,}/g, "\n\n").trim(), blocks };
}

export async function read(text: string, kind: Kind): Promise<Read> {
  if (!text.trim()) return { problems: [{ line: 1, message: "There is nothing in it yet." }] };
  if (kind === "sql") {
    // The part that knows SQL is large. It is only loaded for a file that needs it.
    const { readSql } = await import("./sql.ts");
    return readSql(text);
  }
  if (kind === "dbml") return readDbml(text);
  const md = fromMarkdown(text);
  if (!md.blocks) return { problems: [{ line: 1, message: "This Markdown file has no block that starts with ```dbml." }] };
  const got = readDbml(md.dbml);
  if (!got.schema) return got;
  const title = /^# +(.+?)\s*#*$/m.exec(md.text)?.[1];
  const around = md.text.replace(/^# +.+$/m, "").trim();
  return { schema: { ...got.schema, name: title ?? got.schema.name, note: [got.schema.note, around].filter(Boolean).join("\n\n") || undefined } };
}
