import { ArrowRight, Check, FileUp, TriangleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { type CodeFile, type FromCode as Found, fromCode } from "@/lib/from-code";
import { dropped, readFile } from "@/lib/from-code/dropped";

const PASTED = "Pasted text";
const EXAMPLE = `services:
  web:
    image: nginx
    ports: ["80:80"]
    depends_on: [api]
  api:
    build: .
    environment:
      DATABASE_URL: postgres://shop:secret@db:5432/shop
      REDIS_URL: redis://cache:6379
  worker:
    build: .
    environment:
      REDIS_URL: redis://cache:6379
  db:
    image: postgres:17
  cache:
    image: redis:8
`;

/** Files that describe a system become a page with a first diagram. They are read here, and sent nowhere. */
export default function FromCode({ onPage }: { onPage(page: string): void }) {
  const [files, setFiles] = useState<CodeFile[]>([]);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    setFound(null);
    const all = [...files, ...(text.trim() ? [{ name: PASTED, text }] : [])];
    if (!all.length) return;
    let old = false;
    // Not at every letter that is typed.
    const timer = setTimeout(() => void fromCode(all).then((f) => { if (!old) setFound(f); }), 150);
    return () => {
      old = true;
      clearTimeout(timer);
    };
  }, [files, text]);

  // Two folders can have files with the same name, so only the very same file is left out.
  const add = (more: CodeFile[]) => setFiles((now) => [...now, ...more.filter((m) => !now.some((f) => f.name === m.name && f.text === m.text))]);
  const understood = found?.files.some((f) => f.is);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-8 sm:py-14"
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { if (!e.dataTransfer.types.includes("Files")) return; e.preventDefault(); setOver(false); void dropped(e.dataTransfer).then(add); }}>
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Draw your system from its files</h1>
        <p className="mt-2 text-lg text-muted-foreground">Docker Compose, Kubernetes or Terraform become a first diagram that you can change. Your files are read in this browser and uploaded nowhere. Passwords and other values are left out.</p>
      </div>
      <textarea autoFocus aria-label="Docker Compose, Kubernetes or Terraform" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false}
        placeholder={"Drop files or a folder here, or paste one:\n\nservices:\n  web:\n    image: nginx\n    depends_on: [api]\n…"}
        className={`min-h-64 flex-1 resize-none rounded-xl border bg-card p-4 font-mono text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm ${over ? "border-ring ring-3 ring-ring/50" : ""}`} />
      <div aria-live="polite">
        {found && (
          <ul aria-label="Files" className="divide-y rounded-xl border bg-card">
            {found.files.map((f, i) => (
              <li key={i} className="flex min-h-11 items-center gap-3 py-1.5 pr-1.5 pl-4 text-sm">
                {f.is ? <Check className="size-4 shrink-0" aria-hidden /> : <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden />}
                <span className="flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-0.5">
                  <span className="max-w-full truncate font-medium">{f.name}</span>
                  <span className={f.is ? "text-muted-foreground" : "text-destructive"}>{f.is ?? f.wrong}</span>
                </span>
                <Button variant="ghost" size="icon-lg" className="text-muted-foreground" aria-label={`Remove ${f.name}`} onClick={() => (i < files.length ? setFiles((now) => now.filter((_, k) => k !== i)) : setText(""))}><X /></Button>
              </li>
            ))}
          </ul>
        )}
        {understood && !found?.page && <p className="mt-3 text-sm text-muted-foreground">These files name nothing to draw. Add the ones with your services or resources.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" className="h-11 px-5" disabled={!found?.page} onClick={() => onPage(found!.page!)}>Show the diagram <ArrowRight /></Button>
        <Button size="lg" variant="outline" className="h-11 px-5 focus-within:ring-3" asChild>
          <label><FileUp /> Choose files<input type="file" multiple accept=".yml,.yaml,.tf,.tofu,text/plain" className="sr-only" onChange={(e) => { const chosen = [...(e.target.files ?? [])]; e.target.value = ""; void Promise.all(chosen.map((f) => readFile(f))).then(add); }} /></label>
        </Button>
        {!text && !files.length && <Button size="lg" variant="ghost" className="h-11 px-4" onClick={() => setText(EXAMPLE)}>Try an example</Button>}
      </div>
      <p className="border-t pt-5 text-sm text-muted-foreground">Do you have Markdown already? <a href="/view" className="text-foreground underline underline-offset-4">Paste it here</a>. What becomes a box and what an arrow is in the <a href="/docs/diagrams#from-your-files" className="text-foreground underline underline-offset-4">documentation</a>.</p>
    </main>
  );
}
