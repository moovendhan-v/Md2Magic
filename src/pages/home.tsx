import { ArrowRight, Pencil } from "lucide-react";
import { type DragEvent, useEffect, useState } from "react";
import { To } from "@/components/bits";
import { OpenFile, openFile, OpenGitHub } from "@/components/open";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { go } from "@/lib/address";
import { kindOfText } from "@/lib/source";
import { draft, keepDraft } from "@/lib/use-db";

const START = `Project my_app {
  database_type: 'PostgreSQL'
  Note: 'What this database is for.'
}

Table users {
  id int [pk, increment]
  email varchar(255) [not null, unique, note: 'They sign in with it. @personal']
  Note: 'Why do we have this table? Write it here.'
}
`;
const PARTS = [
  { title: "Why it is there", text: "Each table begins with its reason. Tables without one are listed, and your own AI can look for the answer in your code." },
  { title: "How it is connected", text: "Relations are said in plain words, such as “An order can have many payments”. The diagram shows them all." },
  { title: "What changed, and what it can break", text: "Each commit is a version. Compare two, and see first what needs care in a database that is in use." },
  { title: "What is private", text: "Personal data and secrets are marked in every table and listed in one place, for people and for AI." },
];

export function Home({ wrong }: { wrong?: boolean }) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const old = draft();
  useEffect(() => {
    document.title = "md2db · Know why every table is there";
    // Text that is pasted anywhere on the page, but not into the field.
    const paste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") ?? "";
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName) || !/\n/.test(text.trim())) return;
      const kind = kindOfText(text);
      if (keepDraft({ name: `schema.${kind}`, kind, text })) go({ place: { from: "draft" }, view: "wiki" });
    };
    addEventListener("paste", paste);
    return () => removeEventListener("paste", paste);
  }, []);
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void openFile(f).then(setError); };
  const write = () => { keepDraft({ name: "schema.dbml", kind: "dbml", text: START }); go({ place: { from: "draft" }, view: "edit" }); };
  return (
    <div className={`min-h-dvh ${over ? "outline-4 -outline-offset-8 outline-db outline-dashed" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.relatedTarget) setOver(false); }} onDrop={drop}>
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-2.5 px-5"><img src="/logo.svg" alt="" className="size-8" /><span className="text-lg font-semibold">md2db</span><span className="ml-auto" /><Button asChild variant="ghost"><a href="/docs">Docs</a></Button><Button asChild variant="ghost" className="max-sm:hidden"><a href="https://md2magic.cybertechmind.com">Part of Md2Magic</a></Button><ThemeToggle /></header>
      <main className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid items-center gap-x-14 gap-y-10 pt-10 lg:grid-cols-[1fr_1.05fr] lg:pt-16">
          <div>
            <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl">Know why every table is there</h1>
            <p className="mt-5 max-w-[52ch] text-lg text-pretty text-muted-foreground">Open the file that describes your database. You get a page for each table, a diagram, and what changed in every commit. The file stays in your repository.</p>
            <div className="mt-8 max-w-xl space-y-3">
              {wrong && <p role="alert" className="text-sm text-destructive">This address is not one of a .dbml, .sql or .md file on GitHub.</p>}
              <OpenGitHub />
              <div className="flex flex-wrap items-center gap-2"><OpenFile /><Button variant="outline" className="h-11 px-4" onClick={write}><Pencil /> Write a new one</Button>{old && <Button variant="ghost" className="h-11 px-4" onClick={() => go({ place: { from: "draft" }, view: "wiki" })}>Go on with {old.name.split("/").at(-1)}</Button>}</div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <p className="text-sm text-muted-foreground">DBML, SQL, or Markdown with a dbml block. You can also drop or paste it here. It is read in your browser and sent nowhere.</p>
            </div>
          </div>
          <To to={{ place: { from: "example" }, view: "wiki", table: "orders" }} className="group block overflow-hidden rounded-2xl bg-db-field p-6 text-white sm:p-8">
            <span className="block font-mono text-sm text-white/80">orders</span>
            <span className="mt-4 block text-sm font-medium text-white/80">Why we have it</span>
            <span className="mt-1 block text-xl leading-snug font-medium text-pretty sm:text-2xl">One purchase. After it is paid, only its status changes. Everything else is a copy of what was true at that time.</span>
            <span className="mt-7 block space-y-2.5 border-t border-white/25 pt-5 text-[0.95rem]">
              {[["number", "What customers see. The id would tell them how many orders we have."], ["email", "Where the receipt goes. A copy, because people change their email."], ["total_cents", "Saved, so that an invoice never changes."]].map(([n, t]) => <span key={n} className="grid gap-x-4 sm:grid-cols-[7rem_1fr]"><span className="font-mono text-sm leading-6">{n}</span><span className="text-white/85">{t}</span></span>)}
            </span>
            <span className="mt-7 inline-flex items-center gap-2 font-medium">See the example <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </To>
        </div>
        <dl className="mt-20 grid gap-x-14 gap-y-9 border-t pt-10 sm:grid-cols-2">{PARTS.map((p) => <div key={p.title}><dt className="text-lg font-semibold">{p.title}</dt><dd className="mt-1.5 max-w-[56ch] text-pretty text-muted-foreground">{p.text}</dd></div>)}</dl>
        <footer className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-sm text-muted-foreground"><a href="/docs" className="hover:text-foreground">Docs</a><a href="/llms.txt" className="hover:text-foreground">For AI (llms.txt)</a><a href="https://md2docs.cybertechmind.com" className="hover:text-foreground">md2docs</a><a href="https://md2slides.cybertechmind.com" className="hover:text-foreground">md2slides</a><a href="https://md2arch.cybertechmind.com" className="hover:text-foreground">md2arch</a><span className="ml-auto">Open source, MIT licence</span></footer>
      </main>
    </div>
  );
}
