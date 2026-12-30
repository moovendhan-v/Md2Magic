import { readDbml } from "./dbml.ts";
import { readEvents, readSettings } from "./more.ts";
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

/** The line where a table is written. */
export function lineOf(text: string, table: string): number | undefined {
  const last = table.split(".").at(-1)!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const start = new RegExp(`^\\s*(?:create\\s[^(]*\\btable\\s+(?:if\\s+not\\s+exists\\s+)?|table\\s+)(?:["\`[]?\\w+["\`\\]]?\\.)*["\`[]?${last}(?![\\w])`, "i");
  const i = text.split("\n").findIndex((l) => start.test(l));
  return i < 0 ? undefined : i + 1;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w-]*)[^\n]*$/;
/** The `dbml` blocks of a Markdown file as one text with the same line numbers, and what is written around them. */
export function fromMarkdown(md: string): { dbml: string; text: string; blocks: number; events: string; env: string } {
  const dbml: string[] = [];
  const text: string[] = [];
  // Each of them has all lines, so that a mistake is found where it is.
  const own: Record<string, string[]> = { dbml, events: [], env: [] };
  const add = (to: string | undefined, line: string) => { for (const k in own) own[k].push(k === to ? line : ""); };
  let open: { mark: string; ours?: string } | undefined;
  let blocks = 0;
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  let front = lines[0]?.trim() === "---" && lines.indexOf("---", 1) > 0 ? lines.indexOf("---", 1) : -1;
  lines.forEach((line, i) => {
    if (i <= front) return add(undefined, "");
    front = -1;
    const [, mark, language] = FENCE.exec(line) ?? [];
    if (open) {
      const closes = mark && !language && mark[0] === open.mark[0] && mark.length >= open.mark.length;
      add(closes ? undefined : open.ours, line);
      if (!open.ours) text.push(line);
      if (closes) open = undefined;
      return;
    }
    add(undefined, "");
    if (mark) {
      open = { mark, ours: Object.hasOwn(own, language.toLowerCase()) ? language.toLowerCase() : undefined };
      if (open.ours === "dbml") blocks++;
      if (open.ours) return;
    }
    text.push(line);
  });
  return { dbml: dbml.join("\n"), text: text.join("\n").replace(/\n{3,}/g, "\n\n").trim(), blocks, events: own.events.join("\n"), env: own.env.join("\n") };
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
  const events = readEvents(md.events);
  if (events.problems) return { problems: events.problems };
  const settings = readSettings(md.env);
  const title = /^# +(.+?)\s*#*$/m.exec(md.text)?.[1];
  const around = md.text.replace(/^# +.+$/m, "").trim();
  return { schema: { ...got.schema, ...(events.events.length && { events: events.events }), ...(settings.length && { settings }), name: title ?? got.schema.name, note: [got.schema.note, around].filter(Boolean).join("\n\n") || undefined } };
}
