import { ArrowRight, Pencil } from "lucide-react";
import { type DragEvent, useEffect, useState } from "react";
import { To } from "@/components/bits";
import { OpenFile, openFile, OpenLink } from "@/components/open";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { EXAMPLE, go } from "@/lib/address";
import { kindOfText } from "@/lib/source";
import { draft, keepDraft } from "@/lib/use-api";

const START = `openapi: 3.1.0
info:
  title: My API
  version: 1.0.0
  description: What this API is for, and who should use it.
servers:
  - url: https://api.example.com
paths:
  /users/{id}:
    get:
      summary: See one user
      description: When does somebody need this? Write it here.
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          description: The user.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/User" }
components:
  schemas:
    User:
      type: object
      required: [id, email]
      properties:
        id: { type: integer, examples: [7] }
        email: { type: string, format: email, examples: [ada@example.com] }
`;
const PARTS = [
  { title: "All of OpenAPI", text: "Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON, in one file or in many. Every kind of parameter, “one of” with its choices, forms, files, streams and webhooks." },
  { title: "Try it, and keep your keys", text: "Requests go from your browser straight to the API. A key stays in the tab, and only goes to the server you typed it for. No server at hand? Get the answer from the examples." },
  { title: "Know what will break", text: "Each commit is a version. Before anything else you see what can break a program: a field that is gone, a value that is needed now, a narrower limit." },
  { title: "Ready for your AI", text: "Copy any endpoint as clean Markdown, or let your assistant ask the file itself through the command line and MCP." },
];

export function Home({ wrong }: { wrong?: boolean }) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const old = draft();
  useEffect(() => {
    document.title = "md2api · API docs from the file you have";
    // Text that is pasted anywhere on the page, but not into the field.
    const paste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") ?? "";
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName) || !/\n/.test(text.trim())) return;
      const kind = kindOfText(text);
      if (keepDraft({ name: `openapi.${kind}`, kind, text })) go({ place: { from: "draft" }, view: "docs" });
    };
    addEventListener("paste", paste);
    return () => removeEventListener("paste", paste);
  }, []);
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void openFile(f).then(setError); };
  const write = () => { keepDraft({ name: "openapi.yaml", kind: "yaml", text: START }); go({ place: { from: "draft" }, view: "edit" }); };
  return (
    <div className={`min-h-dvh ${over ? "outline-4 -outline-offset-8 outline-api outline-dashed" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.relatedTarget) setOver(false); }} onDrop={drop}>
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-2.5 px-5"><img src="/logo.svg" alt="" className="size-8" /><span className="text-lg font-semibold">md2api</span><span className="ml-auto" /><Button asChild variant="ghost"><a href="/docs">Docs</a></Button><Button asChild variant="ghost" className="max-sm:hidden"><a href="https://md2magic.cybertechmind.com">Part of Md2Magic</a></Button><ThemeToggle /></header>
      <main className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid items-center gap-x-14 gap-y-10 pt-10 lg:grid-cols-[1fr_1.05fr] lg:pt-16">
          <div>
            <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl">API docs from the file you have</h1>
            <p className="mt-5 max-w-[52ch] text-lg text-pretty text-muted-foreground">Open your OpenAPI or Swagger file. You get a page for each endpoint, code in nine languages, a way to try it, and what changed in every commit. The file stays where it is.</p>
            <div className="mt-8 max-w-xl space-y-3">
              {wrong && <p role="alert" className="text-sm text-destructive">This address is not one of a .yaml, .json or .md file.</p>}
              <OpenLink />
              <div className="flex flex-wrap items-center gap-2"><OpenFile /><Button variant="outline" className="h-11 px-4" onClick={write}><Pencil /> Write a new one</Button>{old && <Button variant="ghost" className="h-11 max-w-full px-4" onClick={() => go({ place: { from: "draft" }, view: "docs" })}><span className="truncate">Go on with {old.name.split("/").at(-1)}</span></Button>}</div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <p className="text-sm text-muted-foreground">You can also drop or paste the file here. It is read in your browser and sent nowhere.</p>
            </div>
          </div>
          <To to={{ place: EXAMPLE, view: "docs", op: "POST /parcels" }} className="group block overflow-hidden rounded-2xl bg-api-field p-6 text-white sm:p-8">
            <span className="flex items-baseline gap-3 font-mono text-sm"><strong className="font-semibold">POST</strong><span className="text-white/80">/parcels</span></span>
            <span className="mt-4 block text-xl leading-snug font-medium text-pretty sm:text-2xl">Send a parcel. You pay when the driver picks it up, and not before.</span>
            <span className="mt-7 block space-y-2.5 border-t border-white/25 pt-5 text-[0.95rem]">
              {[["weight_g", "Whole number, 1 to 30,000. In grams."], ["to", "To a door, or to a locker. “kind” says which."], ["reference", "Your own number for it. You can leave it out."]].map(([n, t]) => <span key={n} className="grid gap-x-4 sm:grid-cols-[7rem_1fr]"><span className="font-mono text-sm leading-6">{n}</span><span className="text-white/85">{t}</span></span>)}
            </span>
            <span className="mt-7 inline-flex items-center gap-2 font-medium">See the example <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </To>
        </div>
        <dl className="mt-20 grid gap-x-14 gap-y-9 border-t pt-10 sm:grid-cols-2">{PARTS.map((p) => <div key={p.title}><dt className="text-lg font-semibold">{p.title}</dt><dd className="mt-1.5 max-w-[56ch] text-pretty text-muted-foreground">{p.text}</dd></div>)}</dl>
        <footer className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-sm text-muted-foreground"><a href="/docs" className="hover:text-foreground">Docs</a><a href="/llms.txt" className="hover:text-foreground">For AI (llms.txt)</a><a href="https://github.com/moovendhan-v/md2api" className="hover:text-foreground">Source</a><a href="https://md2db.cybertechmind.com" className="hover:text-foreground">md2db</a><a href="https://md2docs.cybertechmind.com" className="hover:text-foreground">md2docs</a><a href="https://md2slides.cybertechmind.com" className="hover:text-foreground">md2slides</a><a href="https://md2arch.cybertechmind.com" className="hover:text-foreground">md2arch</a><span className="ml-auto">Open source, MIT licence</span></footer>
      </main>
    </div>
  );
}
