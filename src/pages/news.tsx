import { FileUp, TriangleAlert, X } from "lucide-react";
import { useRef, useState } from "react";
import { CopyButton, Heading, Method, Path, To } from "@/components/bits";
import { program } from "@/lib/host";
import { Button } from "@/components/ui/button";
import { type Address, go, type Place } from "@/lib/address";
import { type Api, type Operation, operationIn } from "@/lib/api";
import type { OpChange, Risk } from "@/lib/diff";
import type { Version } from "@/lib/github";
import type { News } from "@/lib/news";
import { chooseOld } from "@/lib/use-api";
import { ChangeRow, label, select } from "@/pages/changes";

function What({ risks, change, most }: { risks: Risk[]; change: OpChange; most: number }) {
  const [all, setAll] = useState(false);
  return (
    <div className="space-y-2 text-sm">
      {risks.length > 0 && <ul className="space-y-1.5">{risks.slice(0, all ? undefined : most).map((r, i) => <li key={i} className="flex gap-2 [overflow-wrap:anywhere]"><TriangleAlert role="img" aria-label="Can break programs" className="mt-0.5 size-3.5 shrink-0 text-changed" /><span><span className="font-medium">{r.what}.</span> <span className="text-muted-foreground">{r.why}</span></span></li>)}</ul>}
      <ul className="space-y-1.5">{change.changes.slice(0, all ? undefined : most).map((c, i) => <ChangeRow key={i} c={c} />)}</ul>
      {!all && Math.max(risks.length, change.changes.length) > most && <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={() => setAll(true)}>Show all {change.changes.length} changes</Button>}
    </div>
  );
}

