import { useSyncExternalStore } from "react";

/**
 * In Md2Magic, all apps work in one repository, which is chosen once. Md2Magic keeps its name in a cookie for its own
 * address and those below it, so this only does something at docs.…, slides.… and arch.… there. It is only a name:
 * what may be read with it is up to the login, on the server.
 */
const NAME = "md2magic_repo";
const suite = () => (typeof location === "undefined" ? undefined : /^(?:docs|slides|arch)\.(.+)$/.exec(location.hostname)?.[1]);

/** The repository of all apps. Empty when none is chosen, and outside of Md2Magic. */
export function sharedRepo(): string {
  if (!suite()) return "";
  return /(?:^|;\s*)md2magic_repo=([\w.-]+\/[\w.-]+)(?:;|$)/.exec(document.cookie)?.[1] ?? "";
}

/** A link opened a file of this one, so the other apps go there too. */
export function shareRepo(repo: string) {
  const domain = suite();
  if (!domain || repo === sharedRepo() || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return;
  document.cookie = `${NAME}=${repo}; Domain=${domain}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  dispatchEvent(new Event("md2magic:chosen"));
}

const tellAny = (tell: () => void) => {
  const events = ["md2magic:repo", "md2magic:chosen"];
  for (const e of events) addEventListener(e, tell);
  return () => { for (const e of events) removeEventListener(e, tell); };
};
export const useSharedRepo = () => useSyncExternalStore(tellAny, sharedRepo, () => "");

/** What the list of files shows: the shared one, and those with work that would be lost from view. */
export const shownRepos = (shared: string, busy: string[]) => [...new Set([shared, ...busy])];
