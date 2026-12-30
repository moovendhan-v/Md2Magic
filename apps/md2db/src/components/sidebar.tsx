import { ArrowDownAZ, ChevronRight, ChevronsDownUp, ChevronsUpDown, CircleHelp, EyeOff, List, Radio, Search, SlidersHorizontal, Table2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dot, To } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Address } from "@/lib/address";
import { privateIn } from "@/lib/privacy";
import type { Schema, Table } from "@/lib/schema";

export type By = "group" | "schema";
/** The groups that somebody made, or else the schemas. */
export const bestBy = (s: Schema): By => (s.groups.length ? "group" : "schema");
export const partOf = (t: Table, by: By) => (by === "group" ? t.group : t.schema);
export const colorOf = (schema: Schema, t: Table) => t.color ?? schema.groups.find((g) => g.name === t.group)?.color;

/** All tables. A click opens one, the arrow before it shows its columns. */
export function Sidebar({ schema, address, onPick }: { schema: Schema; address: Address; onPick?: () => void }) {
  const [find, setFind] = useState("");
  const [sorted, setSorted] = useState(false);
  const [only, setOnly] = useState(false);
  const [by, setBy] = useState<By>(bestBy(schema));
  const [shut, setShut] = useState(new Set<string>());
  const [open, setOpen] = useState(new Set<string>());
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const words = find.trim().toLowerCase();
  const missing = schema.tables.some((t) => !t.note);
  const canSwitch = schema.groups.length > 0 && new Set(schema.tables.map((t) => t.schema)).size > 1;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => { list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" }); }, [address.table]);

  const parts = useMemo(() => {
    const fits = (t: Table) => (!only || !t.note) && (!words || t.id.toLowerCase().includes(words) || t.columns.some((c) => c.name.toLowerCase().includes(words)));
    const names = [...new Set([...(by === "group" ? schema.groups.map((g) => g.name) : []), ...schema.tables.map((t) => partOf(t, by) ?? "")])];
    return names.sort((a, b) => Number(!a) - Number(!b)).map((name) => {
      const tables = schema.tables.filter((t) => (partOf(t, by) ?? "") === name && fits(t));
      return { name, tables: sorted ? tables.toSorted((a, b) => a.name.localeCompare(b.name)) : tables };
    }).filter((p) => p.tables.length);
  }, [schema, by, sorted, only, words]);
  const toggle = (set: Set<string>, id: string) => { const s = new Set(set); if (!s.delete(id)) s.add(id); return s; };
  const more = [
    { id: "private", n: privateIn(schema).length, icon: EyeOff, one: "private column", many: "private columns" },
    { id: "enums", n: schema.enums.length, icon: List, one: "list of values", many: "lists of values" },
    { id: "events", n: schema.events?.length ?? 0, icon: Radio, one: "event", many: "events" },
    { id: "settings", n: schema.settings?.length ?? 0, icon: SlidersHorizontal, one: "setting", many: "settings" },
  ];
  const allShut = parts.every((p) => shut.has(p.name));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-2 p-3">
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
          <Input ref={input} type="search" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search tables and columns" placeholder="Search tables and columns" className="pl-8" />
        </div>
        <div className="flex items-center gap-1">
          {canSwitch && <Button variant="ghost" size="sm" onClick={() => { setBy(by === "group" ? "schema" : "group"); setShut(new Set()); }}>By {by === "group" ? "group" : "schema"}</Button>}
          {missing && <Button variant="ghost" size="sm" aria-pressed={only} className={only ? "bg-muted" : "text-muted-foreground"} title="Only tables where nobody has written down why they are there" onClick={() => setOnly(!only)}><CircleHelp /> No reason yet</Button>}
          <span className="ml-auto" />
          <Button variant="ghost" size="icon-sm" aria-pressed={sorted} className={sorted ? "bg-muted" : "text-muted-foreground"} aria-label="Sort by name" title="Sort by name" onClick={() => setSorted(!sorted)}><ArrowDownAZ /></Button>
          {parts.length > 1 && <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={allShut ? "Open all groups" : "Close all groups"} title={allShut ? "Open all groups" : "Close all groups"} onClick={() => setShut(allShut ? new Set() : new Set(parts.map((p) => p.name)))}>{allShut ? <ChevronsUpDown /> : <ChevronsDownUp />}</Button>}
        </div>
      </div>
      <nav ref={list as never} aria-label="Tables" className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-6 text-sm">
        {parts.map((p) => {
          const closed = shut.has(p.name) && !words;
          return (
            <section key={p.name} className="mb-3">
              {(parts.length > 1 || p.name) && <button type="button" aria-expanded={!closed} onClick={() => setShut(toggle(shut, p.name))} className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs font-medium text-muted-foreground hover:text-foreground"><ChevronRight aria-hidden className={`size-3.5 transition-transform ${closed ? "" : "rotate-90"}`} /> <span className="truncate">{p.name || "Other tables"}</span> <span className="ml-auto tabular-nums">{p.tables.length}</span></button>}
              {!closed && <ul>{p.tables.map((t) => {
                const here = address.table === t.id;
                const hits = words && !t.id.toLowerCase().includes(words) ? t.columns.filter((c) => c.name.toLowerCase().includes(words)) : undefined;
                const columns = hits ?? (open.has(t.id) ? t.columns : []);
                return (
                  <li key={t.id}>
                    <div className={`group flex items-center rounded-md ${here ? "bg-muted font-medium" : "hover:bg-muted/60"}`}>
                      <button type="button" aria-label={`Columns of ${t.id}`} aria-expanded={columns.length > 0} onClick={() => setOpen(toggle(open, t.id))} className="grid h-8 w-6 shrink-0 place-items-center text-muted-foreground hover:text-foreground"><ChevronRight aria-hidden className={`size-3.5 transition-transform ${columns.length ? "rotate-90" : ""}`} /></button>
                      <To to={{ ...address, view: address.view === "diagram" ? "diagram" : "wiki", table: t.id, was: undefined }} onClick={onPick} aria-current={here ? "page" : undefined} title={t.id} className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-2">
                        <Dot color={colorOf(schema, t)} /> <span className="truncate">{by === "group" ? t.id : t.name}</span>
                        {!t.note && <CircleHelp className="ml-auto size-3.5 shrink-0 text-muted-foreground/70" aria-label="No reason written yet" />}
                      </To>
                    </div>
                    {columns.length > 0 && <ul className="mb-1 ml-[1.35rem] border-l pl-2.5">{columns.map((c) => <li key={c.name}><To to={{ ...address, view: "wiki", table: t.id, was: undefined }} onClick={onPick} className="flex items-baseline gap-2 rounded px-1.5 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"><span className="truncate">{c.name}</span><span className="ml-auto max-w-1/2 truncate font-mono text-[0.7rem] opacity-70">{c.type}</span></To></li>)}</ul>}
                  </li>
                );
              })}</ul>}
            </section>
          );
        })}
        {!parts.length && <p className="flex items-center gap-2 px-2 py-6 text-muted-foreground"><Table2 className="size-4" /> {words ? "No table or column has that name." : "Nothing to show."}</p>}
        {!words && !only && more.filter((m) => m.n).map(({ id, n, icon: Icon, one, many }) => <To key={id} to={{ ...address, view: "wiki", table: undefined, was: undefined }} onClick={() => { onPick?.(); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60); }} className="flex items-center gap-2 rounded-md px-1.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"><Icon className="size-3.5" /> {n} {n === 1 ? one : many}</To>)}
      </nav>
    </div>
  );
}
