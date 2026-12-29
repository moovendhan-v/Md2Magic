import { local } from "./local.ts";
import { partsIn, type Part } from "./parts.ts";
import { pathFrom } from "./refs.ts";

/**
 * The repository that all apps of Md2Magic work in. Someone chooses it once, and Md2Magic keeps its name in a cookie.
 * The login stays with Md2Magic: a frame of it is asked for the files, and this page only gets their text.
 */
const suite = /^(?:video|image)\.(.+)$/.exec(location.hostname)?.[1];
/** Where Md2Magic is. Empty on a website of its own, which has no login. */
export const HUB = suite && !local ? `${location.protocol}//${suite}${location.port && `:${location.port}`}` : "";
export const chosenRepo = () => (HUB && /(?:^|;\s*)md2magic_repo=([\w.-]+\/[\w.-]+)(?:;|$)/.exec(document.cookie)?.[1]) || "";

const FROM = "md2image-from";
/** The file of the repository that is open here: where it is, and its text when it was opened or saved. */
export interface Opened { repo: string; path: string; base: string }
export function opened(): Opened | undefined {
  try {
    const from = JSON.parse(localStorage.getItem(FROM) ?? "null") as Opened | null;
    return from?.repo && from.repo === chosenRepo() ? from : undefined;
  } catch { return undefined; }
}
export const openPath = () => opened()?.path ?? "";
/** Without a path, what is here did not come from the repository. */
export const setOpened = (path?: string, base = "") => { try { if (path) localStorage.setItem(FROM, JSON.stringify({ repo: chosenRepo(), path, base })); else localStorage.removeItem(FROM); } catch { /* Then links are read from the top of the repository, and it is saved as a new file. */ } };
/** Another repository for all apps. Every address below Md2Magic reads this cookie, which is only a name. */
function choose(repo: string) {
  document.cookie = `md2magic_repo=${repo}; Domain=${suite}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}
/** The file that a link of Md2Magic opens here: `?repo=ada/shop&file=talks/launch.md`. */
export const wanted = (() => {
  if (!HUB) return undefined;
  const q = new URLSearchParams(location.search);
  const [repo, path] = [q.get("repo") ?? "", q.get("file") ?? ""];
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/\.(md|markdown)$/i.test(path)) return undefined;
  history.replaceState(null, "", location.pathname + location.hash);
  if (repo !== chosenRepo()) choose(repo);
  return path;
})();

let frame: Promise<Window> | undefined;
const open = () => (frame ??= new Promise((done, fail) => {
  const el = Object.assign(document.createElement("iframe"), { src: `${HUB}/shelf`, title: "Reads files of your repository", tabIndex: -1, hidden: true });
  const timer = setTimeout(() => { frame = undefined; el.remove(); fail(new Error("Md2Magic doesn't answer. Are you online?")); }, 25_000);
  const hear = (e: MessageEvent) => {
    if (e.source !== el.contentWindow || e.origin !== HUB || e.data?.type !== "md2magic:ready") return;
    clearTimeout(timer);
    window.removeEventListener("message", hear);
    done(el.contentWindow!);
  };
  window.addEventListener("message", hear);
  document.body.append(el);
}));
/** The text of a file of the repository. */
export async function ask(path: string): Promise<string> {
  const to = await open();
  const id = crypto.randomUUID();
  return new Promise((done, fail) => {
    const end = (then: () => void) => { clearTimeout(timer); window.removeEventListener("message", hear); then(); };
    const timer = setTimeout(() => end(() => fail(new Error(`${path} takes too long.`))), 25_000);
    const hear = (e: MessageEvent) => {
      if (e.source !== to || e.origin !== HUB || e.data?.type !== "md2magic:answer" || e.data.id !== id) return;
      end(() => (typeof e.data.value === "string" ? done(e.data.value) : fail(new Error(`${path}: ${e.data.error ?? "it can't be read."}`))));
    };
    window.addEventListener("message", hear);
    to.postMessage({ type: "md2magic:ask", id, what: "file", path }, HUB);
  });
}

async function textAt(path: string): Promise<string> {
  if (/^https:\/\//i.test(path)) {
    const answer = await fetch(path.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, "https://raw.githubusercontent.com/$1/"), { credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => null);
    if (!answer?.ok) throw new Error(`There is no file at ${path}, or it is private.`);
    return answer.text();
  }
  if (local) {
    const file = await local.beside(path);
    if (!file) throw new Error(`There is no file “${path}” beside this one.`);
    return file.text();
  }
  if (!HUB) throw new Error(`“${path}” is a file of a repository. Open md2image in Md2Magic to use it.`);
  if (!chosenRepo()) throw new Error(`Choose the repository that has “${path}”, at the bottom left.`);
  const near = pathFrom(openPath(), path);
  if (near === null) throw new Error(`“${path}” is not in this repository.`);
  // Also from the top of the repository, for a text that did not come from there.
  return ask(near).catch((e) => { if (near === path) throw e; return ask(path).catch(() => { throw e; }); });
}
const known = new Map<string, Promise<Part[]>>();
/** What another file has. It is read once, until someone comes back to this page. */
export function partsAt(path: string): Promise<Part[]> {
  const key = `${chosenRepo()} ${openPath()} ${path}`;
  if (!known.has(key)) {
    const all = textAt(path).then((t) => partsIn(t, path.split("/").pop()));
    known.set(key, all);
    all.catch(() => known.delete(key));
  }
  return known.get(key)!;
}
export const forgetFiles = () => known.clear();
/** A picture beside another file. In the browser it is known by its name alone. */
export const pictureAt = (path: string, src: string) => (local ? pathFrom(path, src) ?? src : src.split("/").pop()!);