/** Above an endpoint, while only what is new is shown. */
export function EndpointNews({ news, id, from, task }: { news: News; id: string; from: string; task: () => string }) {
  const change = news.d.ops.find((o) => o.id === id);
  if (!change) return <p className="mt-4 rounded-lg bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">Nothing changed here since {from}.</p>;
  const added = change.kind === "added";
  return (
    <section aria-label="What is new" className={`mt-5 max-w-4xl rounded-xl p-4 ${added ? "bg-added/10" : "bg-changed/10"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 text-sm [overflow-wrap:anywhere]"><strong className="font-medium">{added ? "New" : "Changed"}</strong> since {from}</p><CopyButton variant="outline" size="sm" text={task}>{added ? "Copy how to add it, for AI" : "Copy how to update, for AI"}</CopyButton></div>
      {!added && <div className="mt-3"><What risks={news.d.risks.filter((r) => r.op === id)} change={change} most={8} /></div>}
    </section>
  );
}

function OldFile({ place }: { place: Place }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  return <><input ref={input} type="file" hidden accept=".yaml,.yml,.json,.md" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void chooseOld(place, f).then(setError); }} /><Button variant="outline" onClick={() => input.current?.click()}><FileUp /> Choose the older file</Button>{error && <p role="alert" className="basis-full text-sm text-destructive">{error}</p>}</>;
}

/** Only what is new since a version: what to update in an app, and what it can use now. */
export function WhatsNew({ api, address, place, news, was, olds, loading, error, task }: { api: Api; address: Address; place: Place; news?: News; was?: { id: string; name: string }; olds: Version[]; loading: boolean; error?: string; task: () => string }) {
  const git = place.from === "github" || (place.from === "program" && olds.length > 0);
  const ops = news?.d.ops ?? [];
  const risks = (id: string) => news!.d.risks.filter((r) => r.op === id);
  const [gone, fresh, changed] = [ops.filter((o) => o.kind === "removed"), ops.filter((o) => o.kind === "added"), ops.filter((o) => o.kind === "changed").sort((a, b) => Number(!risks(a.id).length) - Number(!risks(b.id).length))];
  const wide = news?.d.risks.filter((r) => !r.op) ?? [];
  const line = (o: Operation) => <To to={{ ...address, op: o.id }} className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-baseline gap-x-2 underline-offset-4 hover:underline"><Method method={o.method} className="text-xs" /><span className="min-w-0"><span className={`font-medium [overflow-wrap:anywhere] ${o.deprecated ? "text-muted-foreground line-through" : ""}`}>{o.title}</span>{o.title !== o.path && <span className="block font-mono text-[0.8rem] text-muted-foreground [overflow-wrap:anywhere]"><Path path={o.path} /></span>}</span></To>;
  return (
    <div className="mx-auto w-full max-w-4xl p-5 pb-20 sm:p-10 sm:pb-24">
      <div className="flex flex-wrap items-start justify-between gap-3"><h1 className="font-display text-3xl font-extrabold tracking-tight">What is new</h1><Button asChild variant="ghost" size="sm" className="text-muted-foreground max-sm:-ml-2.5"><To to={{ ...address, since: undefined }}><X /> See the whole API</To></Button></div>
      <p className="mt-2 max-w-[68ch] text-muted-foreground">What to update in an app that uses this API, and what it can use now.</p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {olds.length > 0 && <select aria-label="Since this version" className={`${select} basis-60`} value={address.since || was?.id || ""} onChange={(e) => go({ ...address, since: e.target.value }, true)}>{!was && <option value={address.since || ""}>Choose a version…</option>}{olds.map((v) => <option key={v.id} value={v.id}>Since {label(v)}</option>)}</select>}
        {!git && was && <p className="min-w-0 flex-1 text-sm [overflow-wrap:anywhere]">Since {was.name}</p>}
        {!git && was && <OldFile place={place} />}
        {news && <CopyButton className="h-9" text={task}>Copy the plan for AI</CopyButton>}
      </div>

      {!news ? <div className="mt-6 rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
        {loading ? "Reading the versions…" : error ? error : git ? address.since ? "This version can't be read. It has a mistake in it, or it is too old to be shown here." : "There is no older version of this file yet." : <div className="flex flex-wrap items-center gap-3"><p className="basis-full">This file has no versions, because it {place.from === "program" ? "is not in Git yet" : "does not come from GitHub"}. Choose the file that your app was written for, and you see what is new since then. It stays in {program() ?? "your browser"}.</p><OldFile place={place} /></div>}
      </div> : <>
        <p className="mt-4 text-sm text-muted-foreground">{[[fresh.length, "new"], [changed.length, "to update"], [gone.length, "gone"]].filter(([n]) => n).map(([n, w]) => `${n} ${w}`).join(", ") || "No endpoint is new or changed."}</p>
        {wide.length > 0 && <ul className="mt-4 space-y-1.5 rounded-xl bg-changed/10 p-4 text-sm">{wide.map((r, i) => <li key={i}><span className="font-medium">{r.what}.</span> <span className="text-muted-foreground">{r.why}</span></li>)}</ul>}
        {gone.length > 0 && <><Heading>Stop using</Heading><ul className="divide-y rounded-xl border text-sm">{gone.map((o) => <li key={o.id} className="px-4 py-3"><span className="font-mono [overflow-wrap:anywhere] line-through">{o.id}</span> <span className="text-muted-foreground">{o.title}</span></li>)}</ul></>}
        {changed.length > 0 && <><Heading>Update</Heading><ul className="divide-y rounded-xl border">{changed.map((o) => { const op = operationIn(api, o.id); return <li key={o.id} className="px-4 py-4">{op && line(op)}<div className="mt-2.5 sm:ml-17"><What risks={risks(o.id)} change={o} most={3} /></div></li>; })}</ul></>}
        {fresh.length > 0 && <><Heading>New</Heading><ul className="divide-y rounded-xl border">{fresh.map((o) => { const op = operationIn(api, o.id); return op && <li key={o.id} className="px-4 py-3">{line(op)}</li>; })}</ul></>}
      </>}
    </div>
  );
}
