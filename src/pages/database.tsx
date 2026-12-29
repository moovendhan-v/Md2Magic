import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, ChevronDown, ExternalLink, History, Menu as MenuIcon, MoreHorizontal, Network, Pencil, Save, TriangleAlert, X } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppSwitcher } from "@/components/apps";
import { To } from "@/components/bits";
import { Diagram, download, Menu } from "@/components/diagram";
import { Sidebar } from "@/components/sidebar";
import { SaveDraft, YourRepo } from "@/components/your-repo";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { type Address, back, go, type Place, useBack, type View } from "@/lib/address";
import { diff } from "@/lib/diff";
import { hub } from "@/lib/repo";
import { blobUrl } from "@/lib/github";
import { hasSql, logo, program, tell } from "@/lib/host";
import { closeHub } from "@/lib/hub";
import { pack } from "@/lib/link";
import { fromMarkdown, lineOf } from "@/lib/source";
import { type Db, type File, keepDraft, keyOf, NotRead, useDb, usePast, useVersions } from "@/lib/use-db";
import { Changes } from "@/pages/changes";
import { Edit } from "@/pages/edit";
import { TablePage } from "@/pages/table";
import { Wiki } from "@/pages/wiki";

const TABS: { id: View; label: string; icon: typeof BookOpen }[] = [{ id: "wiki", label: "Tables", icon: BookOpen }, { id: "diagram", label: "Diagram", icon: Network }, { id: "changes", label: "Changes", icon: History }];
const DIALECTS = [["postgres", "PostgreSQL"], ["mysql", "MySQL"], ["mssql", "SQL Server"], ["oracle", "Oracle"]] as const;

const Waiting = () => <div role="status" className="mx-auto w-full max-w-4xl space-y-4 p-6 sm:p-10"><span className="sr-only">Loading</span><div className="h-9 w-64 animate-pulse rounded-lg bg-muted" /><div className="h-4 w-full animate-pulse rounded bg-muted" /><div className="h-4 w-2/3 animate-pulse rounded bg-muted" /><div className="h-48 animate-pulse rounded-xl bg-muted" /></div>;

