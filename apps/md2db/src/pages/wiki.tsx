import { ArrowRight, CircleHelp, EyeOff, Play } from "lucide-react";
import { useState } from "react";
import { Chip, CopyButton, Counts, Dot, Heading, To } from "@/components/bits";
import { Note } from "@/components/note";
import { bestBy, colorOf, partOf } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import type { Address } from "@/lib/address";
import { type Diff } from "@/lib/diff";
import { askAi, coverage, facts, why } from "@/lib/explain";
import type { Version } from "@/lib/github";
import { privateIn } from "@/lib/privacy";
import type { Schema } from "@/lib/schema";
import { ago } from "@/lib/time";

const FEW = 12;
const Number_ = ({ n, one, many }: { n: number; one: string; many: string }) => <div><dt className="text-sm text-muted-foreground">{n === 1 ? one : many}</dt><dd className="font-display text-2xl font-bold tabular-nums">{n.toLocaleString("en")}</dd></div>;

/** The first page: what this database is for, and what is in it. */
export function Wiki({ schema, address, file, versions, diffs }: { schema: Schema; address: Address; file: string; versions?: Version[]; diffs: Map<string, Diff> }) {
  const [all, setAll] = useState(false);
  const c = coverage(schema);
  const by = bestBy(schema);
  const personal = privateIn(schema);
  const parts = [...new Set([...(by === "group" ? schema.groups.map((g) => g.name) : []), ...schema.tables.map((t) => partOf(t, by) ?? "")])].map((name) => ({ name, note: schema.groups.find((g) => by === "group" && g.name === name)?.note, tables: schema.tables.filter((t) => (partOf(t, by) ?? "") === name) })).filter((p) => p.tables.length);
  const long = (schema.note?.length ?? 0) > 1400;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance">{schema.name ?? file.split("/").at(-1)}</h1>
        {schema.tables.length > 1 && <Button asChild variant="outline"><To to={{ ...address, view: "diagram", tour: true }}><Play /> Take a tour</To></Button>}
      </div>
      <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4 [&>div]:flex [&>div]:flex-col-reverse">
        <Number_ n={schema.tables.length} one="table" many="tables" />
        <Number_ n={schema.tables.reduce((n, t) => n + t.columns.length, 0)} one="column" many="columns" />
        <Number_ n={schema.refs.length} one="relation" many="relations" />
        {!!versions?.length && <Number_ n={versions[0].number ?? versions.length} one="version" many="versions" />}
        {schema.database && <div><dt className="text-sm text-muted-foreground">database</dt><dd className="font-display text-2xl font-bold">{schema.database}</dd></div>}
      </dl>

      {schema.note ? (
        <div className="mt-8">
          <div className={`relative ${long && !all ? "max-h-72 overflow-hidden" : ""}`}>
            <Note text={schema.note} />
            {long && !all && <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background" />}
          </div>
          {long && <Button variant="outline" className="mt-3" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show less" : "Read all"}</Button>}
        </div>
      ) : <p className="mt-8 text-muted-foreground">Nobody has written yet what this database is for. In DBML, that is the <code className="font-mono text-sm">Note</code> of the <code className="font-mono text-sm">Project</code>.</p>}

      <section aria-label="What is explained" className="mt-8 rounded-xl border p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium">{c.missing.length ? `${c.explained} of ${c.tables} tables say why they are there` : "Every table says why it is there"}</p>
          {c.missing.length > 0 && <CopyButton variant="outline" size="sm" text={() => askAi(schema, c.missing, file)}>Ask your AI for the rest</CopyButton>}
        </div>
        <div role="img" aria-label={`${Math.round((c.explained / (c.tables || 1)) * 100)} percent`} className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-db" style={{ width: `${(c.explained / (c.tables || 1)) * 100}%` }} /></div>
        {c.missing.length > 0 && <>
          <p className="mt-3 text-sm text-muted-foreground">These have no reason yet. Those that most others need come first. The button copies a task for the AI that works in your code.</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">{c.missing.slice(0, FEW).map((t) => <li key={t.id}><To to={{ ...address, table: t.id }} className="inline-flex h-7 items-center gap-1.5 rounded-md bg-muted px-2 text-sm hover:bg-border"><CircleHelp className="size-3.5 text-muted-foreground" /> {t.id}</To></li>)}{c.missing.length > FEW && <li className="grid h-7 place-items-center px-1 text-sm text-muted-foreground">and {c.missing.length - FEW} more</li>}</ul>
        </>}
      </section>

      {!!versions?.length && <>
        <Heading aside={<Button asChild variant="ghost" size="sm"><To to={{ ...address, view: "changes" }}>All changes <ArrowRight /></To></Button>}>What changed last</Heading>
        <ul className="divide-y rounded-xl border">{versions.slice(0, 3).map((v) => <li key={v.id}><To to={{ ...address, view: "changes", version: undefined, was: undefined }} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-muted/50"><span className="min-w-0 flex-1 basis-60 truncate font-medium">{v.title}</span>{diffs.has(v.id) && <Counts count={diffs.get(v.id)!.count} />}<span className="text-sm text-muted-foreground">{v.author}, {ago(v.date)}</span></To></li>)}</ul>
      </>}

      {parts.map((p) => (
        <section key={p.name}>
          <Heading>{p.name && !(by === "schema" && parts.length === 1) ? p.name : parts.length > 1 ? "Other tables" : "Tables"}</Heading>
          {p.note && <div className="-mt-2 mb-3 text-muted-foreground"><Note text={p.note} /></div>}
          <ul className="divide-y rounded-xl border">{p.tables.map((t) => (
            <li key={t.id}><To to={{ ...address, table: t.id }} className="grid gap-x-6 gap-y-1 px-4 py-3 hover:bg-muted/50 md:grid-cols-[14rem_1fr]">
              <span className="flex min-w-0 items-center gap-2 font-medium"><Dot color={colorOf(schema, t)} /> <span className="truncate">{by === "group" ? t.id : t.name}</span></span>
              <span className="text-pretty">{why(t) || <span className="text-muted-foreground"><CircleHelp className="mr-1.5 inline size-3.5 align-[-0.15em]" />No reason yet. {facts(schema, t)[0]}</span>}</span>
            </To></li>
          ))}</ul>
        </section>
      ))}

      {personal.length > 0 && <section id="private" className="scroll-mt-4">
        <Heading>Personal data and secrets</Heading>
        <p className="-mt-1 mb-3 max-w-[72ch] text-muted-foreground">Keep these out of logs, exports and test data. {personal.some((x) => !x.is.said) && "Those with a question mark are guessed from their name. Write classification: 'personal', 'secret' or 'none' to the column, and it is certain."}</p>
        <ul className="divide-y rounded-xl border">{[...new Set(personal.map((x) => x.table))].map((t) => <li key={t.id} className="grid gap-x-6 gap-y-2 px-4 py-3 md:grid-cols-[14rem_1fr]"><To to={{ ...address, table: t.id }} className="truncate font-medium hover:underline">{t.id}</To><span className="flex flex-wrap gap-1.5">{personal.filter((x) => x.table === t).map((x) => <Chip key={x.column.name} className={`font-mono ${x.is.care === "secret" ? "text-removed" : "text-changed"}`} title={`${x.is.label}${x.is.said ? "" : ", guessed from its name"}`}><EyeOff className="size-3" /> {x.column.name}{!x.is.said && "?"}</Chip>)}</span></li>)}</ul>
      </section>}

      {schema.enums.length > 0 && <section id="enums" className="scroll-mt-4">
        <Heading>Lists of values</Heading>
        <div className="grid gap-4 lg:grid-cols-2">{schema.enums.map((e) => <EnumCard key={e.id} e={e} />)}</div>
      </section>}

      {!!schema.events?.length && <section id="events" className="scroll-mt-4">
        <Heading>Events</Heading>
        <p className="-mt-1 mb-3 text-muted-foreground">What one part of the system tells the others.</p>
        <div className="space-y-3">{schema.events.map((e) => <EventCard key={e.name} e={e} schema={schema} address={address} />)}</div>
      </section>}

      {!!schema.settings?.length && <section id="settings" className="scroll-mt-4">
        <Heading>Settings</Heading>
        <p className="-mt-1 mb-3 text-muted-foreground">The environment variables the system reads. Only their names are here, never a value.</p>
        {schema.settings.some((s) => s.hasValue) && <p role="alert" className="mb-3 rounded-lg bg-removed/10 p-3 text-sm">In the file, {schema.settings.filter((s) => s.hasValue).map((s) => s.name).join(", ")} seems to have a real value. Take it out of the file, and change that secret where it is used: the old value stays in the history of Git.</p>}
        <ul className="divide-y rounded-xl border">{schema.settings.map((s) => <li key={s.name} className="grid gap-x-6 gap-y-1 px-4 py-3 md:grid-cols-[17rem_1fr]"><code className="font-mono text-sm leading-6 [overflow-wrap:anywhere]">{s.name}</code><span>{s.note ?? <span className="text-muted-foreground">Nobody has written down what it is for.</span>} <span className="ml-1 inline-flex gap-1.5">{s.secret && <Chip className="text-removed"><EyeOff className="size-3" /> secret</Chip>}{s.optional && <Chip>optional</Chip>}</span></span></li>)}</ul>
      </section>}
    </>
  );
}

const Places = ({ names, none }: { names: string[]; none: string }) => <span className="flex flex-wrap gap-1.5">{names.length ? names.map((n) => <span key={n} className="rounded-lg border bg-background px-2.5 py-1 text-sm">{n}</span>) : <span className="text-sm text-muted-foreground">{none}</span>}</span>;
/** Who says it, and who listens. */
export function EventCard({ e, schema, address }: { e: NonNullable<Schema["events"]>[number]; schema: Schema; address: Address }) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="font-mono text-sm font-semibold">{e.name}</h3>
      {e.note && <p className="mt-1 max-w-[72ch]">{e.note}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"><Places names={e.from} none="Nobody is written down" /><ArrowRight aria-label="tells" className="size-4 shrink-0 text-db" /><Places names={e.to} none="Nobody listens" /></div>
      {(e.data.length > 0 || e.tables.length > 0) && <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1.5 text-sm">
        {e.data.length > 0 && <div className="flex flex-wrap gap-1.5"><dt className="text-muted-foreground">Carries</dt>{e.data.map((d) => <dd key={d.name}><Chip className={`font-mono ${d.tag === "secret" ? "text-removed" : d.tag ? "text-changed" : ""}`} title={d.tag}>{d.tag && <EyeOff className="size-3" />} {d.name}</Chip></dd>)}</div>}
        {e.tables.length > 0 && <div className="flex flex-wrap gap-x-2"><dt className="text-muted-foreground">About</dt>{e.tables.map((t) => <dd key={t}>{schema.tables.some((x) => x.id === t) ? <To to={{ ...address, table: t }} className="text-db underline-offset-4 hover:underline">{t}</To> : t}</dd>)}</div>}
      </dl>}
    </div>
  );
}

export function EnumCard({ e }: { e: Schema["enums"][number] }) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="font-medium">{e.id}</h3>
      <ul className="mt-2 space-y-1.5 text-sm">{e.values.map((v) => <li key={v.name} className="flex flex-wrap gap-x-3"><code className="font-mono">{v.name}</code>{v.note && <span className="text-muted-foreground">{v.note}</span>}</li>)}</ul>
    </div>
  );
}
