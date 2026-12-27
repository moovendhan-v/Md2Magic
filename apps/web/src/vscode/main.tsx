import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { ExternalLink, Search } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { FileView } from "@/components/file-view";
import { SmoothToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { answerWith, fileQuery } from "@/lib/api";
import { translationOf } from "@/lib/languages";
import type { FromPage, Start, ToPage } from "./protocol";
import "../index.css";

declare function acquireVsCodeApi(): { postMessage(message: FromPage): void };
const vscode = acquireVsCodeApi();
// The editor has styles of its own for simple pages, which would change this one.
document.getElementById("_defaultStyles")?.remove();
const box = document.getElementById("root")!;
const start = JSON.parse(box.dataset.start!) as Start;

const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchInterval: false, refetchOnWindowFocus: false } } });
const answers = new Map<number, (r: Response) => void>();
const typing = new Set<() => void>();
let asked = 0;
answerWith((url) => new Promise((done) => {
  answers.set(++asked, done);
  vscode.postMessage({ type: "ask", id: asked, url });
}));
addEventListener("message", ({ data, origin }: MessageEvent<ToPage>) => {
  // The apps in the frames write from their own addresses.
  if (origin !== location.origin) return;
  if (data.type === "answer") {
    answers.get(data.id)?.(new Response(data.data instanceof Uint8Array ? (data.data as Uint8Array<ArrayBuffer>) : JSON.stringify(data.data), { status: data.status }));
    answers.delete(data.id);
  } else if (data.type === "text") {
    client.setQueryData(fileQuery(start.repo, start.file).queryKey, { text: data.text });
    for (const tell of typing) tell();
  } else if (data.type === "versions") void client.invalidateQueries({ queryKey: ["versions", start.repo, start.file] });
});

// Links that the extension follows, before the editor or the router looks at them.
addEventListener("click", (e) => {
  const href = (e.target as Element).closest?.("a")?.getAttribute("href") ?? "";
  const edit = /^md2magic-edit:(\w+)/.exec(href);
  if (!edit && !href.startsWith("/file?")) return;
  e.preventDefault();
  e.stopPropagation();
  const query = new URLSearchParams(href.slice(href.indexOf("?")));
  if (edit) vscode.postMessage({ type: "edit", as: edit[1], part: query.has("part") ? Number(query.get("part")) : undefined });
  else vscode.postMessage({ type: "open", file: query.get("file") ?? "" });
}, true);
const find = () => vscode.postMessage({ type: "find" });

const isDark = () => !/\bvscode-(high-contrast-)?light\b/.test(document.body.className);
/** As dark or light as the editor, also when that is changed. */
function useEditorTheme() {
  const { setTheme } = useTheme();
  useEffect(() => {
    const follow = () => setTheme(isDark() ? "dark" : "light");
    follow();
    const watch = new MutationObserver(follow);
    watch.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, [setTheme]);
}

/** After the last letter was typed, the voice for a tour waits this long. */
const QUIET = 4000;

function Page() {
  useEditorTheme();
  const [version, setVersion] = useState<string>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tell = () => {
      setBusy(true);
      clearTimeout(timer);
      timer = setTimeout(() => setBusy(false), QUIET);
    };
    typing.add(tell);
    return () => {
      typing.delete(tell);
      clearTimeout(timer);
    };
  }, []);
  const header = (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:px-4">
      <span className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"><img src={start.logo} alt="" width={28} height={28} /> <span className="max-sm:sr-only">Md2Magic</span></span>
      <span className="flex-1" />
      <button type="button" onClick={find} aria-label="Find a file" className="flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:w-64"><Search className="size-4 shrink-0" aria-hidden /> <span className="flex-1 truncate text-left max-md:hidden">Find a file</span></button>
      <SmoothToggle />
    </header>
  );
  return <FileView local busy={busy} repo={start.repo} file={start.file} version={version} onVersion={setVersion} header={header}
    // Each translation has a tab of its own.
    onLanguage={(file, lang) => vscode.postMessage({ type: "open", file: (lang && translationOf(file, lang)) || file })}
    actions={() => start.web && <Button variant="outline" asChild><a href={start.web} title="Open it on the Md2Magic website, where it can be shared with a link"><ExternalLink /> Open on the web</a></Button>} />;
}

// The parts of the website need a router for their links. Here there is one page.
const router = createRouter({ routeTree: createRootRoute({ component: Page }), history: createMemoryHistory({ initialEntries: ["/"] }), defaultNotFoundComponent: Page });
createRoot(box).render(
  <ThemeProvider attribute="class" defaultTheme={isDark() ? "dark" : "light"} enableSystem={false} disableTransitionOnChange>
    <QueryClientProvider client={client}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>
  </ThemeProvider>,
);
const drawn = new MutationObserver(() => tellShown());
let last = -1;
function tellShown() {
  const topics = document.querySelectorAll("[data-topic]").length;
  if (topics !== last) vscode.postMessage({ type: "shown", topics: (last = topics) });
}
drawn.observe(box, { childList: true, subtree: true });
