import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, ChevronDown, ExternalLink, History, Menu as MenuIcon, MoreHorizontal, Pencil, Save, TriangleAlert, X } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { stringify } from "yaml";
import { AppSwitcher } from "@/components/apps";
import { To } from "@/components/bits";
import { download, Menu } from "@/components/menu";
import { addressFor } from "@/components/server";
import { Resize } from "@/components/resize";
import { Sidebar } from "@/components/sidebar";
import { SaveDraft, YourRepo } from "@/components/your-repo";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { type Address, back, go, type Place, useBack, type View } from "@/lib/address";
import { operationIn, serversOf } from "@/lib/api";
import { diff, historyOf } from "@/lib/diff";
import { lastDifferent, newsOf } from "@/lib/news";
import { plan } from "@/lib/plan";
import { hub } from "@/lib/repo";
import { blobUrl } from "@/lib/github";
import { helper, logo, program, tell } from "@/lib/host";
import { closeHub } from "@/lib/hub";
import { useServer } from "@/lib/keep";
import { pack } from "@/lib/link";
import { fromMarkdown, lineOf, parse } from "@/lib/source";
import { type File, keepDraft, keyOf, NotRead, useApi, useOld, usePast, useVersions } from "@/lib/use-api";
import { endpoint, model, overview, partsOf } from "@/lib/words";
import { EndpointNews, WhatsNew } from "@/pages/news";
import { Changes, label } from "@/pages/changes";
import { Edit } from "@/pages/edit";
import { Endpoint } from "@/pages/endpoint";
import { Model } from "@/pages/model";
import { Overview } from "@/pages/overview";

const TABS: { id: View; label: string; icon: typeof BookOpen }[] = [{ id: "docs", label: "API", icon: BookOpen }, { id: "changes", label: "Changes", icon: History }];
const Waiting = () => <div role="status" className="mx-auto w-full max-w-4xl space-y-4 p-6 sm:p-10"><span className="sr-only">Loading</span><div className="h-9 w-64 animate-pulse rounded-lg bg-muted" /><div className="h-4 w-full animate-pulse rounded bg-muted" /><div className="h-4 w-2/3 animate-pulse rounded bg-muted" /><div className="h-48 animate-pulse rounded-xl bg-muted" /></div>;

