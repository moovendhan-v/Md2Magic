import { askRepo, chosenRepo, hub } from "./repo.ts";
import { FILES } from "./source.ts";

/*
 * Public repositories. The browser asks GitHub itself, without a login and without a server of ours.
 * Only the repository that somebody chose in Md2Magic is read there, so that it can be a private one.
 */

export interface OnGitHub { repo: string; file: string; ref: string }
export interface Version { id: string; title: string; text?: string; author: string; date: string; url?: string; number?: number }

const REPO = /^[A-Za-z\d][A-Za-z\d-]*\/(?!\.{1,2}$)[\w.-]+$/;
const isPath = (s: string) => s.length > 0 && s.length < 1000 && !/[\\\0-\x1f]/.test(s) && s.split("/").every((p) => p && p !== "." && p !== "..");
const isRef = (s: string) => isPath(s) && !/[\s~^:?*[]/.test(s);
const inUrl = (path: string) => path.split("/").map(encodeURIComponent).join("/");
export const valid = (at: OnGitHub) => REPO.test(at.repo) && isPath(at.file) && FILES.test(at.file) && isRef(at.ref);

/** What a link to a file on GitHub points to; or a repository, where the file is still to be found. */
export function fromLink(link: string): { repo: string; file?: string; ref: string } | null {
  const text = link.trim();
  const raw = /^https?:\/\/raw\.githubusercontent\.com\/([^/?#]+)\/([^/?#]+)\/(?:refs\/heads\/)?([^/?#]+)\/([^?#]+)/i.exec(text);
  const [, owner, name, ref, path] = raw ?? /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)\/([^/?#]+?)(?:\.git)?(?:\/(?:blob|raw)\/([^/?#]+)\/([^?#]+))?\/?(?:[?#].*)?$/i.exec(text) ?? /^([A-Za-z\d][A-Za-z\d-]*)\/([\w.-]+)$/.exec(text) ?? [];
  if (!owner || !REPO.test(`${owner}/${name}`)) return null;
  try {
    const at = { repo: `${owner}/${name}`, ref: ref ? decodeURIComponent(ref) : "HEAD", file: path && decodeURIComponent(path) };
    return at.file && !valid({ ...at, file: at.file }) ? null : at;
  } catch {
    return null;
  }
}

export const MOST = 20_000_000;
async function ask(url: string): Promise<Response> {
  const res = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => { throw new Error("GitHub can't be reached. Are you online?"); });
  if (res.ok) return res;
  if (res.status === 404) throw new Error(`It is not there. Is the repository public, and is the file on this branch?${hub() ? " If it is a private one of yours, choose it first, with “Repository for all apps”." : ""}`);
  if (res.status === 403 || res.status === 429) throw new Error("GitHub allows 60 questions an hour without a login, and they are used up. Try again later.");
  throw new Error(`GitHub answered ${res.status}. Try again.`);
}
const isMine = (at: OnGitHub, ref: string) => !!hub() && at.repo === chosenRepo() && (ref === "HEAD" || /^[0-9a-f]{40,64}$/.test(ref));
/** First from Md2Magic. Who is not signed in there can still read what is public. */
async function mineOr<T>(mine: () => Promise<T>, open: () => Promise<T>): Promise<T> {
  try { return await mine(); } catch (why) { return open().catch(() => { throw why; }); }
}
export const textOf = (at: OnGitHub, ref = at.ref): Promise<string> => (isMine(at, ref) ? mineOr(() => askRepo<string>("file", at.file, ref === "HEAD" ? undefined : ref), () => openText(at, ref)) : openText(at, ref));
async function openText(at: OnGitHub, ref: string): Promise<string> {
  const text = await (await ask(`https://raw.githubusercontent.com/${at.repo}/${inUrl(ref)}/${inUrl(at.file)}`)).text();
  if (text.length > MOST) throw new Error("This file is too large to show.");
  return text;
}
/** Another file of the same repository, whose path is from the first file. */
export function beside(at: OnGitHub, ref = at.ref) {
  return (path: string): Promise<string> => {
    const file = at.file.split("/").slice(0, -1);
    for (const p of path.split("/")) if (p === "..") { if (!file.length) throw new Error("It is outside of the repository."); file.pop(); } else file.push(p);
    const other = { ...at, file: file.join("/") };
    if (!isPath(other.file)) throw new Error("This is not a path.");
    return textOf(other, ref);
  };
}

interface Commit { sha: string; html_url: string; commit: { message: string; author?: { name?: string; date?: string } }; author?: { login?: string } | null }
const PAGE = 100;
/** The commits that changed the file, the newest first. */
export const versionsOf = (at: OnGitHub): Promise<Version[]> => (isMine(at, at.ref) ? mineOr(() => myVersions(at), () => openVersions(at)) : openVersions(at));
async function myVersions(at: OnGitHub): Promise<Version[]> {
  const all = await askRepo<{ id: string; message: string; author: string; avatar: string; date: string }[]>("versions", at.file);
  return all.map((v, i) => ({ id: v.id, title: v.message, author: v.author || "Someone", date: v.date, url: `https://github.com/${at.repo}/commit/${v.id}`, ...(all.length < 150 && { number: all.length - i }) }));
}
async function openVersions(at: OnGitHub): Promise<Version[]> {
  const all: Commit[] = [];
  let complete = false;
  for (let page = 1; page <= 3 && !complete; page++) {
    const got = (await (await ask(`https://api.github.com/repos/${at.repo}/commits?path=${encodeURIComponent(at.file)}&sha=${encodeURIComponent(at.ref)}&per_page=${PAGE}&page=${page}`)).json()) as Commit[];
    all.push(...got);
    complete = got.length < PAGE;
  }
  return all.map((c, i) => {
    const [title, ...rest] = c.commit.message.split("\n");
    return { id: c.sha, title, text: rest.join("\n").replace(/^(co-authored-by|signed-off-by|claude-session):.*$/gim, "").trim() || undefined, author: c.commit.author?.name || c.author?.login || "Someone", date: c.commit.author?.date ?? "", url: c.html_url, ...(complete && { number: all.length - i }) };
  });
}

const NAMED = /(openapi|swagger|api[-_.]?(docs?|spec|schema|definition))[^/]*\.(ya?ml|json)$/i;
/** The files of a repository that can be an API, the most likely first. */
export async function filesOf(repo: string, ref = "HEAD"): Promise<string[]> {
  const { tree } = (await (await ask(`https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`)).json()) as { tree: { path: string; type: string }[] };
  const files = tree.filter((f) => f.type === "blob" && /\.(ya?ml|json)$/i.test(f.path) && !/(^|\/)(node_modules|vendor|test|tests|fixtures|__tests__)\//i.test(f.path)).map((f) => f.path);
  const rank = (p: string) => (/(^|\/)(openapi|swagger)\.(ya?ml|json)$/i.test(p) ? 0 : 1) * 100 + p.split("/").length;
  return files.filter((p) => NAMED.test(p) || /(^|\/)(openapi|swagger|api-?specs?|spec)\/[^/]+$/i.test(p) || /(^|\/)api\.(ya?ml|json)$/i.test(p)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).slice(0, 100);
}
export const blobUrl = (at: OnGitHub, ref = at.ref) => `https://github.com/${at.repo}/blob/${inUrl(ref)}/${inUrl(at.file)}`;
