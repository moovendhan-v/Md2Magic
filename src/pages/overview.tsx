import { ChevronRight, ExternalLink, Sparkles, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyButton, Counts, Heading, Method, Path, To } from "@/components/bits";
import { Note } from "@/components/note";
import { addressFor, ServerChoice } from "@/components/server";
import type { Address } from "@/lib/address";
import type { Api } from "@/lib/api";
import type { Diff } from "@/lib/diff";
import type { Version } from "@/lib/github";
import { useServer } from "@/lib/keep";
import { ago } from "@/lib/time";
import { askAi, overview, partsOf, schemeWords, unexplained } from "@/lib/words";

export function Overview({ api, address, place, from, file, versions, diffs }: { api: Api; address: Address; place: string; from?: string; file: string; versions?: Version[]; diffs: Map<string, Diff> }) {
  const [choice, setChoice] = useServer(place);
  const parts = partsOf(api);
  const silent = unexplained(api);
  const said = api.operations.length - silent.length;
  const last = versions?.[0];
  const d = last && diffs.get(last.id);
  return (
    <div className="mx-auto w-full max-w-4xl p-5 pb-20 sm:p-10 sm:pb-24">
      <p className="text-sm text-muted-foreground">{[api.version && `Version ${api.version}`, api.spec.startsWith("2") ? `Swagger ${api.spec}` : `OpenAPI ${api.spec}`, api.licence?.name].filter(Boolean).join(", ")}</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-balance [overflow-wrap:anywhere]">{api.title}</h1>
      {api.summary && <p className="mt-3 max-w-[60ch] text-lg text-pretty text-muted-foreground">{api.summary}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <CopyButton variant="outline" size="sm" text={() => overview(api)}>Copy for AI</CopyButton>
        <Button asChild variant="outline" size="sm"><To to={{ ...address, since: "" }}><Sparkles /> What is new</To></Button>
        {([[api.more?.url, api.more?.note ?? "Read more"], [api.contact?.url, api.contact?.name ?? "Contact"], [api.terms, "Terms"]] as const).map(([url, name]) => url && /^https?:/i.test(url) && <a key={name} href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">{name} <ExternalLink className="size-3.5" /></a>)}
      </div>
      {last && <To to={{ ...address, view: "changes" }} className="mt-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm hover:bg-muted/50">{d?.risks.length ? <TriangleAlert role="img" aria-label="It can break programs" className="size-4 shrink-0 text-changed" /> : null}<span className="min-w-0 flex-1"><span className="font-medium">{last.title}</span><span className="block text-muted-foreground">{last.author}, {ago(last.date)}</span></span>{d && <Counts count={d.count} />}<ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" /></To>}
      {api.note && <Note text={api.note} className="mt-8" />}

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <section><h2 className="mb-3 text-lg font-semibold tracking-tight">Where it is</h2><ServerChoice servers={api.servers.length ? api.servers : [{ url: "/", variables: {} }]} choice={choice.index === -1 ? { ...choice, index: 0 } : choice} set={setChoice} from={from} /><p className="mt-2.5 flex items-center gap-1 text-sm"><code className="min-w-0 font-mono [overflow-wrap:anywhere]">{addressFor(api.servers.length ? api.servers : [{ url: "/", variables: {} }], choice.index === -1 ? { ...choice, index: 0 } : choice, from) || "/"}</code><CopyButton variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" label="Copy the address" text={() => addressFor(api.servers, choice, from)} /></p></section>
        {api.schemes.length > 0 && <section><h2 className="mb-3 text-lg font-semibold tracking-tight">Login</h2><ul className="space-y-3 text-sm">{api.schemes.map((s) => <li key={s.id}><code className="font-mono font-medium">{s.id}</code> <span className="text-muted-foreground">{schemeWords(s)}</span>{s.note && <Note text={s.note} className="small" />}</li>)}</ul></section>}
      </div>

      {parts.map((p) => (
        <section key={p.name}>
          <Heading>{p.name}</Heading>
          {p.note && <Note text={p.note} className="small mb-3" />}
          <ul className="divide-y rounded-xl border">{p.operations.map((o) => <li key={o.id}><To to={{ ...address, op: o.id }} className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-baseline gap-x-2 px-4 py-2.5 hover:bg-muted/50 sm:grid-cols-[3.75rem_minmax(0,1fr)_minmax(0,1fr)]"><Method method={o.method} className="text-xs" /><span className={`font-medium [overflow-wrap:anywhere] ${o.deprecated ? "text-muted-foreground line-through" : ""}`}>{o.title}</span>{o.title !== o.path && <span className="font-mono text-[0.8rem] text-muted-foreground [overflow-wrap:anywhere] max-sm:col-start-2"><Path path={o.path} /></span>}</To></li>)}</ul>
        </section>
      ))}

      {(silent.length > 0 || api.remarks.length > 0) && <Heading>For those who write it</Heading>}
      {silent.length > 0 && <div className="rounded-xl border p-4 text-sm"><div className="flex flex-wrap items-center justify-between gap-3"><p><strong className="font-medium">{said} of {api.operations.length}</strong> endpoints say what they are for.</p><CopyButton variant="outline" size="sm" text={() => askAi(api, silent, file)}>Copy a task for your AI</CopyButton></div><div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-api" style={{ width: `${(said / api.operations.length) * 100}%` }} /></div><ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">{silent.slice(0, 12).map((o) => <li key={o.id}><To to={{ ...address, op: o.id }} className="font-mono text-[0.8rem] text-muted-foreground hover:text-foreground">{o.id}</To></li>)}{silent.length > 12 && <li className="text-muted-foreground">and {silent.length - 12} more</li>}</ul></div>}
      {api.remarks.length > 0 && <details className="mt-3 rounded-xl border text-sm"><summary className="cursor-pointer px-4 py-3">{api.remarks.length === 1 ? "One thing in the file is" : `${api.remarks.length} things in the file are`} not right</summary><ul className="divide-y border-t px-4">{api.remarks.slice(0, 50).map((r, i) => <li key={i} className="py-2.5 text-muted-foreground [overflow-wrap:anywhere]">{r}</li>)}</ul></details>}
    </div>
  );
}
