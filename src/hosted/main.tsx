import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Still } from "@/components/diagram";
import { setDark } from "@/components/theme";
import { addressOf, type Place, useHref } from "@/lib/address";
import { connect, type FromPage, hear, type Start, tell, type ToPage } from "@/lib/host";
import { keyOf, NotRead, useDb } from "@/lib/use-db";
import { Database } from "@/pages/database";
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
  void client.invalidateQueries({ queryKey: ["db", keyOf(place), ""] });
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
  return <Database address={address} place={place} />;
}
/** Only the drawing. While somebody writes, the last one without a mistake stays. */
function Part() {
  const { data, error } = useDb(place);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new ResizeObserver(() => tell({ type: "size", height: Math.ceil(el.current!.getBoundingClientRect().height) }));
    watch.observe(el.current!);
    return () => watch.disconnect();
  }, []);
  return <div ref={el}>{error && <p className="px-4 py-3 text-sm">{error instanceof NotRead && <span className="font-medium">Line {error.problems[0].line}. </span>}{error.message}</p>}{data && <Still schema={data.schema} />}</div>;
}
createRoot(box).render(<QueryClientProvider client={client}>{start.still ? <Part /> : <Page />}</QueryClientProvider>);

let last = "";
new MutationObserver(() => {
  const title = box.querySelector("main h1")?.textContent ?? "";
  const error = box.querySelector("main > .bg-removed\\/10")?.textContent ?? undefined;
  if (title + error !== last) { last = title + error; tell({ type: "shown", title, error }); }
}).observe(box, { childList: true, subtree: true, characterData: true });
