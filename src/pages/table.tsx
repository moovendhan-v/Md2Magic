import { ArrowRight, CircleHelp, EyeOff, Network, Pencil } from "lucide-react";
import { Chip, CopyButton, Heading, KeyIcon, Sign, To } from "@/components/bits";
import { Mini } from "@/components/diagram";
import { Note } from "@/components/note";
import { Button } from "@/components/ui/button";
import type { Address } from "@/lib/address";
import { type Past, since } from "@/lib/diff";
import { askAi, facts, refsOf, sentence, why } from "@/lib/explain";
import { editUrl, type Version } from "@/lib/github";
import { privateOf } from "@/lib/privacy";
import type { Schema, Table } from "@/lib/schema";
import { ago } from "@/lib/time";
import { ChangeRow } from "@/pages/changes";
import { EnumCard, EventCard } from "@/pages/wiki";

const When = ({ v }: { v: Version }) => <>{v.author}, <time dateTime={v.date} title={new Date(v.date).toLocaleString("en")}>{ago(v.date)}</time></>;
const Reason = ({ v }: { v: Version }) => (v.url ? <a href={v.url} target="_blank" rel="noreferrer" className="font-medium underline-offset-4 hover:underline">{v.title}</a> : <span className="font-medium">{v.title}</span>);

