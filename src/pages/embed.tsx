import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Method, Path } from "@/components/bits";
import { setDark } from "@/components/theme";
import { addressOf, go, type Place, useHref } from "@/lib/address";
import type { Api } from "@/lib/api";
import { askText } from "@/lib/host";
import { listen, openHub, say } from "@/lib/hub";
import { FILES, kindOf, kindOfText, type Read, read } from "@/lib/source";
import { partsOf } from "@/lib/words";
import { ApiPage } from "@/pages/api";

interface Shown { name: string; md: string; whole: boolean; index?: number }
/** The text is that of a block when the file is Markdown, so there the name says nothing about it. */
const kind = (name: string, text: string) => (FILES.test(name) && kindOf(name) !== "md" ? kindOf(name) : kindOfText(text));

/** What Md2Magic shows of an API: its endpoints in a page, or all of it over the window. */
export function Embed() {
  const [show, setShow] = useState<Shown>();
  const [got, setGot] = useState<Read>();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => listen((m) => {
    if (m.type !== "md2magic:show" || typeof m.md !== "string" || typeof m.name !== "string") return;
    setDark(!!m.dark, false);
    openHub(m.name, !!m.dark);
    setShow({ name: m.name, md: m.md, whole: !!m.whole, index: typeof m.index === "number" ? m.index : undefined });
  }), []);
  const { md, name } = show ?? {};
  useEffect(() => {
    if (md === undefined) return;
    let old = false;
    void read(md, kind(name!, md), (path) => askText(undefined, path)).catch((e: Error): Read => ({ problems: [{ message: e.message, line: 1 }] })).then((r) => !old && setGot(r));
    return () => { old = true; };
  }, [md, name]);
  useEffect(() => {
    if (!got || !show) return;
    if (show.whole) return say({ type: "md2magic:shown" });
    if (!box.current) return;
    const watch = new ResizeObserver(() => say({ type: "md2magic:size", height: Math.ceil(box.current!.getBoundingClientRect().height) }));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [got, show]);
  if (!got || !show) return null;
  if (show.whole) return <Whole show={show} op={show.index === undefined ? undefined : got.api?.operations[show.index]?.id} />;
  return <div ref={box}>{got.api ? <Endpoints api={got.api} onOpen={(index) => say({ type: "md2magic:open", index })} /> : <p className="p-5 text-sm"><span className="font-medium">Line {got.problems[0].line}.</span> {got.problems[0].message}</p>}</div>;
}

/** All of the file that the API is in, which Md2Magic reads: here is only the text that it began with. */
function Whole({ show, op }: { show: Shown; op?: string }) {
  const href = useHref();
  const cache = useQueryClient();
  const place = useMemo((): Place => ({ from: "program", name: show.name }), [show.name]);
  const address = useMemo(() => ({ ...addressOf(new URL(href, "https://page").search, ""), place }), [href, place]);
  useEffect(() => { if (op) go({ place, view: "docs", op }, true); }, [op, place]);
  const first = useRef(show.md);
  useEffect(() => { if (first.current !== show.md) void cache.invalidateQueries(); first.current = show.md; }, [show.md, cache]);
  return <ApiPage address={address} place={place} />;
}

const MOST = 12;
function Endpoints({ api, onOpen }: { api: Api; onOpen(index: number): void }) {
  const [all, setAll] = useState(false);
  const parts = partsOf(api);
  const many = api.operations.length;
  let left = all ? Infinity : MOST + 2 >= many ? many : MOST;
  return (
    <div className="p-4 sm:p-5">
      <p className="text-xs text-muted-foreground">{[api.version && `Version ${api.version}`, `${many} ${many === 1 ? "endpoint" : "endpoints"}`].filter(Boolean).join(", ")}</p>
      <h1 className="mt-0.5 text-lg font-semibold tracking-tight text-balance [overflow-wrap:anywhere]">{api.title}</h1>
      {api.summary && <p className="mt-1 max-w-[65ch] text-sm text-pretty text-muted-foreground">{api.summary}</p>}
      {parts.map((p) => {
        const some = p.operations.slice(0, left);
        left -= some.length;
        return some.length > 0 && (
          <section key={p.name} className="mt-4">
            {parts.length > 1 && <h2 className="mb-1.5 text-sm font-medium">{p.name}</h2>}
            <ul className="divide-y rounded-lg border">{some.map((o) => (
              <li key={o.id}><button type="button" onClick={() => onOpen(api.operations.findIndex((x) => x.id === o.id))} className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-2 px-3 py-2 text-left text-sm outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)]">
                <Method method={o.method} short className="text-xs" /><span className={`font-mono text-[0.8rem] [overflow-wrap:anywhere] ${o.deprecated ? "line-through" : ""}`}><Path path={o.path} /></span><span className="truncate text-muted-foreground max-sm:col-start-2">{o.title === o.path ? "" : o.title}</span>
              </button></li>
            ))}</ul>
          </section>
        );
      })}
      {!all && many > MOST + 2 && <button type="button" onClick={() => setAll(true)} className="mt-3 rounded text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">Show the other {many - MOST} endpoints</button>}
    </div>
  );
}
