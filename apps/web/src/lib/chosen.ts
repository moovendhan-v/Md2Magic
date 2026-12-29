import { useSyncExternalStore } from "react";

/**
 * The one repository that all apps work in. It is a cookie of this address and those below it, so that every app of
 * the suite knows it when it opens. It is only a name: what may be read with it is up to the login, on the server.
 */
export const CHOSEN = "md2magic_repo";
export const isRepo = (name: unknown): name is string => typeof name === "string" && /^[\w.-]+\/[\w.-]+$/.test(name);
export function chosenRepo(): string | undefined {
  const found = document.cookie.split(/;\s*/).find((c) => c.startsWith(`${CHOSEN}=`))?.slice(CHOSEN.length + 1);
  return isRepo(found) ? found : undefined;
}
const listeners = new Set<() => void>();
export function chooseRepo(repo: string) {
  if (!isRepo(repo) || repo === chosenRepo()) return;
  // Not on a server that is only reached by a number, where there are no addresses below it.
  const domain = /^[\d.:[\]]+$/.test(location.hostname) ? "" : `; Domain=${location.hostname}`;
  document.cookie = `${CHOSEN}=${repo}${domain}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  for (const tell of listeners) tell();
}
/** Another tab may have chosen another one. */
export const useChosenRepo = () => useSyncExternalStore((tell) => {
  listeners.add(tell);
  addEventListener("focus", tell);
  return () => { listeners.delete(tell); removeEventListener("focus", tell); };
}, chosenRepo);