export function Database({ address, place }: { address: Address; place: Place }) {
  const cache = useQueryClient();
  const versions = useVersions(place);
  const list = versions.data;
  // The newest version is the file itself.
  const version = address.view !== "changes" && address.version && address.version !== list?.[0]?.id ? address.version : undefined;
  const got = useDb(place, version);
  const past = usePast(place, list, got.data?.file.text.length ?? 0);
  const diffs = useMemo(() => new Map(past.data?.slice(1).map((p, i) => [p.version.id, diff(past.data[i].schema, p.schema)])), [past.data]);
  const [side, setSide] = useState(false);
  const [said, setSaid] = useState<string>();
  const [saving, setSaving] = useState(false);
  const main = useRef<HTMLElement>(null);

  // While somebody writes, the last text without a mistake stays on the other pages.
  const wrong = got.error instanceof NotRead ? got.error : undefined;
  const file: File | undefined = got.data?.file ?? wrong?.file;
  const db: Db | undefined = got.data;
  const table = db?.schema.tables.find((t) => t.id === address.table);
  const title = db?.schema.name ?? file?.name.split("/").at(-1) ?? "md2db";
  const shown = list?.find((v) => v.id === version);
  useEffect(() => { document.title = `${table ? `${table.id} · ` : ""}${title} · md2db`; }, [title, table]);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [address.view, address.table]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(undefined), 4000); return () => clearTimeout(t); }, [said]);
  useEffect(() => { if (!side) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setSide(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [side]);

  const inside = place.from === "program";
  const goBack = useBack();
  const edit = (line?: number) => {
    if (!file) return;
    if (inside) return tell({ type: "edit", line: line ?? (table && lineOf(file.text, table.id)) });
    if (place.from !== "draft") keepDraft({ ...file, ...(place.from === "github" && { from: { repo: place.at.repo, base: file.text } }) });
    cache.removeQueries({ queryKey: ["db", "draft"] });
    go({ place: { from: "draft" }, view: "edit", table: address.table });
  };
  const inHub = place.from === "hub";
  const share = async () => {
    try {
      if (place.from === "github" || place.from === "example") await navigator.clipboard.writeText(location.href);
      else {
        const link = `${location.origin}/#db=${await pack(file!.text)}`;
        if (link.length > 60_000) return setSaid("This file is too large for a link. Put it on GitHub, and share the link of that page.");
        await navigator.clipboard.writeText(link);
      }
      setSaid(place.from === "github" || place.from === "example" ? "The link is copied." : "The link is copied. The whole file is inside it.");
    } catch { setSaid("The browser did not allow it."); }
  };
  const base = file?.name.split("/").at(-1)!.replace(/\.\w+$/, "") ?? "database";
  const dbml = async () => (file!.kind === "md" ? fromMarkdown(file!.text).dbml.replace(/\n{3,}/g, "\n\n").trim() : file!.kind === "sql" ? await import("@/lib/sql").then((m) => { const r = m.toDbml(file!.text); return "dbml" in r ? r.dbml : ""; }) : file!.text);
  const saveSql = async (d: (typeof DIALECTS)[number]) => {
    setSaid("Making the SQL…");
    try { download((await import("@/lib/sql")).toSql(await dbml(), d[0]), `${base}.${d[0]}.sql`); setSaid(undefined); } catch { setSaid("This can't be written as SQL."); }
  };

  return (
    <div className="grid h-dvh grid-rows-[auto_1fr]">
      <header className="flex h-14 items-center gap-1.5 border-b px-3">
        {!inHub && !inside && <AppSwitcher here="md2db" />}
        {inside && <><img src={logo()} alt="" className="size-7 shrink-0" /><Button variant="ghost" size="icon" aria-label="Back" title="Back" disabled={!goBack} onClick={back}><ArrowLeft /></Button></>}
        {!inHub && !inside && <a href="/" onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go({ view: "wiki" }); }} aria-label="md2db, start page" className="shrink-0"><img src="/logo.svg" alt="" className="size-7" /></a>}
        {db && <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Tables" aria-expanded={side} onClick={() => setSide(true)}><MenuIcon /></Button>}
        <To to={{ place, view: "wiki", version: address.version }} className="min-w-0 truncate px-1 font-semibold max-sm:hidden">{title}</To>
        {!!list?.length && address.view !== "changes" && <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild><Button variant={version ? "secondary" : "ghost"} size="sm" className="max-w-44 min-w-0 text-muted-foreground max-md:hidden" aria-label="Version"><span className="truncate">{shown ? (shown.number ? `#${shown.number} ${shown.title}` : shown.title) : version ? version.slice(0, 7) : "Latest version"}</span> <ChevronDown /></Button></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content align="start" sideOffset={6} className="z-50 max-h-96 w-80 max-w-[90vw] overflow-y-auto rounded-xl border bg-popover p-1 text-sm shadow-lg">{list.slice(0, 50).map((v, i) => <DropdownMenu.Item key={v.id} onSelect={() => go({ ...address, version: i ? v.id : undefined })} className="cursor-default rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-muted"><span className="block truncate font-medium">{v.title}</span><span className="text-xs text-muted-foreground">{v.number ? `#${v.number}, ` : ""}{new Date(v.date).toLocaleDateString("en", { dateStyle: "medium" })}{i ? "" : ", latest"}</span></DropdownMenu.Item>)}</DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>}
        <nav aria-label="Pages" className="mx-auto flex gap-1">{TABS.filter((t) => t.id !== "changes" || !inside || !versions.data || !!list?.length).map(({ id, label, icon: Icon }) => { const on = address.view === id; return <Button key={id} asChild variant="ghost" className={on ? "bg-muted" : "text-muted-foreground"}><To to={{ ...address, view: id, was: undefined, version: id === "changes" ? undefined : address.version }} aria-current={on ? "page" : undefined}><Icon className={on ? "text-db" : ""} /><span className="max-sm:sr-only">{label}</span></To></Button>; })}</nav>
        {file && !version && !inHub && <Button variant="ghost" className={address.view === "edit" ? "bg-muted" : "text-muted-foreground"} onClick={() => edit()}><Pencil /><span className="max-md:sr-only">Edit</span></Button>}
        {file && <Menu label="More" button={<Button variant="ghost" size="icon" aria-label="More"><MoreHorizontal /></Button>} items={[
          ...(inHub || inside ? [] : [["Copy a link", () => void share()] as [string, () => void]]),
          ["Copy the text", () => void navigator.clipboard.writeText(file.text).then(() => setSaid("The text is copied."), () => setSaid("The browser did not allow it."))],
          ...(inside ? [] : [[`Save ${file.name.split("/").at(-1)}`, () => download(file.text, file.name.split("/").at(-1)!)] as [string, () => void]]),
          ...(db ? [...(file.kind !== "dbml" ? [["Save as DBML", () => void dbml().then((t) => download(t, `${base}.dbml`))] as [string, () => void]] : []), ...(hasSql() ? DIALECTS : []).map((d) => [`Save as SQL for ${d[1]}`, () => void saveSql(d)] as [string, () => void])] : []),
          ...(place.from === "github" ? [["See the file on GitHub", () => void open(blobUrl(place.at, version ?? place.at.ref), "_blank", "noreferrer")] as [string, () => void]] : []),
        ]} />}
        {inHub ? <Button variant="ghost" onClick={closeHub}><X /> Close</Button> : !inside && <ThemeToggle />}
      </header>

      <div className="grid min-h-0 lg:grid-cols-[auto_1fr]">
        {db && address.view !== "changes" && <>
          {side && <button type="button" aria-label="Close the list" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSide(false)} />}
          <aside className={`min-h-0 w-72 border-r bg-background max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:transition-[translate,visibility] ${side ? "" : "max-lg:invisible max-lg:-translate-x-full"}`}>
            {side && <Button variant="ghost" size="icon" aria-label="Close the list" className="absolute top-3 -right-11 bg-background lg:hidden" onClick={() => setSide(false)}><X /></Button>}
            <div className="flex h-full min-h-0 flex-col"><div className="min-h-0 flex-1"><Sidebar key={keyOf(place)} schema={db.schema} address={address} onPick={() => setSide(false)} /></div>{!inHub && hub() && <div className="border-t p-2"><YourRepo className="w-full" onPick={() => setSide(false)} /></div>}</div>
          </aside>
        </>}
        <main ref={main} className="relative flex min-h-0 min-w-0 flex-col overflow-y-auto *:shrink-0 lg:col-start-2">
          {version && <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b bg-changed/10 px-5 py-2 text-sm">You see an old version{shown && `, from ${new Date(shown.date).toLocaleDateString("en", { dateStyle: "medium" })}`}. <To to={{ ...address, version: undefined }} className="font-medium underline underline-offset-4">Go to the latest</To></p>}
          {inside && wrong && db && <button type="button" onClick={() => edit(wrong.problems[0].line)} className="flex items-baseline gap-2 border-b bg-removed/10 px-5 py-2 text-left text-sm hover:bg-removed/15"><span className="shrink-0 font-medium">Line {wrong.problems[0].line}.</span> <span className="[overflow-wrap:anywhere]">{wrong.problems[0].message}</span></button>}
          {place.from === "draft" && file && (address.view !== "edit" || hub()) && <p className="flex items-center gap-3 border-b px-5 py-2 text-sm text-muted-foreground"><span className="min-w-0 flex-1">This draft is only in your browser.{!hub() && <span className="max-sm:hidden"> Save the file, and commit it to your repository.</span>}</span>{hub() && <Button size="sm" onClick={() => setSaving(true)}><Save /> Save to GitHub</Button>}</p>}
          {address.view === "edit" && file ? <Edit key={file.name + keyOf(place)} name={file.name} kind={file.kind} text={file.text} onChange={() => void cache.invalidateQueries({ queryKey: ["db", "draft"], refetchType: "none" })} />
            : address.view === "changes" && list ? <div className="mx-auto w-full max-w-4xl p-5 sm:p-10"><Changes key={list[0]?.id} address={address} versions={list} past={past.data} loading={past.isPending && list.length > 0} /></div>
            : got.isPending ? <Waiting />
            : wrong && !db ? <Wrong e={wrong} onEdit={edit} canEdit={!version} />
            : got.error && !db ? <Message title="This can't be opened" text={got.error.message} />
            : db && (address.view === "diagram" ? <Diagram key={keyOf(place) + (version ?? "")} schema={db.schema} address={address} name={base} place={keyOf(place)} />
              : <div className="mx-auto w-full max-w-4xl p-5 pb-20 sm:p-10 sm:pb-24">{address.table ? table ? <TablePage schema={db.schema} table={table} address={address} file={file!.name} past={version ? undefined : past.data} onWrite={inside ? () => edit() : undefined} /> : <Message title={`There is no table “${address.table}”`} text="It may have another name in this version." to={{ ...address, table: undefined }} /> : <Wiki schema={db.schema} address={address} file={file!.name} versions={version ? undefined : list} diffs={diffs} />}</div>)}
          {address.view === "changes" && versions.error && <Message title="The versions can't be read" text={versions.error.message} />}
        </main>
      </div>
      {saving && <SaveDraft onClose={() => setSaving(false)} />}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 text-center">{said && <span className="inline-block rounded-lg bg-primary px-3.5 py-2 text-sm text-primary-foreground shadow-lg">{said}</span>}</div>
    </div>
  );
}