/** One table: first why it is there, then what is in it. */
export function TablePage({ schema, table: t, address, file, past, onWrite }: { onWrite?: () => void; schema: Schema; table: Table; address: Address; file: string; past?: Past<Version>[] }) {
  const { out, in: into } = refsOf(schema, t.id);
  const lists = schema.enums.filter((e) => t.columns.some((c) => c.enum === e.id));
  const events = schema.events?.filter((e) => e.tables.includes(t.id)) ?? [];
  const history = past?.length ? since(past, t.id) : undefined;
  const first = past?.[0]?.version;
  const group = schema.groups.find((g) => g.name === t.group);
  const meta = Object.entries(t.meta);
  const connected = out.length + into.length > 0;
  return (
    <article>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-extrabold tracking-tight [overflow-wrap:anywhere]">{t.id}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">{group && <Chip title={why(group)}>{group.name}</Chip>}{t.alias && <Chip>also {t.alias}</Chip>}{meta.map(([k, v]) => <Chip key={k}>{k}: {v}</Chip>)}</div>
        </div>
        {connected && <Button asChild variant="outline"><To to={{ ...address, view: "diagram" }}><Network /> Show in the diagram</To></Button>}
      </div>

      <section className="mt-7" aria-labelledby="why">
        <h2 id="why" className="text-sm font-medium text-db">Why we have it</h2>
        {t.note ? <Note text={t.note} className="mt-1 text-[1.05rem]!" /> : (
          <div className="mt-2 rounded-xl border border-dashed p-4 sm:p-5">
            <p className="flex items-center gap-2 font-medium"><CircleHelp className="size-4 text-muted-foreground" /> Nobody has written it down yet.</p>
            <p className="mt-1 max-w-[68ch] text-muted-foreground">This is what the structure alone tells. The reason itself only your team or your code knows.</p>
            <ul className="mt-3 list-disc space-y-1 pl-5">{facts(schema, t).map((f) => <li key={f}>{f}</li>)}{history?.table && history.table !== first && <li>It came with “{history.table.title}”.</li>}</ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton variant="outline" size="sm" text={() => askAi(schema, [t], file)}>Ask your AI</CopyButton>
              {address.place?.from === "github" ? address.place.at.ref !== "HEAD" && <Button asChild variant="outline" size="sm"><a href={editUrl(address.place.at)} target="_blank" rel="noreferrer"><Pencil /> Write it on GitHub</a></Button> : onWrite ? <Button variant="outline" size="sm" onClick={onWrite}><Pencil /> Write it</Button> : <Button asChild variant="outline" size="sm"><To to={{ ...address, view: "edit", version: undefined }}><Pencil /> Write it</To></Button>}
            </div>
          </div>
        )}
        {t.note && history?.table && history.table !== first && <p className="mt-3 text-sm text-muted-foreground">It came with “<Reason v={history.table} />”. <When v={history.table} /></p>}
      </section>

      <Heading aside={<span className="text-sm text-muted-foreground tabular-nums">{t.columns.length}</span>}>Columns</Heading>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm max-sm:block sm:min-w-xl">
          <thead className="border-b max-sm:sr-only text-left text-muted-foreground"><tr><th scope="col" className="px-4 py-2 font-medium">Name</th><th scope="col" className="px-4 py-2 font-medium">Type</th><th scope="col" className="w-1/2 px-4 py-2 font-medium">What it is for</th></tr></thead>
          <tbody className="divide-y max-sm:block">{t.columns.map((c) => {
            const points = out.filter((r) => r.from.columns.includes(c.name));
            const secret = privateOf(c);
            const born = history?.columns.get(c.name);
            const late = born && born !== history?.table ? born : undefined;
            return (
              <tr key={c.name} className="align-top max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:justify-between max-sm:gap-x-3 max-sm:px-3.5 max-sm:py-3">
                <th scope="row" className="text-left sm:px-4 sm:py-2.5 font-medium"><span className="flex items-center gap-1.5 whitespace-nowrap">{c.name}{c.pk && <KeyIcon pk />}{!c.pk && points.length > 0 && <KeyIcon pk={false} />}</span></th>
                <td className="sm:px-4 sm:py-2.5"><code className="font-mono text-[0.8rem] whitespace-nowrap max-sm:text-muted-foreground">{c.type}</code></td>
                <td className="space-y-1.5 max-sm:mt-1 max-sm:basis-full sm:px-4 sm:py-2.5">
                  {c.note && <Note text={c.note} className="text-sm!" />}
                  {points.map((r) => <p key={r.id}>Points to <To to={{ ...address, table: r.to.table }} className="font-medium text-db underline-offset-4 hover:underline">{r.to.table}.{r.to.columns[r.from.columns.indexOf(c.name)] ?? r.to.columns[0]}</To></p>)}
                  <p className="flex flex-wrap gap-1.5 empty:hidden">
                    {!c.notNull && !c.pk && <Chip>can be empty</Chip>}{c.unique && !c.pk && <Chip>unique</Chip>}{c.increment && <Chip>counts up</Chip>}
                    {c.default !== undefined && <Chip className="font-mono">= {c.default}</Chip>}{c.checks.map((k) => <Chip key={k} className="font-mono">{k}</Chip>)}
                    {secret && <Chip className={secret.care === "secret" ? "text-removed" : "text-changed"} title={secret.said ? undefined : "Guessed from its name"}><EyeOff className="size-3" /> {secret.label}{!secret.said && "?"}</Chip>}
                    {Object.entries(c.meta).filter(([, v]) => v !== secret?.label).map(([k, v]) => <Chip key={k}>{k}: {v}</Chip>)}
                  </p>
                  {late && <p className="text-xs text-muted-foreground">Since “<Reason v={late} />”, {ago(late.date)}</p>}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>

      {connected && <section>
        <Heading>How it is connected</Heading>
        <Mini schema={schema} table={t} address={address} />
        <ul className="mt-4 space-y-2">{[...out.map((r) => ({ r, to: r.to.table, d: "out" as const })), ...into.map((r) => ({ r, to: r.from.table, d: "in" as const }))].map(({ r, to, d }) => (
          <li key={r.id + d} className="flex items-baseline gap-2"><ArrowRight aria-hidden className="size-3.5 shrink-0 self-center text-muted-foreground" /><span>{sentence(schema, r, d)} {to !== t.id && <To to={{ ...address, table: to }} className="text-db underline-offset-4 hover:underline">{to}</To>}</span></li>
        ))}</ul>
      </section>}

      {(t.indexes.length > 0 || t.checks.length > 0) && <section>
        <Heading>Indexes and checks</Heading>
        <ul className="divide-y rounded-xl border">
          {t.indexes.map((i, n) => <li key={n} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm"><code className="font-mono">{i.columns.join(", ")}</code>{i.pk ? <Chip>primary key</Chip> : i.unique && <Chip>{i.columns.length > 1 ? "unique together" : "unique"}</Chip>}{i.type && <Chip>{i.type}</Chip>}{i.name && <span className="text-muted-foreground">{i.name}</span>}{i.note && <span className="basis-full text-muted-foreground">{i.note}</span>}</li>)}
          {t.checks.map((c) => <li key={c} className="px-4 py-2.5 text-sm"><code className="font-mono">{c}</code> <Chip className="ml-2">always true</Chip></li>)}
        </ul>
      </section>}

      {lists.length > 0 && <section><Heading>Its lists of values</Heading><div className="grid gap-4 lg:grid-cols-2">{lists.map((e) => <EnumCard key={e.id} e={e} />)}</div></section>}

      {events.length > 0 && <section><Heading>Events about it</Heading><div className="space-y-3">{events.map((e) => <EventCard key={e.name} e={e} schema={schema} address={address} />)}</div></section>}

      {!!t.records?.rows.length && <section>
        <Heading>Example rows</Heading>
        <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm"><thead className="border-b text-left text-muted-foreground"><tr>{t.records.columns.map((c) => <th key={c} scope="col" className="px-4 py-2 font-medium">{c}</th>)}</tr></thead><tbody className="divide-y">{t.records.rows.slice(0, 20).map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="px-4 py-2 font-mono text-[0.8rem]">{v || <span className="text-muted-foreground">empty</span>}</td>)}</tr>)}</tbody></table></div>
      </section>}

      {history && history.changed.length > 0 && <section>
        <Heading>Its history</Heading>
        <ol className="space-y-5">{history.changed.map(({ version: v, change }) => (
          <li key={v.id} className="border-l-2 pl-4">
            <p><Reason v={v} /> <span className="text-sm text-muted-foreground"><When v={v} /></span></p>
            {v.text && <p className="mt-0.5 max-w-[72ch] text-sm whitespace-pre-line text-muted-foreground">{v.text}</p>}
            <ul className="mt-1.5 space-y-1 text-sm">{change.kind === "added" ? <li className="flex gap-2"><Sign kind="added" /> {v === first && past!.length > 1 ? "It was there from the first version that is shown here." : "The table was made."}</li> : change.kind === "removed" ? <li className="flex gap-2"><Sign kind="removed" /> The table was taken out.</li> : change.changes.map((c, i) => <ChangeRow key={i} c={c} />)}</ul>
          </li>
        ))}</ol>
      </section>}
    </article>
  );
}
