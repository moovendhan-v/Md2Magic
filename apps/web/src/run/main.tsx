import { Play } from "lucide-react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { FileAt } from "@/components/document-text";
import { LocalRunner, type Ran, type Runner, RunScreen } from "@/components/runbook";
import { Button } from "@/components/ui/button";
import { type Canvas, canvasOf } from "@/lib/canvas";
import type { Machine } from "@/lib/machine";
import { type Runbook, runbookIn, runbookOf } from "@/lib/runbook";
import "../index.css";

/* The page of `md2magic run`, which packages/mcp/src/run.ts serves on someone's own computer. */

/** Comes behind the #, which no server sees. It is kept for this tab, so that it can be loaded again. */
const key = (() => {
  const given = location.hash.slice(1);
  if (given) {
    sessionStorage.setItem("md2magic-key", given);
    history.replaceState(null, "", location.pathname);
  }
  return given || sessionStorage.getItem("md2magic-key") || "";
})();
const ask = (path: string, body?: object) => fetch(`/api/${path}`, { headers: { "x-md2magic-key": key, ...(body && { "content-type": "application/json" }) }, ...(body && { method: "POST", body: JSON.stringify(body) }) });

let commands = new Map<string, Ran>();
let connected = true;
const listeners = new Set<() => void>();
const listen = (f: () => void) => { listeners.add(f); return () => void listeners.delete(f); };
const tell = () => { for (const f of listeners) f(); };
type Change = Partial<Ran> & { text: string; more?: string; all?: undefined } | { all: (Ran & { text: string })[] };
function take(change: Change) {
  if (change.all) commands = new Map(change.all.map((c) => [c.text, c]));
  else {
    const { text, more = "", ...rest } = change;
    const was = commands.get(text) ?? { state: "running", code: null, output: "" };
    commands = new Map(commands).set(text, { ...was, ...rest, output: ((rest.output ?? was.output) + more).slice(-200_000) });
  }
}
/** How the commands go, as long as `md2magic run` runs. */
async function follow() {
  const { body } = await ask("commands");
  const reader = body!.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const lines = (rest + value).split("\n");
    rest = lines.pop()!;
    for (const l of lines) take(JSON.parse(l) as Change);
    tell();
  }
}
const disconnect = () => { connected = false; tell(); };

function run(text: string, language: string): Promise<Ran> {
  take({ text, state: "running", code: null, output: "" });
  tell();
  return new Promise((ok) => {
    const stop = listen(() => {
      const now = commands.get(text);
      if (connected && now?.state === "running") return;
      stop();
      ok(now?.state === "ended" ? now : { state: "ended", code: null, output: "" });
    });
    ask("run", { text, language }).then((r) => { if (!r.ok) throw new Error(String(r.status)); }).catch(() => {
      take({ text, state: "ended", code: 1, output: "It could not be started. Is md2magic still running in the terminal?" });
      tell();
    });
  });
}

interface Given { text: string; name: string; folder: string; machine: Machine }
/** The runbooks in it. Any other file is one as a whole, so that a README works as it is. */
function booksIn(canvas: Canvas): Runbook[] {
  const whole = runbookOf(canvas);
  if (whole) return [whole];
  const topics = canvas.topics.flatMap((t) => runbookIn(canvas, t) ?? []);
  return topics.length ? topics : [runbookOf({ ...canvas, runbook: true })!];
}

function Page({ text, name, folder, machine }: Given) {
  const canvas = useMemo(() => {
    const c = canvasOf({ text, app: "docs", path: name });
    return booksIn(c).some((b) => b.id !== "file") ? c : { ...c, runbook: true as const };
  }, [text, name]);
  const books = useMemo(() => booksIn(canvas), [canvas]);
  const [open, setOpen] = useState<Runbook | null>(books.length === 1 ? books[0] : null);
  const now = useSyncExternalStore(listen, () => commands);
  const isConnected = useSyncExternalStore(listen, () => connected);
  const runner = useMemo<Runner>(() => ({ machine, ran: (t) => now.get(t), run, stop: (t) => void ask("stop", { text: t }) }), [machine, now]);
  const at = useMemo(() => ({ repo: folder, file: name, open: () => "" }), [folder, name]);
  useEffect(() => { document.title = `${canvas.title} · Runbook`; }, [canvas]);
  return (
    <FileAt value={at}>
      <LocalRunner value={runner}>
        <main className="mx-auto grid min-h-dvh w-full max-w-2xl content-center gap-6 px-5 py-10">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance">{canvas.title}</h1>
            <p className="mt-2 text-muted-foreground wrap-anywhere">{name} in {folder}</p>
          </div>
          <ul className="grid gap-2">
            {books.map((b) => <li key={b.id}><Button size="lg" className="h-13 px-5 text-base" onClick={() => setOpen(b)}><Play /> {books.length === 1 ? "Open the runbook" : b.title}</Button></li>)}
          </ul>
          <p className="text-muted-foreground">To end, close this tab and press Ctrl C in the terminal.</p>
        </main>
        {open && <RunScreen key={open.id} at={`md2magic-run:${folder}/${name}#${open.id}`} book={open} canvas={canvas} source={name} onClose={() => setOpen(null)} />}
        {!isConnected && createPortal(<p role="alert" className="fixed inset-x-0 bottom-0 z-[90] bg-destructive px-4 py-3 text-center text-white">md2magic has ended in the terminal, so commands can’t run any more. Start it again there.</p>, document.body)}
      </LocalRunner>
    </FileAt>
  );
}

const dark = matchMedia("(prefers-color-scheme: dark)");
const paint = () => document.documentElement.classList.toggle("dark", dark.matches);
paint();
dark.addEventListener("change", paint);

const root = createRoot(document.getElementById("root")!);
const given = await ask("file").then((r) => (r.ok ? (r.json() as Promise<Given>) : null)).catch(() => null);
if (given) {
  void follow().then(disconnect, disconnect);
  root.render(<Page {...given} />);
} else root.render(<main className="grid min-h-dvh place-content-center gap-2 p-6 text-center"><h1 className="text-2xl font-semibold">This page has no runbook</h1><p className="text-muted-foreground">Open the address that <code>md2magic run</code> shows in the terminal.</p></main>);
