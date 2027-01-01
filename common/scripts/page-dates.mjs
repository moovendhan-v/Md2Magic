// When the files a page is made from last changed on this branch, for the sitemaps. Search engines only trust dates that are
// true, so without the history there is no date: Cloudflare may clone only the last commit, and the rest is fetched there.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 90_000 }).trim();

let complete;
function hasHistory() {
  const shallow = () => git("rev-parse", "--is-shallow-repository") === "true";
  try {
    // Only the list of changes, without the old files.
    if (shallow() && process.env.WORKERS_CI) git("fetch", "--unshallow", "--filter=blob:none", "origin");
    return !shallow();
  } catch {
    return false;
  }
}

/** Such as "2027-01-01T05:41:04+00:00". The files are seen from the folder that is built. A merge counts as the change. */
export function changedOn(...files) {
  const lost = files.filter((f) => !existsSync(f));
  if (lost.length) throw new Error(`There is no ${lost.join(" and no ")}`);
  complete ??= hasHistory();
  // A file that is not committed yet has no date either.
  return (complete && git("log", "-1", "--first-parent", "--format=%cI", "--", ...files)) || undefined;
}

/** The dates of several pages, as text for `env` in a Next.js config: { "/about": ["src/app/about"] } */
export const pageDates = (pages) => JSON.stringify(Object.fromEntries(Object.entries(pages).map(([path, files]) => [path, changedOn(...files)])));