export function ApiPage({ address, place }: { address: Address; place: Place }) {
  const cache = useQueryClient();
  const versions = useVersions(place);
  const list = versions.data;
  // The newest version is the file itself.
  const version = address.view !== "changes" && address.version && address.version !== list?.[0]?.id ? address.version : undefined;
  const got = useApi(place, version);
  const past = usePast(place, list, got.data);
  const diffs = useMemo(() => new Map(past.data?.slice(1).map((p, i) => [p.version.id, diff(past.data[i].api, p.api)])), [past.data]);
  const old = useOld(place);
  const olds = useMemo(() => { const all = past.data ?? []; const i = version ? all.findIndex((p) => p.version.id === version) : all.length - 1; return i > 0 ? all.slice(0, i).reverse() : []; }, [past.data, version]);
  const was = useMemo(() => {
    if (old) return { id: "", name: old.name, api: old.api };
    const p = !got.data ? undefined : address.since ? olds.find((x) => x.version.id === address.since) : lastDifferent(olds, got.data.api);
    return p && { id: p.version.id, name: `“${label(p.version)}” (${p.version.id.slice(0, 7)})`, api: p.api };
  }, [old, olds, got.data, address.since]);
  const news = useMemo(() => (was && got.data ? newsOf(was.api, got.data.api) : undefined), [was, got.data]);
  const fresh = address.since !== undefined ? news : undefined;
  const task = (ops?: string[]) => plan(got.data!.api, news!, { from: was!.name, to: version ? version.slice(0, 7) : "now", ops, rest: "Ask me for them, or use the MCP server of md2api." });
  const [side, setSide] = useState(false);
  const [said, setSaid] = useState<string>();
  const [saving, setSaving] = useState(false);
  const main = useRef<HTMLElement>(null);
  const [server] = useServer(keyOf(place));

  // While somebody writes, the last text without a mistake stays on the other pages.
  const wrong = got.error instanceof NotRead ? got.error : undefined;
  const file: File | undefined = got.data?.file ?? wrong?.file;
  const api = got.data?.api;
  const op = api && address.op ? operationIn(api, address.op) : undefined;
  const hasModel = !!api && !!address.model && Object.hasOwn(api.models, address.model);
  const title = api?.title ?? file?.name.split("/").at(-1) ?? "md2api";
  const shown = list?.find((v) => v.id === version);
  const from = place.from === "url" ? place.url : undefined;
  const order = useMemo(() => (api ? [...new Set(partsOf(api).flatMap((p) => p.operations))].filter((o) => !fresh || fresh.d.ops.some((x) => x.id === o.id)) : []), [api, fresh]);
  const history = useMemo(() => (op && !version && past.data ? historyOf(past.data.map((p) => ({ version: p.version, api: p.api, diff: diffs.get(p.version.id) })), op.id) : []), [op, version, past.data, diffs]);
  useEffect(() => { document.title = `${op ? `${op.title} · ` : hasModel ? `${address.model} · ` : ""}${title} · md2api`; }, [title, op, hasModel, address.model]);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [address.view, address.op, address.model]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(undefined), 4000); return () => clearTimeout(t); }, [said]);
  useEffect(() => { if (!side) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setSide(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [side]);

  const inside = place.from === "program";
  const web = inside && !helper();
  const goBack = useBack();
  const edit = (line?: number) => {
    if (!file) return;
    if (inside) return tell({ type: "edit", line: line ?? (op ? lineOf(file.text, op) : hasModel ? lineOf(file.text, { model: address.model! }) : undefined) });
    if (place.from !== "draft") keepDraft({ ...file, ...(place.from === "github" && { from: { repo: place.at.repo, base: file.text } }) });
    cache.removeQueries({ queryKey: ["api", "draft"] });
    go({ place: { from: "draft" }, view: "edit", op: address.op, model: address.model });
  };
  const copy = (text: string, words: string) => void navigator.clipboard.writeText(text).then(() => setSaid(words), () => setSaid("The browser did not allow it."));
  const share = async () => {
    if (place.from === "github" || place.from === "url") return copy(location.href, "The link is copied.");
    const link = `${location.origin}/#api=${await pack(file!.text)}`;
    if (link.length > 60_000) return setSaid("This file is too large for a link. Put it on GitHub, and share the link of that page.");
    copy(link, "The link is copied. The whole file is inside it.");
  };
  const base = file?.name.split("/").at(-1)!.replace(/\.\w+$/, "") ?? "openapi";
  const convert = (to: "json" | "yaml") => {
    const { root } = parse(file!.kind === "md" ? fromMarkdown(file!.text).spec : file!.text);
    download(to === "json" ? `${JSON.stringify(root, null, 2)}\n` : stringify(root, { lineWidth: 0 }), `${base}.${to}`);
  };
  const forAi = () => copy(op ? endpoint(api!, op) : hasModel ? model(api!, address.model!) : fresh ? task() : overview(api!), "Copied as Markdown. Paste it to your AI.");

  return (
    <div className="grid h-dvh grid-rows-[auto_1fr]">
      <header className="flex h-14 items-center gap-1.5 border-b px-3">
        {!inside && <AppSwitcher here="md2api" />}
        {inside ? <img src={logo()} alt="" className="size-7 shrink-0" /> : <a href="/" onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go({ view: "docs" }); }} aria-label="md2api, start page" className="shrink-0"><img src="/logo.svg" alt="" className="size-7" /></a>}
        {inside && <Button variant="ghost" size="icon" aria-label="Back" title="Back" disabled={!goBack} onClick={back}><ArrowLeft /></Button>}
        {api && address.view === "docs" && <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Endpoints" aria-expanded={side} onClick={() => setSide(true)}><MenuIcon /></Button>}
        <To to={{ place, view: "docs", version: address.version }} className="min-w-0 truncate px-1 font-semibold max-sm:hidden">{title}</To>
        {!!list?.length && address.view === "docs" && <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild><Button variant={version ? "secondary" : "ghost"} size="sm" className="max-w-44 min-w-0 text-muted-foreground max-md:hidden" aria-label="Version"><span className="truncate">{shown ? (shown.number ? `#${shown.number} ${shown.title}` : shown.title) : version ? version.slice(0, 7) : api?.version ? `Version ${api.version}` : "Latest version"}</span> <ChevronDown /></Button></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content align="start" sideOffset={6} className="z-50 max-h-96 w-80 max-w-[90vw] overflow-y-auto rounded-xl border bg-popover p-1 text-sm shadow-lg">{list.slice(0, 50).map((v, i) => <DropdownMenu.Item key={v.id} onSelect={() => go({ ...address, version: i ? v.id : undefined })} className="cursor-default rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-muted"><span className="block truncate font-medium">{v.title}</span><span className="text-xs text-muted-foreground">{v.number ? `#${v.number}, ` : ""}{new Date(v.date).toLocaleDateString("en", { dateStyle: "medium" })}{i ? "" : ", latest"}</span></DropdownMenu.Item>)}</DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>}
        <nav aria-label="Pages" className="mx-auto flex gap-1">{TABS.filter((t) => t.id === "docs" || !inside || !versions.data || !!list?.length).map(({ id, label, icon: Icon }) => { const on = address.view === id; return <Button key={id} asChild variant="ghost" className={on ? "bg-muted" : "text-muted-foreground"}><To to={{ ...address, view: id, was: undefined, version: id === "changes" ? undefined : address.version }} aria-current={on ? "page" : undefined}><Icon className={on ? "text-api" : ""} /><span className="max-[400px]:sr-only">{label}</span></To></Button>; })}</nav>
        {file && !version && !web && <Button variant="ghost" className={address.view === "edit" ? "bg-muted" : "text-muted-foreground"} onClick={() => edit()}><Pencil /><span className="max-md:sr-only">Edit</span></Button>}
        {file && <Menu label="More" button={<Button variant="ghost" size="icon" aria-label="More"><MoreHorizontal /></Button>} items={[
          ...(inside ? [] : [["Copy a link", () => void share()] as [string, () => void]]),
          ...(api ? [["Copy this page for AI", forAi] as [string, () => void]] : []),
          ["Copy the file", () => copy(file.text, "The text is copied.")],
          ...(inside && !web ? [] : [[`Save ${file.name.split("/").at(-1)}`, () => download(file.text, file.name.split("/").at(-1)!)] as [string, () => void]]),
          ...(api && file.kind !== "json" ? [["Save as JSON", () => convert("json")] as [string, () => void]] : []),
          ...(api && file.kind !== "yaml" ? [["Save as YAML", () => convert("yaml")] as [string, () => void]] : []),
          ...(place.from === "github" ? [["See the file on GitHub", () => void open(blobUrl(place.at, version ?? place.at.ref), "_blank", "noreferrer")] as [string, () => void]] : []),
        ]} />}
        {web ? <Button variant="ghost" onClick={closeHub}><X /> Close</Button> : !inside && <ThemeToggle />}
      </header>

      <div className="grid min-h-0 lg:grid-cols-[auto_1fr]">
        {api && address.view === "docs" && <>
          {side && <button type="button" aria-label="Close the list" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSide(false)} />}
          <aside className={`relative min-h-0 w-76 max-w-[85vw] lg:w-[var(--list,19rem)] lg:max-w-[45vw] border-r bg-background max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:transition-[translate,visibility] ${side ? "" : "max-lg:invisible max-lg:-translate-x-full"}`}>
            {side && <Button variant="ghost" size="icon" aria-label="Close the list" className="absolute top-3 -right-11 bg-background lg:hidden" onClick={() => setSide(false)}><X /></Button>}
            <div className="flex h-full min-h-0 flex-col"><div className="min-h-0 flex-1"><Sidebar api={api} address={address} news={news} onPick={() => setSide(false)} /></div>{!inside && hub() && <div className="border-t p-2"><YourRepo className="w-full" onPick={() => setSide(false)} /></div>}</div>
            <Resize part="list" label="Width of the list" className="-right-2 max-lg:hidden" />
          </aside>
        </>}
        <main ref={main} className="relative flex min-h-0 min-w-0 flex-col overflow-y-auto *:shrink-0 lg:col-start-2">
          {version && <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b bg-changed/10 px-5 py-2 text-sm">You see an old version{shown && `, from ${new Date(shown.date).toLocaleDateString("en", { dateStyle: "medium" })}`}. <To to={{ ...address, version: undefined }} className="font-medium underline underline-offset-4">Go to the latest</To></p>}
          {inside && !web && wrong && api && <button type="button" onClick={() => edit(wrong.problems[0].line)} className="flex items-baseline gap-2 border-b bg-removed/10 px-5 py-2 text-left text-sm hover:bg-removed/15"><span className="shrink-0 font-medium">Line {wrong.problems[0].line}.</span> <span className="[overflow-wrap:anywhere]">{wrong.problems[0].message}</span></button>}
          {place.from === "draft" && file && (address.view !== "edit" || hub()) && <p className="flex items-center gap-3 border-b px-5 py-2 text-sm text-muted-foreground"><span className="min-w-0 flex-1">This draft is only in your browser.{!hub() && <span className="max-sm:hidden"> Save the file, and commit it to your repository.</span>}</span>{hub() && <Button size="sm" onClick={() => setSaving(true)}><Save /> Save to GitHub</Button>}</p>}
          {address.view === "edit" && file ? <Edit key={file.name} name={file.name} kind={file.kind} text={file.text} onChange={() => void cache.invalidateQueries({ queryKey: ["api", "draft"], refetchType: "none" })} />
            : address.view === "changes" && list ? <div className="mx-auto w-full max-w-4xl p-5 sm:p-10"><Changes key={list[0]?.id} address={address} versions={list} past={past.data} diffs={diffs} loading={past.isPending && list.length > 0} /></div>
            : address.view === "changes" && versions.error ? <Message title="The versions can't be read" text={versions.error.message} to={{ ...address, view: "docs" }} />
            : got.isPending ? <Waiting />
            : wrong && !api ? <Wrong e={wrong} onEdit={edit} canEdit={!version && !web} />
            : got.error && !api ? <Message title="This can't be opened" text={got.error.message} />
            : api && (address.op ? op ? <Endpoint key={op.id} api={api} op={op} address={address} place={keyOf(place)} from={from} server={addressFor(serversOf(api, op), server.index === -1 ? { ...server, index: 0 } : server, from)} history={history} news={fresh && <EndpointNews news={fresh} id={op.id} from={was!.name} task={() => task([op.id])} />} before={order[order.indexOf(op) - 1]} after={order[order.indexOf(op) + 1]} /> : <Message title={`There is no endpoint “${address.op}”`} text="It may have another path in this version." to={{ ...address, op: undefined }} />
              : address.model ? hasModel ? <Model key={address.model} api={api} name={address.model} address={address} /> : <Message title={`There is no model “${address.model}”`} text="It may have another name in this version." to={{ ...address, model: undefined }} />
              : address.since !== undefined ? <WhatsNew key={keyOf(place)} api={api} address={address} place={place} news={news} was={was} olds={olds.map((p) => p.version)} loading={versions.isPending || (past.isPending && !!list?.length)} error={versions.error?.message} task={() => task()} />
              : <Overview api={api} address={address} place={keyOf(place)} from={from} file={file!.name} versions={version ? undefined : list} diffs={diffs} />)}
        </main>
      </div>
      {saving && <SaveDraft onClose={() => setSaving(false)} />}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 text-center">{said && <span className="inline-block rounded-lg bg-primary px-3.5 py-2 text-sm text-primary-foreground shadow-lg">{said}</span>}</div>
    </div>
  );
}

