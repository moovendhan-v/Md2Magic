import { ArrowRight, Check, Copy, FileUp, TriangleAlert, X } from "lucide-react";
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

const EXAMPLE_API = `openapi: 3.0.3
info: { title: Bike rental, version: "1", description: Rent a bike by the hour. }
servers: [{ url: https://api.bikes.example }]
security: [{ rider: [] }]
paths:
  /login:
    post:
      summary: Sign in
      security: []
      requestBody: { content: { application/json: { schema: { required: [email, password], properties: { email: { type: string }, password: { type: string } } } } } }
      responses: { "200": { description: OK, content: { application/json: { schema: { properties: { token: { type: string } } } } } } }
  /bikes:
    get:
      summary: List the bikes near you
      responses: { "200": { description: OK, content: { application/json: { schema: { type: array, items: { $ref: "#/components/schemas/Bike" } } } } } }
  /bikes/{bikeId}:
    get: { summary: Read about a bike, responses: { "200": { description: OK } } }
  /bikes/{bikeId}/reviews:
    get: { summary: Read what others say about it, responses: { "200": { description: OK } } }
  /rentals:
    post:
      summary: Rent a bike
      requestBody: { content: { application/json: { schema: { required: [bikeId, hours], properties: { bikeId: { type: integer }, hours: { type: integer, example: 2 } } } } } }
      responses: { "201": { description: Rented, content: { application/json: { schema: { $ref: "#/components/schemas/Rental" } } } } }
      callbacks: { timeIsUp: { "https://app.example/hook": { post: { summary: The time is almost up, responses: { "200": { description: OK } } } } } }
  /rentals/{rentalId}:
    get: { summary: See how much time is left, responses: { "200": { description: OK } } }
  /rentals/{rentalId}/extend:
    post: { summary: Rent it for longer, responses: { "200": { description: OK } } }
  /rentals/{rentalId}/return:
    post: { summary: Bring the bike back, responses: { "200": { description: OK } } }
components:
  securitySchemes: { rider: { type: http, scheme: bearer } }
  schemas:
    Bike: { properties: { id: { type: integer }, name: { type: string } } }
    Rental: { properties: { id: { type: integer }, bikeId: { type: integer }, until: { type: string } } }
`;
/** For the AI that somebody uses already. The page has all that it needs. */
const FOR_AI = `This Markdown page was made from an OpenAPI file by fixed rules. Improve its flows:
- Rename each flow (its ## heading) to what a user wants to get done, and put the most important one first.
- Fix the order of steps where the rules got it wrong. When a step moves, change its number in the diagram, its @note and its curl example too.
- Say in each @summary when somebody needs this flow.
Use only calls from the tables under "All calls". Don't invent calls, fields or limits. Keep the md2arch blocks, and keep $TOKEN and the other names instead of real values.`;

function ForAi() {
  const [state, setState] = useState<"" | "Copied" | "Could not copy">("");
  const copy = async () => {
    setState(await navigator.clipboard.writeText(FOR_AI).then(() => "Copied" as const, () => "Could not copy" as const));
    setTimeout(() => setState(""), 2500);
  };
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t px-4 py-3">
      <p className="min-w-56 flex-1 text-sm"><span className="font-medium">Let your AI name and order these flows.</span> <span className="text-muted-foreground">Save the page, and give your AI the file with this text.</span></p>
      <Button size="lg" variant="outline" className="h-11 px-4" onClick={() => void copy()}>{state === "Copied" ? <Check /> : <Copy />} <span aria-live="polite">{state || "Copy the text"}</span></Button>
    </div>
  );
}

/** Files that describe a system become a page with a first diagram. They are read here, and sent nowhere. */
export default function FromCode({ onPage }: { onPage(page: string): void }) {
  const [files, setFiles] = useState<CodeFile[]>([]);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [over, setOver] = useState(false);
  /** The flows that get into the page, once somebody has chosen. */
  const [chosen, setChosen] = useState<ReadonlySet<string> | null>(null);

  useEffect(() => {
    setFound(null);
    setChosen(null);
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
  const on = chosen ?? new Set(found?.flows.filter((f) => f.on).map((f) => f.key));
  const toggle = (key: string) => {
    const next = new Set(on);
    if (!next.delete(key)) next.add(key);
    setChosen(next);
  };
  const understood = found?.files.some((f) => f.is);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-8 sm:py-14"
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { if (!e.dataTransfer.types.includes("Files")) return; e.preventDefault(); setOver(false); void dropped(e.dataTransfer).then(add); }}>
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">Draw your system from its files</h1>
        <p className="mt-2 text-lg text-muted-foreground">Docker Compose, Kubernetes or Terraform become a first diagram that you can change. An OpenAPI file becomes a page that shows in which order to make the calls. Your files are read in this browser and uploaded nowhere. Passwords and other values are left out.</p>
      </div>
      <textarea autoFocus aria-label="Docker Compose, Kubernetes, Terraform or OpenAPI" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false}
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
      {!!found?.flows.length && (
        <fieldset className="rounded-xl border bg-card">
          <legend className="sr-only">Flows in the page</legend>
          <p aria-hidden className="border-b px-4 py-3 text-sm font-medium">Flows in the page</p>
          <ul className="divide-y">
            {found.flows.map((f) => (
              <li key={f.key}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                  <input type="checkbox" checked={on.has(f.key)} onChange={() => toggle(f.key)} className="size-4 shrink-0 accent-primary outline-none" />
                  <span className={`min-w-0 flex-1 wrap-break-word ${on.has(f.key) ? "font-medium" : "text-muted-foreground"}`}>{f.title}</span>
                  <span className="shrink-0 text-muted-foreground">{f.steps} {f.steps === 1 ? "step" : "steps"}</span>
                </label>
              </li>
            ))}
          </ul>
          <ForAi />
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" className="h-11 px-5" disabled={!found?.page} onClick={() => onPage(found!.pageWith(on)!)}>{found?.flows.length ? "Show the page" : "Show the diagram"} <ArrowRight /></Button>
        <Button size="lg" variant="outline" className="h-11 px-5 focus-within:ring-3" asChild>
          <label><FileUp /> Choose files<input type="file" multiple accept=".yml,.yaml,.json,.tf,.tofu,text/plain" className="sr-only" onChange={(e) => { const chosen = [...(e.target.files ?? [])]; e.target.value = ""; void Promise.all(chosen.map((f) => readFile(f))).then(add); }} /></label>
        </Button>
        {!text && !files.length && <><Button size="lg" variant="ghost" className="h-11 px-4" onClick={() => setText(EXAMPLE)}>Try an example</Button><Button size="lg" variant="ghost" className="h-11 px-4" onClick={() => setText(EXAMPLE_API)}>Try an API</Button></>}
      </div>
      <p className="border-t pt-5 text-sm text-muted-foreground">Do you have Markdown already? <a href="/view" className="text-foreground underline underline-offset-4">Paste it here</a>. What becomes a box, an arrow or a step is in the <a href="/docs/diagrams#from-your-files" className="text-foreground underline underline-offset-4">documentation</a>.</p>
    </main>
  );
}
