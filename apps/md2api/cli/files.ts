import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, relative, resolve, sep } from "node:path";
import type { Api } from "../src/lib/api.ts";
import { diff } from "../src/lib/diff.ts";
import { fromLink } from "../src/lib/github.ts";
import { FILES, fromMarkdown, kindOf, kindOfText, type Load, read } from "../src/lib/source.ts";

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
export const isAddress = (s: string) => /^https?:\/\//i.test(s);
async function textFrom(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { Accept: "application/json, application/yaml, */*" } }).catch((e: Error) => { throw new Say(`${url} can't be read: ${(e.cause as Error | undefined)?.message ?? e.message}`); });
  if (!res.ok) throw new Say(`${url} answered ${res.status}.`);
  const text = await res.text();
  if (/^\s*<(!doctype|html)/i.test(text)) throw new Say(`${url} is a web page, not the file. Look on it for a link to openapi.json or swagger.json.`);
  return text;
}
/** A file on the web. A link to a page of GitHub means the file on it. */
export async function fromWeb(address: string): Promise<{ text: string; api: Api }> {
  const at = /^https?:\/\/(www\.)?github\.com\//i.test(address) ? fromLink(address) : null;
  const url = at?.file ? `https://raw.githubusercontent.com/${at.repo}/${at.ref}/${at.file.split("/").map(encodeURIComponent).join("/")}` : address;
  const text = await textFrom(url);
  const name = new URL(url).pathname;
  return { text, api: await apiIn(text, FILES.test(name) ? name : `${name}.${kindOfText(text)}`, (path) => {
    const other = new URL(path, url);
    if (other.origin !== new URL(url).origin) throw new Error("It is on another server.");
    return textFrom(other.href);
  }, address) };
}
async function apiIn(text: string, file: string, load: Load, name = relative(process.cwd(), file) || file): Promise<Api> {
  const got = await read(text, kindOf(file), load);
  if (!got.api) throw new Say(got.problems.slice(0, 10).map((p) => `${name}:${p.line}: ${p.message}`).join("\n"));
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
/** The API that somebody means: an address, a file, or a commit of the file in this project. */
export async function meant(where: string, file: string | undefined): Promise<Api | undefined> {
  if (isAddress(where)) return (await fromWeb(where)).api;
  if (FILES.test(where) && existsSync(where) && statSync(where).isFile()) return load(resolve(where));
  if (!file) throw new Say(`“${where}” is not an address and not a file.`);
  return at(file, where);
}
/** The version to compare with when nobody names one: the newest commit where an endpoint was different from now. */
export async function before(file: string): Promise<string | undefined> {
  const [is, all] = [await load(file), commits(file, 20)];
  let clean = true;
  try { git(dirname(file), "diff", "--quiet", "HEAD", "--", basename(file)); } catch { clean = false; }
  const older = clean ? all.slice(1) : all;
  for (const c of older) if (await at(file, c.id).then((was) => !!was && diff(was, is).ops.length > 0, () => false)) return c.id;
  return older[0]?.id;
}
export interface Commit { id: string; date: string; author: string; title: string }
export function commits(file: string, most = 30): Commit[] {
  try {
    return git(dirname(file), "log", `-${most}`, "--format=%h%x1f%as%x1f%an%x1f%s", "--", basename(file)).split("\n").filter(Boolean).map((l) => { const [id, date, author, title] = l.split("\x1f"); return { id, date, author, title }; });
  } catch { return []; }
}
