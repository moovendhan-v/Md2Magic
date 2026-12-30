import { program } from "./host.ts";

/*
 * The repository that all apps of Md2Magic work in. Someone chooses it once, and Md2Magic keeps its name in a cookie.
 * The login stays with Md2Magic: a frame of it is asked for the files, and this page only gets their text.
 */
const suite = typeof location === "undefined" ? undefined : /^api\.(.+)$/.exec(location.hostname)?.[1];
/** Where Md2Magic is. Empty on a website of its own, which has no login. */
const HUB = suite ? `${location.protocol}//${suite}${location.port && `:${location.port}`}` : "";
export const hub = () => (program() ? "" : HUB);
export const chosenRepo = () => (hub() && /(?:^|;\s*)md2magic_repo=([\w.-]+\/[\w.-]+)(?:;|$)/.exec(document.cookie)?.[1]) || "";

let frame: Promise<Window> | undefined;
const open = () => (frame ??= new Promise((done, fail) => {
  const el = Object.assign(document.createElement("iframe"), { src: `${HUB}/shelf`, title: "Reads files of your repository", tabIndex: -1, hidden: true });
  const timer = setTimeout(() => { frame = undefined; el.remove(); fail(new Error("Md2Magic doesn't answer. Are you online?")); }, 25_000);
  const hear = (e: MessageEvent) => {
    if (e.source !== el.contentWindow || e.origin !== HUB || e.data?.type !== "md2magic:ready") return;
    clearTimeout(timer);
    removeEventListener("message", hear);
    done(el.contentWindow!);
  };
  addEventListener("message", hear);
  document.body.append(el);
}));
/** A file of the chosen repository, or the commits that changed it. */
export async function askRepo<T>(what: "file" | "versions", path: string, version?: string): Promise<T> {
  const to = await open();
  const id = crypto.randomUUID();
  return new Promise((done, fail) => {
    const end = (then: () => void) => { clearTimeout(timer); removeEventListener("message", hear); then(); };
    const timer = setTimeout(() => end(() => fail(new Error(`${path} takes too long.`))), 25_000);
    const hear = (e: MessageEvent) => {
      if (e.source !== to || e.origin !== HUB || e.data?.type !== "md2magic:answer" || e.data.id !== id) return;
      end(() => ("value" in e.data ? done(e.data.value as T) : fail(new Error(`${path}: ${e.data.error ?? "it can't be read."}`))));
    };
    addEventListener("message", hear);
    to.postMessage({ type: "md2magic:ask", id, what, path, version }, HUB);
  });
}
