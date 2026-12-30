import { ArrowRight, ChevronRight, ExternalLink, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Counts, Heading, Sign, To } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { type Address, go } from "@/lib/address";
import { type Change, diff, type Diff, isSame, type Past } from "@/lib/diff";
import type { Version } from "@/lib/github";
import { type Risk, risks } from "@/lib/risk";
import type { Schema } from "@/lib/schema";
import { ago } from "@/lib/time";

const Text = ({ children }: { children: string }) => <span className="[overflow-wrap:anywhere] whitespace-pre-line">{children}</span>;
export function ChangeRow({ c }: { c: Change }) {
  return (
    <li className="flex gap-2">
      <Sign kind={c.kind} />
      <div className="min-w-0">
        <span className="text-muted-foreground">{c.what === "note" ? "why it is there" : c.what}</span> {c.what !== "note" && <code className="font-mono text-[0.85em]">{c.name}</code>}
        {c.details.map((d) => (
          <div key={d.label} className="text-muted-foreground">
            {c.what !== "note" && `${d.label}: `}
            {d.was && <del className="text-removed no-underline"><span className="sr-only">was </span><Text>{d.was}</Text></del>}
            {d.was && d.is && <ArrowRight aria-label="now" className="mx-1.5 inline size-3.5" />}
            {d.is && <ins className="text-added no-underline"><Text>{d.is}</Text></ins>}
            {d.was && !d.is && " (taken out)"}
          </div>
        ))}
      </div>
    </li>
  );
}

