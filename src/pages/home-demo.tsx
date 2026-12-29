import { ArrowRight, BookOpen, Code2, Sparkles, TriangleAlert } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Method, Path, Sign } from "@/components/bits";
import { Code } from "@/components/code";
import { Copied, Editor, FIELD_BUTTON, Stage } from "@/components/front";
import { Fields } from "@/components/schema";
import { type Address, EXAMPLE, go } from "@/lib/address";
import { type Api, type Operation, type Problem, serversOf } from "@/lib/api";
import { code, LANGUAGES, type Language } from "@/lib/code";
import { newsOf } from "@/lib/news";
import { plan } from "@/lib/plan";
import { shownRequest } from "@/lib/request";
import { asText, samplesOf } from "@/lib/sample";
import { read } from "@/lib/source";
import { keepDraft } from "@/lib/use-api";
import { ChangeRow } from "@/pages/changes";

export const DEMO = `openapi: 3.1.0
info:
  title: Parcels
  version: 2.0.0
servers:
  - url: https://api.example.com
paths:
  /parcels:
    post:
      summary: Send a parcel
      description: You pay when the driver picks it up.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [weight_g, city]
              properties:
                weight_g:
                  type: integer
                  maximum: 30000
                  description: In grams, with the box.
                  examples: [1200]
                city:
                  type: string
                  description: Where it goes.
                  examples: [Berlin]
      responses:
        "201":
          description: The label is ready.
          content:
            application/json:
              schema:
                type: object
                properties:
                  id: { type: string, examples: [P-204117] }
                  label_url: { type: string, examples: [/labels/P-204117.pdf] }
  /parcels/{id}:
    get:
      summary: Where is it?
      description: For the page where people look for their parcel.
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, examples: [P-204117] }
      responses:
        "200":
          description: Where it was seen last.
          content:
            application/json:
              schema:
                type: object
                properties:
                  status: { type: string, enum: [waiting, moving, delivered] }
`;
/** The version before, to compare with. */
export const DEMO_BEFORE = `${DEMO.slice(0, DEMO.indexOf("  /parcels/{id}:"))}  /price:
    get:
      summary: Ask for the price
      responses:
        "200": { description: The price. }
`.replace("2.0.0", "1.4.0").replace("[weight_g, city]", "[weight_g]").replace("maximum: 30000", "maximum: 50000");
const TABS = [{ id: "page", name: "Docs", icon: BookOpen }, { id: "code", name: "Code", icon: Code2 }, { id: "breaks", name: "What breaks", icon: TriangleAlert }, { id: "plan", name: "Plan for AI", icon: Sparkles }];
const ADDRESS: Address = { place: EXAMPLE, view: "docs" };
const pre = "overflow-auto rounded-lg bg-muted p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap [overflow-wrap:anywhere]";

