import { ChevronRight, ChevronsDownUp, ChevronsUpDown, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Counts, Method, Sign, To } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Address, go } from "@/lib/address";
import type { Api } from "@/lib/api";
import type { News } from "@/lib/news";
import { partsOf, search } from "@/lib/words";

/** All endpoints and models. */
export function Sidebar({ api, address, news, onPick }: { api: Api; address: Address; news?: News; onPick?: () => void }) {
  const [find, setFind] = useState("");
  const only = address.since !== undefined ? news : undefined;
  const kinds = useMemo(() => new Map(only?.d.ops.map((o) => [o.id, o.kind])), [only]);
  const parts = useMemo(() => { const all = partsOf(api); return only ? all.map((p) => ({ ...p, operations: p.operations.filter((o) => kinds.has(o.id)) })).filter((p) => p.operations.length) : all; }, [api, only, kinds]);
  const models = useMemo(() => (only ? [...only.models.added, ...only.models.changed] : Object.keys(api.models)), [api, only]);
  const gone = only?.d.ops.filter((o) => o.kind === "removed") ?? [];
  const holds = (name: string) => parts.find((p) => p.name === name)?.operations.some((o) => o.id === address.op);
  // In a large API, only the part that is read is open.
  const [shut, setShut] = useState(() => new Set([...(api.operations.length > 40 ? parts.map((p) => p.name).filter((n) => !holds(n)) : []), ...(models.length > 12 && !address.model ? ["models"] : [])]));
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLElement>(null);
  const hits = useMemo(() => search(api, find, 60), [api, find]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName);
      if (!((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey))) return;
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  // What is read is always to be seen, also after a link on the page.
  useEffect(() => {
    const part = address.model ? "models" : parts.find((p) => p.operations.some((o) => o.id === address.op))?.name;
    if (part) setShut((s) => (s.has(part) ? new Set([...s].filter((x) => x !== part)) : s));
    requestAnimationFrame(() => list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" }));
  }, [address.op, address.model, parts]);
  // What is left after the choice is short, so all of it is open.
  useEffect(() => { if (only) setShut(new Set(parts.length > 40 ? parts.map((p) => p.name) : [])); }, [!!only]);
  const toggle = (id: string) => { const s = new Set(shut); if (!s.delete(id)) s.add(id); setShut(s); };
  const all = [...parts.map((p) => p.name), ...(models.length ? ["models"] : [])];
  const allShut = all.every((n) => shut.has(n));
  const to = (more: Partial<Address>): Address => ({ ...address, view: "docs", op: undefined, model: undefined, was: undefined, ...more });
  const row = (here: boolean) => `flex min-h-8 items-center gap-2 rounded-md px-2 py-1 ${here ? "bg-muted font-medium" : "hover:bg-muted/60"}`;
  const head = (id: string, label: string, n: number) => <button type="button" aria-expanded={!shut.has(id)} onClick={() => toggle(id)} className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1.5 text-left font-medium hover:text-foreground"><ChevronRight aria-hidden className={`size-3.5 shrink-0 text-muted-foreground transition-transform ${shut.has(id) ? "" : "rotate-90"}`} /> <span className="min-w-0 truncate">{label}</span> <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">{n}</span></button>;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex gap-1 p-3">
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
          <Input ref={input} type="search" value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setFind(""); if (e.key === "ArrowDown") { e.preventDefault(); list.current?.querySelector("a")?.focus(); } }} aria-label="Search endpoints, fields and models" placeholder="Search" className="pl-8" />
        </div>
        {all.length > 1 && !find && <Button variant="ghost" size="icon" className="text-muted-foreground" aria-label={allShut ? "Open all groups" : "Close all groups"} title={allShut ? "Open all groups" : "Close all groups"} onClick={() => setShut(allShut ? new Set() : new Set(all))}>{allShut ? <ChevronsUpDown /> : <ChevronsDownUp />}</Button>}
      </div>
      <button type="button" role="switch" aria-checked={address.since !== undefined} onClick={() => go({ ...address, since: address.since === undefined ? "" : undefined })} className="mx-3 mb-3 flex min-h-9 items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-sm hover:bg-muted/50">
        <span aria-hidden className={`flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors ${address.since !== undefined ? "bg-api" : "bg-muted-foreground/40"}`}><span className={`size-3 rounded-full bg-background transition-transform ${address.since !== undefined ? "translate-x-3" : ""}`} /></span>
        <span className="min-w-0 flex-1">Only new and changed</span>{news && <Counts count={news.d.count} />}
      </button>
      <nav ref={list} aria-label="Endpoints" className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-6 text-sm">
        {find.trim() ? hits.length ? <ul>{hits.map((h, i) => <li key={i}><To to={to(h.op ? { op: h.op.id } : { model: h.model })} onClick={onPick} className={row(false)}>
          {h.op ? <Method short method={h.op.method} className="w-9 text-[0.7rem]" /> : <span className="w-9 shrink-0 text-[0.7rem] text-muted-foreground">Model</span>}
          <span className="min-w-0"><span className={`block truncate ${h.kind === "field" ? "font-mono text-[0.8rem]" : ""}`}>{h.text}</span>{h.kind !== "model" && <span className="block truncate text-xs text-muted-foreground">{h.kind === "field" ? `in ${h.op ? h.op.title : h.model}` : h.op!.path}</span>}</span>
        </To></li>)}</ul> : <p className="px-2 py-4 text-muted-foreground">Nothing has these words in it.</p> : <>
          <To to={to({})} onClick={onPick} aria-current={address.view === "docs" && !address.op && !address.model ? "page" : undefined} className={row(address.view === "docs" && !address.op && !address.model)}>{address.since === undefined ? "Overview" : "What is new"}</To>
          {only && !parts.length && !models.length && !gone.length && <p className="px-2 py-4 text-muted-foreground">No endpoint is new or changed.</p>}
          {parts.map((p, i) => (
            <section key={p.name} className="mt-2">
              {p.group && p.group !== parts[i - 1]?.group && <p className="mt-5 mb-1 px-2 text-xs text-muted-foreground">{p.group}</p>}
              {head(p.name, p.name, p.operations.length)}
              {!shut.has(p.name) && <ul className="ml-3 border-l pl-1.5">{p.operations.map((o) => {
                const here = address.op === o.id;
                return <li key={o.id}><To to={to({ op: o.id })} onClick={onPick} aria-current={here ? "page" : undefined} title={`${o.method} ${o.path}`} className={row(here)}><Method short method={o.method} className="w-9 text-[0.7rem]" /><span className={`min-w-0 [overflow-wrap:anywhere] ${o.deprecated ? "text-muted-foreground line-through" : ""}`}>{o.title}</span>{kinds.has(o.id) && <span className="ml-auto"><Sign kind={kinds.get(o.id)!} /></span>}</To></li>;
              })}</ul>}
            </section>
          ))}
          {models.length > 0 && <section className="mt-2">{head("models", "Models", models.length)}{!shut.has("models") && <ul className="ml-3 border-l pl-1.5">{models.map((m) => <li key={m}><To to={to({ model: m })} onClick={onPick} aria-current={address.model === m ? "page" : undefined} className={row(address.model === m)}><span className="truncate">{m}</span>{only && <span className="ml-auto"><Sign kind={only.models.added.includes(m) ? "added" : "changed"} /></span>}</To></li>)}</ul>}</section>}
          {gone.length > 0 && <section className="mt-2">{head("gone", "Gone", gone.length)}{!shut.has("gone") && <ul className="ml-3 border-l pl-1.5">{gone.map((o) => <li key={o.id} className="flex min-h-8 items-center gap-2 px-2 py-1 text-muted-foreground"><span className="min-w-0 [overflow-wrap:anywhere] line-through">{o.id}</span></li>)}</ul>}</section>}
        </>}
      </nav>
    </div>
  );
}