function Message({ title, text, to }: { title: string; text: string; to?: Address }) {
  return <div className="mx-auto max-w-xl px-5 py-20 text-center"><h1 className="text-xl font-semibold text-balance [overflow-wrap:anywhere]">{title}</h1><p className="mt-2 text-muted-foreground">{text}</p><Button asChild variant="outline" className="mt-5"><To to={to ?? { view: "docs" }}>{to ? "See the whole API" : "Go to the start page"}</To></Button></div>;
}
function Wrong({ e, onEdit, canEdit }: { e: NotRead; onEdit: (line?: number) => void; canEdit: boolean }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-xl font-semibold">This file has {e.problems.length === 1 ? "a mistake" : `${e.problems.length} mistakes`} in it</h1>
      <ul className="mt-4 divide-y rounded-xl border text-sm">{e.problems.slice(0, 10).map((p, i) => <li key={i} className="flex gap-2.5 px-4 py-3"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-removed" /><span className="[overflow-wrap:anywhere]"><span className="font-medium">Line {p.line}.</span> {p.message}</span></li>)}</ul>
      {canEdit && <Button className="mt-5" onClick={() => onEdit(e.problems[0].line)}><Pencil /> {program() ? "Correct it" : "Correct it here"}</Button>}
      <Button asChild variant="ghost" className="mt-5 ml-2"><a href="https://learn.openapis.org" target="_blank" rel="noreferrer">How OpenAPI is written <ExternalLink /></a></Button>
    </div>
  );
}
