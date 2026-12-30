import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { setDark } from "@/components/theme";
import { addressOf, type Place, useHref } from "@/lib/address";
import { connect, type FromPage, hear, type Start, tell, type ToPage } from "@/lib/host";
import { keyOf } from "@/lib/use-api";
import { ApiPage } from "@/pages/api";
import "../index.css";

/* The same page as on the website, inside of a program such as VS Code. */

declare function acquireVsCodeApi(): { postMessage(message: FromPage): void };
const vscode = typeof acquireVsCodeApi === "function" ? acquireVsCodeApi() : undefined;
// The editor has styles of its own for simple pages, which would change this one.
document.getElementById("_defaultStyles")?.remove();
const box = document.getElementById("root")!;
const start = JSON.parse(box.dataset.start!) as Start;
connect(start, (m) => (vscode ? vscode.postMessage(m) : parent.postMessage(m, "*")));

const place: Place = { from: "program", name: start.file };
const client = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });
addEventListener("message", ({ data, source, origin }: MessageEvent<ToPage>) => {
  if (vscode ? origin !== location.origin : source !== parent) return;
  if (hear(data)) return;
  if (data.type === "dark") return setDark(data.dark, false);
  void client.invalidateQueries({ queryKey: ["api", keyOf(place), ""] });
  void client.invalidateQueries({ queryKey: ["past", keyOf(place)] });
  if (data.type === "versions") void client.invalidateQueries({ queryKey: ["versions", keyOf(place)] });
});

// A page in a frame may not use the clipboard, and the keys of the program do not reach it.
if (!vscode) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text: string) => tell({ type: "copy", text }) } });
  addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.defaultPrevented || /^[acvxyz]$/i.test(e.key)) return;
    const { key, code, ctrlKey, metaKey, shiftKey, altKey } = e;
    e.preventDefault();
    tell({ type: "key", key, code, ctrlKey, metaKey, shiftKey, altKey });
  });
}

// VS Code follows every link it sees. Those that this page has followed are not for it.
document.body.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a");
  if (e.defaultPrevented) e.stopPropagation();
  else if (a && !vscode && /^https?:/.test(a.href)) { e.preventDefault(); tell({ type: "open", url: a.href }); }
});

if (vscode) {
  const follow = () => setDark(!/\bvscode-(high-contrast-)?light\b/.test(document.body.className), false);
  follow();
  new MutationObserver(follow).observe(document.body, { attributes: true, attributeFilter: ["class"] });
} else setDark(start.dark, false);

function Page() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, "https://page"); return { ...addressOf(u.search, ""), place }; }, [href]);
  useEffect(() => tell({ type: "ready" }), []);
  return <ApiPage address={address} place={place} />;
}
createRoot(box).render(<QueryClientProvider client={client}><Page /></QueryClientProvider>);

let last = "";
new MutationObserver(() => {
  const title = box.querySelector("main h1")?.textContent ?? "";
  const error = box.querySelector("main .bg-removed\\/10")?.textContent ?? undefined;
  if (title + error !== last) { last = title + error; tell({ type: "shown", title, error }); }
}).observe(box, { childList: true, subtree: true, characterData: true });
