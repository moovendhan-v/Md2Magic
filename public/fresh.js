// A page must not stay white because a new version was just put online: for a moment, one of its files can be missing,
// and a browser may keep that wrong answer. Then the files are asked for again, past what the browser has kept, and
// the page is loaded once they are right. When someone already works here, they decide about it themselves.
(() => {
  const KEY = "fresh", MOST = 3;
  let busy = false;
  const root = () => document.getElementById("root");
  const isOurs = (url) => url.startsWith(location.origin + "/") && /\.(js|css)$/.test(new URL(url).pathname);
  const files = new Set();
  const all = () => {
    for (const e of document.querySelectorAll("script[src], link[rel=stylesheet], link[rel=modulepreload]")) files.add(e.src || e.href);
    for (const e of performance.getEntriesByType("resource")) files.add(e.name);
    return [...files].filter(isOurs);
  };
  const isRight = (url) => fetch(url, { cache: "reload" }).then((r) => r.ok && /javascript|css/.test(r.headers.get("content-type") || ""), () => false);
  /** How often the page was loaded again in the last two minutes. Null if this can't be counted: then it is not done. */
  const count = (add) => {
    try {
      const recent = JSON.parse(sessionStorage.getItem(KEY) || "[]").filter((t) => Date.now() - t < 120_000);
      if (add) sessionStorage.setItem(KEY, JSON.stringify([...recent, Date.now()]));
      return recent.length;
    } catch { return null; }
  };
  const say = (text) => {
    if (document.getElementById("fresh")) return;
    const bar = Object.assign(document.createElement("div"), { id: "fresh" });
    bar.setAttribute("role", "alert");
    bar.style.cssText = "position:fixed;z-index:2147483647;left:50%;bottom:20px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:10px 10px 10px 16px;border-radius:12px;background:#18181b;color:#fafafa;border:1px solid #3f3f46;box-shadow:0 8px 30px #0006;font:14px/1.4 system-ui,sans-serif";
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: "Reload" });
    button.style.cssText = "flex:none;min-height:36px;padding:0 14px;border:0;border-radius:8px;background:#fafafa;color:#18181b;font:600 14px system-ui,sans-serif;cursor:pointer";
    button.onclick = () => { button.disabled = true; void Promise.all(all().map(isRight)).then(() => location.reload()); };
    bar.append(text, button);
    document.body.append(bar);
  };
  const mend = async () => {
    if (busy) return;
    busy = true;
    const before = count();
    if (before === null || before >= MOST) return say("This page can't be loaded right now.");
    // Also without all files after some time: then the page itself is the old one, and a new one names others.
    for (let i = 0; i < 5; i++) {
      await new Promise((done) => setTimeout(done, i ? 1500 : 200));
      if ((await Promise.all(all().map(isRight))).every(Boolean)) break;
    }
    count(true);
    location.reload();
  };
  // A file that the page itself names. These errors don't bubble.
  addEventListener("error", ({ target: t }) => {
    if (t === window || !t || !/^(SCRIPT|LINK)$/.test(t.tagName) || t.rel === "icon" || !isOurs(t.src || t.href || "")) return;
    if (t.tagName === "SCRIPT" || !root()?.childElementCount) void mend();
  }, true);
  // A part that is loaded later. Vite says so.
  addEventListener("vite:preloadError", (e) => {
    const url = /https?:\/\/[^\s'"]+/.exec(e.payload?.message || "")?.[0];
    if (url) files.add(url);
    // Without it, some pages have nothing to show at all.
    setTimeout(() => (root()?.childElementCount ? say("There is a new version of this page.") : void mend()), 400);
  });
})();
