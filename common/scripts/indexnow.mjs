// Tells Bing and the other search engines of https://www.indexnow.org which pages changed, from the sitemaps of the live websites.
// Google is not one of them: it reads the sitemaps itself. Run by .github/workflows/indexnow.yml
//   node common/scripts/indexnow.mjs          pages that changed in the last 30 hours
//   node common/scripts/indexnow.mjs --all    every page
//   … --dry                                   only says which
import { pathToFileURL } from "node:url";

/** Not a secret: each website shows it at /<key>.txt, and that proves the message comes from its owner. */
export const KEY = "cybertechmind-sites-indexnow";
const SITES = ["profile", "md2magic", "md2docs", "md2slides", "md2arch", "md2db", "md2api", "md2video", "md2image"].map((name) => `https://${name}.cybertechmind.com`);
/** A day, and some time for a late start: no change is missed between two runs. */
const RECENT = 30 * 3600_000;

/** The pages of a sitemap that changed after this time. Without a time, all. */
export function pagesIn(sitemap, after) {
  return [...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].flatMap(([, entry]) => {
    const url = /<loc>([^<]+)/.exec(entry)?.[1];
    const date = Date.parse(/<lastmod>([^<]+)/.exec(entry)?.[1] ?? "");
    return url && (after === undefined || date > after) ? [url] : [];
  });
}

async function tell(site, { all, dry }) {
  const get = async (path) => {
    const res = await fetch(site + path, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return res.text();
  };
  const urlList = pagesIn(await get("/sitemap.xml"), all ? undefined : Date.now() - RECENT);
  if (!urlList.length) return "nothing new";
  if ((await get(`/${KEY}.txt`)).trim() !== KEY) throw new Error(`/${KEY}.txt is not the key`);
  if (!dry) {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(site).host, key: KEY, urlList }),
      signal: AbortSignal.timeout(20_000),
    });
    // 200: taken. 202: taken, and the key is still being checked.
    if (!res.ok) throw new Error(`IndexNow answered ${res.status} ${(await res.text()).slice(0, 200)}`);
  }
  return `${dry ? "would send" : "sent"} ${urlList.length}:\n  ${urlList.join("\n  ")}`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const options = { all: process.argv.includes("--all"), dry: process.argv.includes("--dry") };
  // One website that doesn't answer does not stop the others.
  for (const site of SITES) {
    try {
      console.log(`${site}: ${await tell(site, options)}`);
    } catch (error) {
      console.error(`${site}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