function Message({ title, text, to }: { title: string; text: string; to?: Address }) {
  return <div className="mx-auto max-w-xl px-5 py-20 text-center"><h1 className="text-xl font-semibold text-balance">{title}</h1><p className="mt-2 text-muted-foreground">{text}</p><Button asChild variant="outline" className="mt-5"><To to={to ?? { view: "wiki" }}>{to ? "See all tables" : "Go to the start page"}</To></Button></div>;
}
function Wrong({ e, onEdit, canEdit }: { e: NotRead; onEdit: (line?: number) => void; canEdit: boolean }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-xl font-semibold">This file has {e.problems.length === 1 ? "a mistake" : `${e.problems.length} mistakes`} in it</h1>
      <ul className="mt-4 divide-y rounded-xl border text-sm">{e.problems.slice(0, 10).map((p, i) => <li key={i} className="flex gap-2.5 px-4 py-3"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-removed" /><span className="[overflow-wrap:anywhere]"><span className="font-medium">Line {p.line}.</span> {p.message}</span></li>)}</ul>
      {canEdit && <Button className="mt-5" onClick={() => onEdit(e.problems[0].line)}><Pencil /> {program() ? "Correct it" : "Correct it here"}</Button>}
      <Button asChild variant="ghost" className="mt-5 ml-2"><a href="https://dbml.dbdiagram.io/docs" target="_blank" rel="noreferrer">How DBML is written <ExternalLink /></a></Button>
    </div>
  );
}