/** The endpoints to choose from, and what is shown of the chosen one. */
function Chosen({ api, children }: { api: Api; children: (op: Operation) => ReactNode }) {
  const [at, setAt] = useState(0);
  const op = api.operations[at] ?? api.operations[0];
  if (!op) return <p className="p-6 text-muted-foreground">There is no endpoint yet.</p>;
  return (
    <div className="p-5 sm:p-7">
      <div role="group" aria-label="Endpoints" className="flex flex-wrap gap-1.5">{api.operations.map((o, i) => <button key={o.id} type="button" aria-pressed={o === op} onClick={() => setAt(i)} className={`min-h-9 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${o === op ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{o.title}</button>)}</div>
      {children(op)}
    </div>
  );
}
const Page = ({ api }: { api: Api }) => (
  <Chosen api={api}>{(op) => {
    const body = op.body?.media[0];
    const answer = op.answers[0];
    const back = answer?.media[0] && samplesOf(api.root, answer.media[0], "answer")[0];
    return (
      <>
        <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">{op.title}</h3>
        <p className="mt-2 font-mono text-sm"><Method method={op.method} /> <Path path={op.path} /></p>
        {op.note && <p className="mt-3 max-w-[60ch] text-lg leading-snug">{op.note}</p>}
        {op.params.length > 0 && <ul className="mt-4 divide-y border-y text-sm">{op.params.map((p) => <li key={p.name} className="flex gap-3 py-3"><code className="font-mono font-medium">{p.name}</code><span className="text-muted-foreground">in the {p.in}</span>{p.required && <span className="text-changed">required</span>}</li>)}</ul>}
        {body?.schema !== undefined && <div className="mt-4 border-y"><Fields schema={body.schema} root={api.root} address={ADDRESS} models={api.models} /></div>}
        {answer && <><p className="mt-5 text-sm"><span className="font-mono font-semibold text-added">{answer.status}</span> <span className="text-muted-foreground">{answer.note}</span></p>{back && <pre className={`${pre} mt-2`}><Code text={asText(api.root, answer.media[0], back.value, back.raw)} /></pre>}</>}
      </>
    );
  }}</Chosen>
);
function InCode({ api }: { api: Api }) {
  const [language, setLanguage] = useState<Language>("js");
  return (
    <Chosen api={api}>{(op) => {
      let text = "";
      try { text = code(shownRequest(api, op, serversOf(api, op)[0].url, { media: op.body?.media[0] }), language); } catch { text = "This request can't be shown."; }
      return (
        <>
          <div role="group" aria-label="Language" className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm">{LANGUAGES.map(([id, name]) => <button key={id} type="button" aria-pressed={id === language} onClick={() => setLanguage(id)} className={`h-9 rounded outline-none focus-visible:ring-2 focus-visible:ring-ring ${id === language ? "font-medium underline decoration-2 underline-offset-8" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}</div>
          <pre className={`${pre} mt-3`}><Code text={text} /></pre>
          <Copied text={text} className="mt-4" />
        </>
      );
    }}</Chosen>
  );
}
function Breaks({ was, is }: { was: Api; is: Api }) {
  const { d } = useMemo(() => newsOf(was, is), [was, is]);
  return (
    <div className="space-y-5 p-5 text-sm sm:p-7">
      <h3 className="font-display text-2xl font-bold tracking-tight">{d.risks.length ? `${d.risks.length} ${d.risks.length === 1 ? "thing" : "things"} can break programs` : "Nothing here can break programs"}</h3>
      {d.risks.length > 0 && <ul className="space-y-3">{d.risks.map((r, i) => <li key={i} className="flex gap-3"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-changed" /><span>{r.op && <span className="mr-2 font-mono text-[13px] text-muted-foreground">{r.op}</span>}<span className="font-medium">{r.what}.</span> <span className="text-muted-foreground">{r.why}</span></span></li>)}</ul>}
      <div className="space-y-4 border-t pt-5">{d.ops.map((o) => <div key={o.id}><p className="flex items-center gap-2 font-medium"><Sign kind={o.kind} /> <span className="font-mono text-[13px]">{o.id}</span> <span className="font-normal text-muted-foreground">{o.kind === "added" ? "is new" : o.kind === "removed" ? "is gone" : ""}</span></p>{o.kind === "changed" && <ul className="mt-1.5 ml-5 space-y-1.5">{o.changes.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>}</div>)}</div>
    </div>
  );
}
function Plan({ was, is }: { was: Api; is: Api }) {
  const text = useMemo(() => plan(is, newsOf(was, is), { from: "1.4.0", to: is.version ?? "now", rest: "" }), [was, is]);
  return (
    <div className="p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-display text-2xl font-bold tracking-tight">Update our app to this version</h3><p className="mt-1.5 text-muted-foreground">Paste it to the AI that works in your code.</p></div><Copied text={text} /></div>
      <pre className={`${pre} mt-5 text-[12.5px]`}>{text}</pre>
    </div>
  );
}

export function Demo() {
  const [text, setText] = useState(DEMO);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [api, setApi] = useState<Api>();
  const [was, setWas] = useState<Api>();
  const [problem, setProblem] = useState<Problem>();
  const first = useRef(true);
  useEffect(() => void read(DEMO_BEFORE, "yaml").then((r) => setWas(r.api)), []);
  useEffect(() => {
    let old = false;
    const t = setTimeout(() => void read(text, "yaml").then((r) => { if (old) return; if (r.api) setApi(r.api); setProblem(r.problems[0]); }), first.current ? 0 : 250);
    first.current = false;
    return () => { old = true; clearTimeout(t); };
  }, [text]);
  const open = () => { if (keepDraft({ name: "parcels.yaml", kind: "yaml", text })) go({ place: { from: "draft" }, view: "docs" }); };
  const tab = TABS[active].id;
  return (
    <Stage tabs={TABS} active={active} onTab={setActive} auto={auto} onAuto={setAuto}>
      <div className="grid gap-5 lg:h-[39rem] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
        <Editor file="parcels.yaml" start={DEMO} text={text} onText={(t) => { setAuto(false); setText(t); }} problem={problem} />
        <div role="region" aria-label={TABS[active].name} onPointerDown={() => setAuto(false)} className="min-w-0 overflow-auto rounded-xl bg-background text-foreground max-lg:h-[32rem]">
          {api && (tab === "page" ? <Page api={api} /> : tab === "code" ? <InCode api={api} /> : was && (tab === "breaks" ? <Breaks was={was} is={api} /> : <Plan was={was} is={api} />))}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3"><p>Change the text. What is beside it follows.</p><button type="button" onClick={open} className={FIELD_BUTTON}>Open all of it <ArrowRight className="size-4" /></button></div>
    </Stage>
  );
}