/** What is different, table by table, and first what it can break. */
function DiffView({ d, risk, address }: { d: Diff; risk: Risk[]; address: Address }) {
  if (isSame(d)) return <p className="text-sm text-muted-foreground">The database is the same. Only comments or the order of things changed in the file.</p>;
  return (
    <div className="space-y-5 text-sm">
      {risk.length > 0 && <div className="rounded-lg bg-changed/10 p-3 sm:p-4">
        <p className="flex items-center gap-2 font-medium"><TriangleAlert className="size-4 text-changed" /> Look at {risk.length === 1 ? "this" : "these"} before you change a database that is in use</p>
        <ul className="mt-2 space-y-2">{risk.map((r, i) => <li key={i}><span className="font-medium">{r.table && !r.what.startsWith("Table ") ? `${r.table}: ` : ""}{r.what}.</span> <span className="text-muted-foreground">{r.why}</span></li>)}</ul>
        <p className="mt-2 text-xs text-muted-foreground">This follows from the two versions. It does not know your code or your rows.</p>
      </div>}
      {d.tables.map((t) => (
        <div key={t.id}>
          <p className="flex items-center gap-2 font-medium"><Sign kind={t.kind} /> {t.kind === "removed" ? t.id : <To to={{ ...address, view: "wiki", table: t.id, was: undefined }} className="underline-offset-4 hover:underline">{t.id}</To>} <span className="font-normal text-muted-foreground">{t.kind === "added" ? "is new" : t.kind === "removed" ? "is gone" : ""}</span></p>
          {t.changes.length > 0 && <ul className="mt-1.5 ml-5 space-y-1.5">{t.changes.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>}
        </div>
      ))}
      {d.other.length > 0 && <ul className="space-y-1.5">{d.other.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>}
    </div>
  );
}

const select = "h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const label = (v: Version) => `${v.number ? `#${v.number} ` : ""}${v.title}`;

export function Changes({ address, versions, past, loading }: { address: Address; versions: Version[]; past?: Past<Version>[]; loading: boolean }) {
  const [shown, setShown] = useState(20);
  const [open, setOpen] = useState(() => new Set([versions[0]?.id]));
  const schemas = useMemo(() => new Map(past?.map((p) => [p.version.id, p.schema])), [past]);
  // Compared with the version before it that can be read.
  const before = (id: string): Schema | undefined => { const i = past?.findIndex((p) => p.version.id === id) ?? -1; return i > 0 ? past![i - 1].schema : undefined; };
  const is = versions.find((v) => v.id === address.version) ?? versions[0];
  const was = versions.find((v) => v.id === address.was);
  const two = was && is && schemas.has(was.id) && schemas.has(is.id) ? { d: diff(schemas.get(was.id)!, schemas.get(is.id)!), risk: risks(schemas.get(was.id)!, schemas.get(is.id)!) } : undefined;
  const oldest = past?.[0]?.version.id;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Changes</h1>
      <p className="mt-2 max-w-[68ch] text-muted-foreground">Each commit that changed the file is a version. Its message says why, so write it for the people who come after you.</p>

      {versions.length > 1 && <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border p-3">
        <select aria-label="From this version" className={select} value={was?.id ?? ""} onChange={(e) => go({ ...address, was: e.target.value || undefined, version: e.target.value ? is.id : undefined })}><option value="">Compare two versions…</option>{versions.map((v) => <option key={v.id} value={v.id}>{label(v)}</option>)}</select>
        {was && <><ArrowRight aria-hidden className="size-4 text-muted-foreground" /><select aria-label="To this version" className={select} value={is.id} onChange={(e) => go({ ...address, version: e.target.value })}>{versions.map((v) => <option key={v.id} value={v.id}>{label(v)}</option>)}</select></>}
      </div>}

      {was ? (
        <section>
          <Heading aside={two && <Counts count={two.d.count} />}>From “{was.title}” to “{is.title}”</Heading>
          {two ? <DiffView {...two} address={address} /> : <p className="text-muted-foreground">{loading ? "Reading both versions…" : "One of them can't be read. It has a mistake in it, or it is too old to be shown here."}</p>}
        </section>
      ) : (
        <ol className="mt-6 divide-y rounded-xl border">{versions.slice(0, shown).map((v) => {
          const [now, prev] = [schemas.get(v.id), before(v.id)];
          const d = now && prev && diff(prev, now);
          const on = open.has(v.id);
          const risk = on && d ? risks(prev, now) : [];
          return (
            <li key={v.id}>
              <button type="button" aria-expanded={on} onClick={() => { const s = new Set(open); if (!s.delete(v.id)) s.add(v.id); setOpen(s); }} className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-muted/50 sm:px-4">
                <ChevronRight aria-hidden className={`size-4 shrink-0 text-muted-foreground transition-transform ${on ? "rotate-90" : ""}`} />
                <span className="min-w-0 flex-1"><span className="font-medium">{v.title}</span> {v.number && <span className="text-sm text-muted-foreground tabular-nums">#{v.number}</span>}<span className="block text-sm text-muted-foreground">{v.author}, {ago(v.date)}</span></span>
                {d ? <Counts count={d.count} /> : v.id === oldest && now ? <span className="text-xs text-muted-foreground">{now.tables.length} tables</span> : null}
              </button>
              {on && <div className="space-y-4 px-3 pb-5 sm:pr-4 sm:pl-11">
                {v.text && <p className="max-w-[72ch] whitespace-pre-line">{v.text}</p>}
                {d ? <DiffView d={d} risk={risk} address={address} /> : <p className="text-sm text-muted-foreground">{loading ? "Reading this version…" : now ? "This is the first version that is shown here." : "This version can't be read. It has a mistake in it, or it is too old to be shown here."}</p>}
                <div className="flex flex-wrap gap-2"><Button asChild variant="outline" size="sm"><To to={{ ...address, view: "wiki", version: v.id === versions[0].id ? undefined : v.id, table: undefined }}>Open this version</To></Button>{v.url && <Button asChild variant="ghost" size="sm"><a href={v.url} target="_blank" rel="noreferrer">Commit <ExternalLink /></a></Button>}</div>
              </div>}
            </li>
          );
        })}</ol>
      )}
      {!was && versions.length > shown && <Button variant="outline" className="mt-4" onClick={() => setShown(shown + 20)}>Show older versions</Button>}
      {!versions.length && <p className="mt-6 rounded-xl border border-dashed p-5 text-muted-foreground">This file is only in your browser, so there is one version. Put it into a repository on GitHub, and each commit becomes a version.</p>}
    </>
  );
}
