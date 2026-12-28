import { linkIn } from "./canvas.ts";
import { codeOf } from "./languages.ts";

/**
 * Files of public repositories, which a browser gets from GitHub itself: without a login, and without this website's
 * server. The address /view?repo=OWNER/NAME&file=PATH opens one.
 */
export interface OnGitHub {
  repo: string;
  file: string;
  /** A branch, a tag or a commit. "HEAD" is the main branch. */
  ref: string;
  /** What it is compared with, by topic: the file at this commit. */
  base?: string;
  /** Another language than that of the file. */
  lang?: string;
}
const RAW = "https://raw.githubusercontent.com";
const SITE = "https://md2magic.cybertechmind.com";
/** Where voices are kept that are not beside their files. */
const VOICES = "md2magic-voice";
const MOST = 2_000_000;
const MOST_VOICE = 12_000_000;
const REPO = /^[A-Za-z\d][A-Za-z\d-]*\/(?!\.{1,2}$)[\w.-]+$/;
const FILE = /\.(md|markdown|arch|dbml|ya?ml|json)$/i;
/** Neither can lead to another repository. */
const isPath = (s: string) => s.length > 0 && s.length < 1000 && !/[\\\0-\x1f]/.test(s) && s.split("/").every((p) => p && p !== "." && p !== "..");
const isRef = (s: string) => isPath(s) && !/[\s~^:?*[]/.test(s);
const inUrl = (path: string) => path.split("/").map(encodeURIComponent).join("/");

/** What this address asks for. Undefined without a repository; null when it can't be one. */
export function fromAddress(search: string): OnGitHub | null | undefined {
  const q = new URLSearchParams(search);
  const repo = q.get("repo");
  if (repo === null) return undefined;
  const [file, ref, base] = [q.get("file") || "README.md", q.get("ref") || "HEAD", q.get("base") || undefined];
  const lang = codeOf(q.get("lang"));
  return REPO.test(repo) && isPath(file) && FILE.test(file) && isRef(ref) && (!base || isRef(base)) ? { repo, file, ref, base, ...(lang && { lang }) } : null;
}
/** What a link to a file or a repository on GitHub points to. A branch with a "/" in its name is not told from a folder. */
export function fromLink(link: string): OnGitHub | null {
  const [, owner, name, ref, path] = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)\/([^/?#]+?)(?:\.git)?(?:\/blob\/([^/?#]+)\/([^?#]+))?\/?(?:[?#].*)?$/i.exec(link.trim()) ?? [];
  if (!owner) return null;
  try {
    const at = { repo: `${owner}/${name}`, file: path ? decodeURIComponent(path) : "README.md", ref: ref && !/^(main|master)$/.test(ref) ? decodeURIComponent(ref) : "HEAD" };
    return fromAddress(viewUrl(at).split("?")[1]) ?? null;
  } catch {
    return null; // A "%" that stands for nothing.
  }
}

/** The page for it. `tour` offers the tour first. */
export function viewUrl({ repo, file, ref, base, lang }: OnGitHub, tour = false) {
  const part = (s: string) => encodeURIComponent(s).replaceAll("%2F", "/").replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  return `${SITE}/view?repo=${part(repo)}&file=${part(file)}${ref === "HEAD" ? "" : `&ref=${part(ref)}`}${base ? `&base=${part(base)}` : ""}${lang ? `&lang=${lang}` : ""}${tour ? "&tour" : ""}`;
}
export const blobUrl = ({ repo, file, ref }: OnGitHub) => `https://github.com/${repo}/blob/${inUrl(ref)}/${inUrl(file)}`;
export const BADGE = `${SITE}/_md2magic/badge.svg`;
/** To be put into a README. */
export const badgeOf = (at: OnGitHub) => `[![Take a tour](${BADGE})](${viewUrl(at, true)})`;

const rawUrl = (repo: string, ref: string, path: string) => `${RAW}/${repo}/${inUrl(ref)}/${inUrl(path)}`;
/** A picture beside the file, or undefined if it is not in the repository. */
export function pictureOf(src: string, at: OnGitHub): string | undefined {
  const { href } = linkIn(src, at);
  const start = `https://github.com/${at.repo}/blob/HEAD/`;
  return href.startsWith(start) && !/^[a-z][a-z\d+.-]*:/i.test(src) ? `${RAW}/${at.repo}/${inUrl(at.ref)}/${href.slice(start.length)}` : undefined;
}

export class NotThere extends Error {}
export async function textOnGitHub(at: OnGitHub): Promise<string> {
  const res = await fetch(rawUrl(at.repo, at.ref, at.file), { credentials: "omit", referrerPolicy: "no-referrer" });
  if (res.status === 404) throw new NotThere("Not there");
  if (!res.ok) throw new Error(res.status === 429 ? "GitHub is getting many requests from your network. Try again in a few minutes." : `GitHub answered ${res.status}`);
  const text = await res.text();
  if (text.length > MOST) throw new Error("It is too large to show.");
  return text;
}
/** The voice saved with it. The one that was made for this very text is right; without one, the one beside the file has most of it. */
export async function voiceOnGitHub(at: OnGitHub, hash: string, hashIn: (voice: Uint8Array<ArrayBuffer>) => string | undefined): Promise<Uint8Array<ArrayBuffer> | null> {
  const get = async (ref: string) => {
    const res = await fetch(rawUrl(at.repo, ref, `${at.file}.voice`), { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!res.ok || Number(res.headers.get("content-length")) > MOST_VOICE) return null;
    return new Uint8Array(await res.arrayBuffer());
  };
  const near = await get(at.ref);
  if (near && hashIn(near) === hash) return near;
  const far = await get(VOICES);
  return far && (!near || hashIn(far) === hash) ? far : near;
}
