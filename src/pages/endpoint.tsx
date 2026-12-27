import { ArrowLeft, ArrowRight, ExternalLink, Play, Sparkles } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { CopyButton, Heading, Method, Path, To } from "@/components/bits";
import { Code, Panel, Pre, small } from "@/components/code";
import { Note } from "@/components/note";
import { Resize } from "@/components/resize";
import { Fields, Row, Rules, Type } from "@/components/schema";
import { Try } from "@/components/try";
import { Button } from "@/components/ui/button";
import type { Address } from "@/lib/address";
import { type Answer, type Api, type Media, type Operation, operationIn } from "@/lib/api";
import { code, LANGUAGES, type Language } from "@/lib/code";
import type { OpChange } from "@/lib/diff";
import type { Version } from "@/lib/github";
import { setLanguage, useLanguage } from "@/lib/keep";
import { shownRequest } from "@/lib/request";
import { asText, isStream, samplesOf } from "@/lib/sample";
import { opens, shapeOf } from "@/lib/shape";
import { ago } from "@/lib/time";
import { answerNote, endpoint, placeWords, schemeWords } from "@/lib/words";
import { ChangeRow } from "@/pages/changes";

export function Endpoint({ api, op, address, place, from, server, history, news, before, after }: { api: Api; op: Operation; address: Address; place: string; from?: string; server: string; history: { version: Version; change: OpChange }[]; news?: ReactNode; before?: Operation; after?: Operation }) {
  const [trying, setTrying] = useState(false);
  const real = op.kind === "endpoint";
  return (
    <div className="mx-auto w-full max-w-[84rem] p-5 pb-20 sm:p-8 sm:pb-24 xl:p-10">
      <header className="max-w-[72ch]">
        {op.tags.length > 0 && <p className="mb-2 text-sm text-muted-foreground">{op.tags.map((t) => api.tags.find((x) => x.name === t)?.label ?? t).join(", ")}</p>}
        <h1 className={`text-3xl font-extrabold tracking-tight text-balance [overflow-wrap:anywhere] ${op.title === op.path ? "font-mono text-2xl" : "font-display"}`}>{op.title}</h1>
      </header>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="flex min-h-10 max-w-full min-w-0 items-center gap-2.5 rounded-lg border py-1 pr-1 pl-3"><Method method={op.method} className="text-sm" /><span className="min-w-0 font-mono text-sm [overflow-wrap:anywhere]">{real ? <Path path={op.path} /> : op.path}</span><CopyButton variant="ghost" size="icon" className="size-8 text-muted-foreground" label="Copy the path" text={op.path} /></div>
        {real && <Button className="h-10 px-4" onClick={() => setTrying(true)}><Play /> Try it</Button>}
        <CopyButton variant="ghost" className="h-10 text-muted-foreground" title="All about this endpoint as Markdown" text={() => endpoint(api, op)}>Copy for AI</CopyButton>
      </div>
      {news}
      {op.deprecated && <p className="mt-4 rounded-lg bg-removed/10 px-3.5 py-2.5 text-sm"><strong className="font-medium">Old.</strong> It still works, but don't use it for something new.</p>}
      <div className="mt-6 grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_min(var(--code,31rem),68%)]">
        <div className="min-w-0">
          {op.note && <Note text={op.note} />}
          {!op.note && !op.summary && <p className="flex gap-2.5 rounded-lg border border-dashed px-3.5 py-3 text-sm text-muted-foreground"><Sparkles className="mt-0.5 size-4 shrink-0" /> Nobody has written down what this is for. Add a “summary” and a “description” to the file.</p>}
          {op.more && <p className="mt-3 text-sm"><a href={op.more} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">Read more <ExternalLink className="size-3.5" /></a></p>}
          <Parts api={api} op={op} address={address} />
          {op.callbacks.length > 0 && <><Heading>What it sends to you afterwards</Heading><div className="space-y-3">{op.callbacks.map((c) => <details key={c.id} className="group rounded-xl border"><summary className="flex cursor-pointer items-center gap-2.5 px-4 py-3 text-sm"><Method method={c.method} /><span className="min-w-0 [overflow-wrap:anywhere]"><span className="font-medium">{c.title}</span>{c.title !== c.path && <span className="block font-mono text-xs text-muted-foreground">{c.path}</span>}</span></summary><div className="border-t px-4 pb-4">{c.note && <Note text={c.note} className="mt-4" />}<Parts api={api} op={c} address={address} /></div></details>)}</div></>}
          {history.length > 0 && <><Heading>What changed here</Heading><ol className="space-y-5 text-sm">{history.slice(0, 6).map(({ version, change }) => <li key={version.id}><p><To to={{ ...address, view: "changes", version: undefined }} className="font-medium underline-offset-4 hover:underline">{version.title}</To> <span className="text-muted-foreground">{version.author}, {ago(version.date)}</span></p>{change.kind === "added" ? <p className="mt-1 text-muted-foreground">It was there from this version on.</p> : <ul className="mt-1.5 space-y-1.5">{change.changes.slice(0, 8).map((c, i) => <ChangeRow key={i} c={c} />)}{change.changes.length > 8 && <li className="text-muted-foreground">and {change.changes.length - 8} more</li>}</ul>}</li>)}</ol></>}
        </div>
        <div className="relative min-w-0"><Resize part="code" label="Width of the code" className="-left-7 max-xl:hidden" /><div className="space-y-4 xl:sticky xl:top-6"><Samples api={api} op={op} server={server} /></div></div>
      </div>
      <nav aria-label="Before and after" className="mt-14 grid gap-3 border-t pt-6 text-sm sm:grid-cols-2">{before ? <To to={{ ...address, op: before.id }} className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted"><ArrowLeft className="size-4 shrink-0 text-muted-foreground" /><span className="min-w-0"><span className="block text-xs text-muted-foreground">Before</span><span className="font-medium [overflow-wrap:anywhere]">{before.title}</span></span></To> : <span />}{after && <To to={{ ...address, op: after.id }} className="flex items-center justify-end gap-3 rounded-lg p-2 text-right hover:bg-muted"><span className="min-w-0"><span className="block text-xs text-muted-foreground">Next</span><span className="font-medium [overflow-wrap:anywhere]">{after.title}</span></span><ArrowRight className="size-4 shrink-0 text-muted-foreground" /></To>}</nav>
      {trying && <Try api={api} op={op} place={place} from={from} onClose={() => setTrying(false)} />}
    </div>
  );
}

function Parts({ api, op, address }: { api: Api; op: Operation; address: Address }) {
  const around = { root: api.root, address, models: api.models };
  const ways = op.needs.filter((n) => n.length);
  return (
    <>
      {ways.length > 0 && <><Heading>Login</Heading><ul className="divide-y rounded-xl border px-4 text-sm">{ways.map((w, i) => <li key={i} className="py-3">{i > 0 && <span className="sr-only">or </span>}{w.map((n) => { const s = api.schemes.find((x) => x.id === n.scheme); return <div key={n.scheme}><code className="font-mono font-medium">{n.scheme}</code> <span className="text-muted-foreground">{s ? schemeWords(s) : "is not explained in the file"}</span>{n.scopes.length > 0 && <p className="mt-1 text-muted-foreground">It has to allow {n.scopes.map((x, j) => <span key={x}>{j > 0 && ", "}<code className="font-mono text-foreground">{x}</code>{s?.flows.find((f) => f.scopes[x])?.scopes[x] && ` (${s.flows.find((f) => f.scopes[x])!.scopes[x]})`}</span>)}</p>}</div>; })}</li>)}</ul>{(ways.length > 1 || ways.length < op.needs.length) && <p className="mt-2 text-sm text-muted-foreground">{ways.length > 1 && "One of these is enough. "}{ways.length < op.needs.length && "It also works without a login."}</p>}</>}
      {(["path", "query", "querystring", "header", "cookie"] as const).map((where) => {
        const some = op.params.filter((p) => p.in === where);
        return some.length > 0 && <section key={where}><Heading>{placeWords(where)}</Heading><ul className="divide-y border-y">{some.map((p) => { const s = shapeOf(api.root, p.schema); return <li key={p.name} className="py-3.5"><Row name={p.name} required={p.required} old={p.deprecated} s={p.examples.length ? { ...s, examples: p.examples.map((e) => e.value) } : s} note={p.note}><Type s={s} address={address} models={api.models} /></Row>{s.kind === "list" && where === "query" && <p className="mt-1 text-sm text-muted-foreground">{p.explode ? `Write it once for each value: ${p.name}=a&${p.name}=b` : `Several values in one: ${p.name}=a${p.style === "spaceDelimited" ? "%20" : p.style === "pipeDelimited" ? "|" : ","}b`}</p>}{opens(api.root, s) && <div className="mt-2 border-l pl-4"><Fields schema={p.schema} {...around} /></div>}</li>; })}</ul></section>;
      })}
      {op.body && <Body api={api} op={op} address={address} />}
      {op.answers.length > 0 && <><Heading>{op.kind === "endpoint" ? "Answers" : "What you answer"}</Heading><div className="divide-y rounded-xl border">{op.answers.map((a, i) => <AnswerBox key={a.status} api={api} a={a} address={address} first={i === 0} />)}</div></>}
    </>
  );
}
const Kinds = ({ media, at, set }: { media: Media[]; at: number; set: (n: number) => void }) => (media.length > 1 ? <select aria-label="Form" value={at} onChange={(e) => set(Number(e.target.value))} className={small}>{media.map((m, i) => <option key={m.type} value={i}>{m.type}</option>)}</select> : media[0] ? <span className="font-mono text-sm text-muted-foreground [overflow-wrap:anywhere]">{media[0].type}</span> : null);
function Content({ api, media: m, address }: { api: Api; media: Media; address: Address }) {
  const schema = m.schema ?? m.item;
  if (schema === undefined) return <p className="py-3 text-sm text-muted-foreground">The file does not say what is in it.</p>;
  const s = shapeOf(api.root, schema);
  return <>{(!opens(api.root, s) || s.kind === "list" || s.name || (m.item !== undefined && !m.schema)) && <div className="pb-1 text-sm">{m.item !== undefined && !m.schema && <span className="text-muted-foreground">Many, one after the other. Each is: </span>}<Type s={s} address={address} models={api.models} />{!opens(api.root, s) && <>{s.note && <Note text={s.note} className="small mt-1" />}<Rules s={s} /></>}</div>}<Fields schema={schema} root={api.root} address={address} models={api.models} /></>;
}
function Body({ api, op, address }: { api: Api; op: Operation; address: Address }) {
  const [at, setAt] = useState(0);
  const b = op.body!;
  return <section><Heading aside={<Kinds media={b.media} at={at} set={setAt} />}>{op.kind === "endpoint" ? "What to send" : "What you get"}{!b.required && op.kind === "endpoint" && <span className="ml-2 text-sm font-normal text-muted-foreground">optional</span>}</Heading>{b.note && <Note text={b.note} className="mb-3" />}<div className="border-t pt-2">{b.media[at] && <Content key={at} api={api} media={b.media[at]} address={address} />}</div></section>;
}
const colorOf = (status: string) => (/^[45]/.test(status) ? "text-removed" : /^3/.test(status) ? "text-changed" : /^[12]/.test(status) ? "text-added" : "text-muted-foreground");
function AnswerBox({ api, a, address, first }: { api: Api; a: Answer; address: Address; first: boolean }) {
  const [at, setAt] = useState(0);
  return (
    <details open={first} className="group">
      <summary className="flex cursor-pointer items-baseline gap-3 px-4 py-3 text-sm"><span className={`font-mono font-semibold ${colorOf(a.status)}`}>{a.status}</span><span className="document small min-w-0 flex-1"><Note text={answerNote(a) || "No words about it."} className="small" /></span></summary>
      <div className="px-4 pb-4">
        {a.headers.length > 0 && <div className="mb-3 text-sm"><p className="text-muted-foreground">Headers</p><ul className="divide-y">{a.headers.map((h) => { const s = shapeOf(api.root, h.schema); return <li key={h.name} className="py-2.5"><Row name={h.name} required={h.required} s={s} note={h.note}><Type s={s} address={address} models={api.models} /></Row></li>; })}</ul></div>}
        {a.media.length > 0 ? <><div className="mb-1"><Kinds media={a.media} at={at} set={setAt} /></div><Content key={at} api={api} media={a.media[at]} address={address} /></> : <p className="text-sm text-muted-foreground">There is no body.</p>}
        {a.links.length > 0 && <div className="mt-3 text-sm"><p className="text-muted-foreground">What you can do with it</p><ul className="mt-1 space-y-1">{a.links.map((l) => { const to = l.to ? operationIn(api, l.to) : undefined; return <li key={l.name}>{to ? <To to={{ ...address, op: to.id }} className="underline underline-offset-4">{to.title}</To> : l.name}{l.note && <span className="text-muted-foreground"> {l.note}</span>}</li>; })}</ul></div>}
      </div>
    </details>
  );
}

function Samples({ api, op, server }: { api: Api; op: Operation; server: string }) {
  const language = useLanguage();
  const [media, setMedia] = useState(0);
  const [example, setExample] = useState(0);
  const real = op.kind === "endpoint";
  const m = op.body?.media[media];
  const bodies = useMemo(() => (m ? samplesOf(api.root, m, "send") : []), [api, m]);
  const text = useMemo(() => { try { return real ? code(shownRequest(api, op, server || "https://your-server.example", { media: m, example }), language) : m && bodies[example] ? asText(api.root, m, bodies[example].value, bodies[example].raw) : ""; } catch { return "This request can't be shown."; } }, [api, op, server, m, example, language, real, bodies]);
  const answers = op.answers.filter((a) => a.media.length);
  const [at, setAt] = useState(0);
  const [kind, setKind] = useState(0);
  const [which, setWhich] = useState(0);
  const a = answers[at];
  const am = a?.media[kind];
  const some = useMemo(() => (am ? samplesOf(api.root, am, "answer") : []), [api, am]);
  const back = am && some[which] ? asText(api.root, am, some[which].value, some[which].raw) : undefined;
  const file = some[which]?.value === "(file)";
  return (
    <>
      {text && <Panel label="Request" title={real ? <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as Language)} className={`${small} -ml-1.5 font-medium text-foreground!`}>{LANGUAGES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select> : "Example"} tools={<>
        {op.body && op.body.media.length > 1 && <select aria-label="Form of the body" className={`${small} max-w-40`} value={media} onChange={(e) => { setMedia(Number(e.target.value)); setExample(0); }}>{op.body.media.map((x, i) => <option key={x.type} value={i}>{x.type}</option>)}</select>}
        {bodies.length > 1 && <select aria-label="Example" className={`${small} max-w-40`} value={example} onChange={(e) => setExample(Number(e.target.value))}>{bodies.map((x, i) => <option key={i} value={i}>{x.name}</option>)}</select>}
        <CopyButton variant="ghost" size="icon" className="text-muted-foreground" label="Copy" text={text} />
      </>}><Pre className="max-h-[45dvh]"><Code text={text} /></Pre></Panel>}
      {a && <Panel label="Example of an answer" title={answers.length > 1 ? <select aria-label="Answer" className={`${small} -ml-1.5 font-mono font-medium text-foreground!`} value={at} onChange={(e) => { setAt(Number(e.target.value)); setKind(0); setWhich(0); }}>{answers.map((x, i) => <option key={x.status} value={i}>{x.status}</option>)}</select> : <span className="font-mono">{a.status}</span>} tools={<>
        {a.media.length > 1 && <select aria-label="Form of the answer" className={`${small} max-w-40`} value={kind} onChange={(e) => { setKind(Number(e.target.value)); setWhich(0); }}>{a.media.map((x, i) => <option key={x.type} value={i}>{x.type}</option>)}</select>}
        {some.length > 1 && <select aria-label="Example" className={`${small} max-w-40`} value={which} onChange={(e) => setWhich(Number(e.target.value))}>{some.map((x, i) => <option key={i} value={i}>{x.name}</option>)}</select>}
        {back && !file && <CopyButton variant="ghost" size="icon" className="text-muted-foreground" label="Copy" text={back} />}
      </>}>{file ? <p className="p-3.5 text-sm text-muted-foreground">A file ({am!.type}).</p> : back ? <><Pre className="max-h-[45dvh]"><Code text={back} plain={/xml|html/.test(am!.type)} /></Pre>{isStream(am!.type) && <p className="border-t px-3.5 py-2 text-xs text-muted-foreground">It goes on like this, until one side closes it.</p>}</> : <p className="p-3.5 text-sm text-muted-foreground">There is no example.</p>}</Panel>}
    </>
  );
}
