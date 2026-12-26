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

void (async () => {
  const bytes = Uint8Array.from(atob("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"), (c) => c.charCodeAt(0));
  const a = new Audio();
  const can = ["audio/webm; codecs=opus", "audio/webm", "audio/ogg; codecs=opus", "audio/ogg; codecs=vorbis", "audio/mp4; codecs=opus", "audio/wav", "audio/flac", "audio/mpeg"].map((t) => t + "=" + a.canPlayType(t));
  const web = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(bytes.slice().buffer).then((d) => "decoded " + d.duration, (e) => "no " + e);
  const dec = typeof AudioDecoder === "undefined" ? "none" : JSON.stringify((await AudioDecoder.isConfigSupported({ codec: "opus", sampleRate: 48000, numberOfChannels: 1 })).supported);
  const play = await new Promise((done) => { a.onloadedmetadata = () => done("metadata " + a.duration); a.onerror = () => done("error " + a.error?.message); a.src = URL.createObjectURL(new Blob([bytes], { type: "audio/webm" })); setTimeout(() => done("late"), 4000); });
  vscode.postMessage({ type: "ask", id: 9999, url: "/PROBE " + JSON.stringify({ can, web, dec, play, ua: navigator.userAgent }) });
})();
