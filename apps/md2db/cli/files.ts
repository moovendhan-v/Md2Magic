import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import type { Schema } from "../src/lib/schema.ts";
import { fromMarkdown, kindOf, read } from "../src/lib/source.ts";

/** An error that is for the person who runs it, without the lines of the program. */
export class Say extends Error {}

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

/** The file somebody named, or the only one in this repository that describes a database. */
export function find(named?: string): string {
  if (named) {
    if (!existsSync(named)) throw new Say(`There is no file ${named}.`);
    return resolve(named);
  }
  let files: string[];
  try { files = git(process.cwd(), "ls-files", "-co", "--exclude-standard", "*.dbml", "*.md").split("\n").filter(Boolean); } catch { throw new Say("Say which file it is, such as docs/database.dbml."); }
  const own = files.filter((f) => /\.dbml$/i.test(f));
  const some = own.length ? own : files.filter((f) => existsSync(f) && fromMarkdown(readFileSync(f, "utf8")).blocks);
  if (some.length === 1) return resolve(some[0]);
  throw new Say(some.length ? `There are several files. Say which one it is:\n${some.map((f) => `  ${f}`).join("\n")}` : "There is no .dbml file, and no Markdown file with a dbml block. Say which file it is.");
}

export async function schemaIn(text: string, file: string): Promise<Schema> {
  const got = await read(text, kindOf(file));
  if (!got.schema) throw new Say(got.problems.slice(0, 10).map((p) => `${file}:${p.line}: ${p.message}`).join("\n"));
  return got.schema;
}
export const load = (file: string) => schemaIn(readFileSync(file, "utf8"), file);

/** The file as it was in this commit, branch or tag. Undefined when it was not there. */
export async function at(file: string, ref: string): Promise<Schema | undefined> {
  if (!/^[\w./~^@{}-]+$/.test(ref) || ref.startsWith("-")) throw new Say(`“${ref}” is not a commit, a branch or a tag.`);
  try { git(dirname(file), "rev-parse", "--verify", "--quiet", `${ref}^{commit}`); } catch { throw new Say(`Git doesn't know “${ref}”.`); }
  let text: string;
  try { text = git(dirname(file), "show", `${ref}:./${basename(file)}`); } catch { return undefined; }
  return schemaIn(text, file);
}
export interface Commit { id: string; date: string; author: string; title: string }
export function commits(file: string, most = 30): Commit[] {
  try {
    return git(dirname(file), "log", `-${most}`, "--format=%h%x1f%as%x1f%an%x1f%s", "--", basename(file)).split("\n").filter(Boolean).map((l) => { const [id, date, author, title] = l.split("\x1f"); return { id, date, author, title }; });
  } catch { return []; }
}
