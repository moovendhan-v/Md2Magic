import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { basename, dirname, relative, resolve, sep } from "node:path";
import type { Api } from "../src/lib/api.ts";
import { fromMarkdown, kindOf, type Load, read } from "../src/lib/source.ts";

/** An error that is for the person who runs it, without the lines of the program. */
export class Say extends Error {}

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

/** The file somebody named, or the only one in this repository that describes an API. */
export function find(named?: string): string {
  if (named) {
    if (!existsSync(named)) throw new Say(`There is no file ${named}.`);
    return resolve(named);
  }
  let files: string[];
  try { files = git(process.cwd(), "ls-files", "-co", "--exclude-standard", "*.yaml", "*.yml", "*.json", "*.md").split("\n").filter((f) => f && existsSync(f) && !/(^|\/)(node_modules|vendor|tests?|fixtures)\//.test(f)); } catch { throw new Say("Say which file it is, such as openapi.yaml."); }
  const named_ = files.filter((f) => /(openapi|swagger)[^/]*\.(ya?ml|json)$/i.test(f) || /(^|\/)(api|openapi|swagger)\.(ya?ml|json)$/i.test(f));
  const isOne = (f: string) => /^\s*["']?(openapi|swagger)["']?\s*:|^\s*\{[^{}]*"(openapi|swagger)"\s*:/m.test(readFileSync(f, "utf8").slice(0, 20_000));
  const own = named_.filter(isOne);
  const some = own.length ? own : files.filter((f) => (/\.md$/i.test(f) ? fromMarkdown(readFileSync(f, "utf8")).found : isOne(f)));
  if (some.length === 1) return resolve(some[0]);
  throw new Say(some.length ? `There are several files. Say which one it is:\n${some.slice(0, 20).map((f) => `  ${f}`).join("\n")}` : "There is no OpenAPI or Swagger file here, and no Markdown file with an openapi block. Say which file it is.");
}
async function apiIn(text: string, file: string, load: Load): Promise<Api> {
  const got = await read(text, kindOf(file), load);
  if (!got.api) throw new Say(got.problems.slice(0, 10).map((p) => `${relative(process.cwd(), file) || file}:${p.line}: ${p.message}`).join("\n"));
  return got.api;
}
/** Other files are only read when they are in the same project. */
const homeOf = (file: string) => { try { return realpathSync(git(dirname(file), "rev-parse", "--show-toplevel").trim()); } catch { return realpathSync(dirname(file)); } };
export const load = (file: string) => {
  const home = homeOf(file);
  return apiIn(readFileSync(file, "utf8"), file, async (path) => {
    const other = resolve(dirname(file), path);
    if (!existsSync(other)) throw new Error("There is no such file.");
    if (!`${realpathSync(other)}${sep}`.startsWith(home + sep)) throw new Error("It is outside of the project.");
    return readFileSync(other, "utf8");
  });
};
/** The file as it was in this commit, branch or tag. Undefined when it was not there. */
export async function at(file: string, ref: string): Promise<Api | undefined> {
  if (!/^[\w./~^@{}-]+$/.test(ref) || ref.startsWith("-")) throw new Say(`“${ref}” is not a commit, a branch or a tag.`);
  try { git(dirname(file), "rev-parse", "--verify", "--quiet", `${ref}^{commit}`); } catch { throw new Say(`Git doesn't know “${ref}”.`); }
  let text: string;
  try { text = git(dirname(file), "show", `${ref}:./${basename(file)}`); } catch { return undefined; }
  return apiIn(text, file, async (path) => git(dirname(file), "show", `${ref}:./${path}`));
}
export interface Commit { id: string; date: string; author: string; title: string }
export function commits(file: string, most = 30): Commit[] {
  try {
    return git(dirname(file), "log", `-${most}`, "--format=%h%x1f%as%x1f%an%x1f%s", "--", basename(file)).split("\n").filter(Boolean).map((l) => { const [id, date, author, title] = l.split("\x1f"); return { id, date, author, title }; });
  } catch { return []; }
}
