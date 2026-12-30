import { Check, ImagePlus, Plus, Search } from "lucide-react";
import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LAYOUTS } from "@/layouts";
import { Paged } from "@/components/paged";
import { Still, useReady } from "@/components/still";
import { archIcons, lookPicture } from "@/lib/ask";
import { lookOf, type Doc, type Sheet } from "@/lib/doc";
import { allIcons, type Icons } from "@/lib/icons";
import { OWN, type Menu, type Option } from "@/lib/options";

const SWATCHES = ["#c026d3", "#dc2626", "#ea580c", "#f59e0b", "#16a34a", "#0d9488", "#0891b2", "#2563eb", "#6366f1", "#8b5cf6", "#db2777", "#64748b"];
/** What most images need comes first. */
const FIRST = "monitor smartphone server database cloud globe lock key shield user users mail bell zap clock calendar check circle-check x triangle-alert search settings folder file-text code terminal git-branch package truck shopping-cart credit-card chart-line chart-column brain bot sparkles lightbulb rocket target flag heart star message-circle phone camera image video mic play link layers workflow network cpu hard-drive refresh-cw arrow-right trending-up book-open graduation-cap house building map-pin".split(" ");

function SheetAs({ doc, sheet, as }: { doc: Doc; sheet: Sheet; as?: string }) {
  const one = useMemo(() => ({ ...doc, sheets: [{ ...sheet, use: as }] }), [doc, sheet, as]);
  const { ready } = useReady(one);
  return <span className="grid h-28 place-items-center overflow-hidden bg-muted/50"><Still ready={ready} size={lookOf(doc, sheet).sizes[0]} className="max-h-28 max-w-full" /></span>;
}
function LookAs({ block, look, dark }: { block: string; look: string; dark: boolean }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let gone = false;
    void lookPicture(block, look, dark).then((s) => gone || setSrc(s), () => {});
    return () => void (gone = true);
  }, [block, look, dark]);
  return <span className="grid h-24 place-items-center overflow-hidden bg-muted/50 p-1.5">{src && <img src={src} alt="" className="max-h-full max-w-full object-contain" />}</span>;
}
/** What else can stand in a place of the text. It stays open, so that one can try things and see the images change. */
export function OptionMenu({ menu, typed, anchor, doc, moment, active, onActive, onPick, onClose, onShown }: {
  menu: Menu; /** What was typed so far, which narrows the list. */ typed: string; anchor: () => DOMRect | undefined; doc: Doc; moment: unknown;
  active: number; onActive: (i: number) => void; onPick: (value: string, dragging?: boolean) => void; onClose: () => void; onShown: (values: string[]) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [words, setWords] = useState("");
  const { kind } = menu;
  const [lucide, setLucide] = useState<Icons>();
  useEffect(() => { if (kind === "icon") void allIcons().then(setLucide, () => {}); }, [kind]);
  const sheet = menu.sheet === undefined ? undefined : doc.sheets[menu.sheet];

  const [options, others] = useMemo((): [Option[], Option[]] => {
    if (kind === "layout" && sheet) {
      const all = LAYOUTS.map((a) => ({ value: a.id, about: a.about.replaceAll("`", ""), fits: !a.needs || a.needs.has(sheet), needs: a.needs?.what.replaceAll("`", "") }));
      return [[{ value: "", name: "Choose for me", about: "md2image takes what suits the words" }, ...all.filter((a) => a.fits)], all.filter((a) => !a.fits).map((a) => ({ value: a.value, about: a.needs }))];
    }
    if (kind === "icon") return [lucide ? [...new Set([...FIRST.filter((n) => n in lucide), ...Object.keys(lucide)])].map((value) => ({ value })) : [], []];
    return [menu.options, []];
  }, [kind, sheet, lucide, menu.options]);
  const asked = (words || (options.some((o) => o.value === typed) ? "" : typed)).trim().toLowerCase();
  const found = useMemo(() => {
    const hits = asked ? options.filter((o) => [o.value, o.name, o.about].some((t) => t?.toLowerCase().includes(asked))).sort((a, b) => Number(!a.value.startsWith(asked)) - Number(!b.value.startsWith(asked))) : options;
    return hits.slice(0, kind === "icon" ? 180 : 400);
  }, [options, asked, kind]);
  useEffect(() => onShown(found.map((o) => o.value)), [found, onShown]);

  // The pictures of the diagram icons come in groups.
  const [pictures, setPictures] = useState<Map<string, string>>(new Map());
  const dark = document.documentElement.classList.contains("dark");
  useEffect(() => {
    if (kind !== "arch-icon") return;
    let gone = false;
    void (async () => {
      for (let i = 0; i < Math.min(found.length, 260) && !gone; i += 20) {
        const got = await archIcons(found.slice(i, i + 20).map((o) => o.value), dark).catch(() => null);
        if (!got || gone) return;
        setPictures((was) => new Map([...was, ...got]));
      }
    })();
    return () => void (gone = true);
  }, [kind, found, dark]);

  // It opens where the present choice is.
  const placed = useRef(false);
  useEffect(() => {
    if (placed.current || !found.length || active >= 0) return;
    placed.current = true;
    el.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "center" });
  }, [found, active]);

  const wide = kind === "layout" || kind === "look" ? 480 : kind === "icon" || kind === "arch-icon" ? 380 : 320;
  const [place, setPlace] = useState<React.CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    const put = () => {
      const at = anchor();
      if (!at) return;
      const [below, above] = [innerHeight - at.bottom - 16, at.top - 16];
      const width = Math.min(wide, innerWidth - 16);
      const down = below >= 300 || below >= above;
      setPlace({ width, left: Math.max(8, Math.min(at.left, innerWidth - width - 8)), maxHeight: Math.min(460, Math.max(160, down ? below : above)), ...(down ? { top: at.bottom + 6 } : { bottom: innerHeight - at.top + 6 }) });
    };
    put();
    window.addEventListener("resize", put);
    // Also when the text below it is scrolled.
    window.addEventListener("scroll", put, true);
    return () => { window.removeEventListener("resize", put); window.removeEventListener("scroll", put, true); };
  }, [anchor, wide, moment]);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!el.current?.contains(e.target as Node)) onClose(); };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [onClose]);
  useEffect(() => { el.current?.querySelector(`[data-option="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  const chosen = (v: string) => (kind === "many" ? menu.value.split(",").includes(v) : menu.value === v);
  const props = (o: Option, i: number) => ({ type: "button" as const, "data-option": i, "aria-pressed": chosen(o.value), onClick: () => onPick(o.value), onPointerEnter: () => onActive(i) });
  const tile = (i: number, o: Option) => `w-full overflow-hidden rounded-lg border text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${chosen(o.value) ? "border-brand ring-1 ring-brand" : i === active ? "border-foreground/50" : ""}`;
  const colour = /^#[0-9a-f]{6}$/i.test(menu.value) ? menu.value : "#c026d3";
  let group = "";
  return createPortal(
    <div
      ref={el} role="dialog" aria-label={menu.title} style={place}
      // The cursor stays in the text, except for the fields of the menu.
      onPointerDown={(e) => { if (!(e.target as Element).closest("input")) e.preventDefault(); }}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
      className="fixed z-50 flex flex-col overflow-hidden rounded-xl border bg-popover text-sm text-popover-foreground shadow-2xl"
    >
      <p className="shrink-0 px-3 pt-2.5 pb-1.5 text-xs font-medium text-muted-foreground">{menu.title}</p>
      {(kind === "icon" || kind === "arch-icon" || (options.length > 14 && kind !== "layout")) && (
        <label className="mx-2 mb-2 flex h-8 shrink-0 items-center gap-2 rounded-lg border px-2 focus-within:ring-2 focus-within:ring-ring"><Search className="size-3.5 text-muted-foreground" /><input type="search" value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && found[0]) onPick(found[0].value); }} placeholder={kind === "icon" ? "Find one of 1,900 icons" : "Find"} aria-label="Find in the menu" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
      )}
      {kind === "color" ? (
        <div className="p-3 pt-1">
          <div className="grid grid-cols-6 gap-2">{SWATCHES.map((c) => <button key={c} type="button" aria-label={c} title={c} onClick={() => onPick(c)} className={`h-9 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring ${c === menu.value.toLowerCase() ? "ring-2 ring-foreground ring-offset-2 ring-offset-popover" : ""}`} style={{ background: c }} />)}</div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg border p-2 focus-within:ring-2 focus-within:ring-ring"><input type="color" value={colour} onChange={(e) => onPick(e.target.value, true)} className="h-6 w-9 cursor-pointer border-0 bg-transparent p-0" /> Any other colour <code className="ml-auto text-xs text-muted-foreground">{menu.value}</code></label>
        </div>
      ) : (
        <Paged key={asked} count={found.length} className="px-2 pb-2">
          {kind === "layout" || kind === "look" ? (
            <ul className="grid grid-cols-2 gap-2 p-0.5">{found.map((o, i) => (
              <li key={o.value}><button {...props(o, i)} title={o.about} className={tile(i, o)}>
                {kind === "look" ? <LookAs block={menu.block ?? ""} look={o.value} dark={(sheet ? lookOf(doc, sheet) : doc.settings).theme === "dark"} /> : sheet && <SheetAs doc={doc} sheet={sheet} as={o.value || undefined} />}
                <span className="flex items-center gap-2 px-2 py-1.5 font-medium">{o.name ?? o.value}{chosen(o.value) && <Check className="ml-auto size-4" />}</span>
                {kind === "look" && <span className="-mt-1 block truncate px-2 pb-1.5 text-xs text-muted-foreground">{o.about}</span>}
              </button></li>
            ))}</ul>
          ) : kind === "icon" || kind === "arch-icon" ? (
            <ul className={`grid gap-1.5 p-0.5 ${kind === "icon" ? "grid-cols-6" : "grid-cols-4"}`}>{found.map((o, i) => (
              <li key={o.value}><button {...props(o, i)} title={o.value} aria-label={o.value} className={`${tile(i, o)} grid place-items-center gap-1 px-1 py-2`}>
                {kind === "icon" ? <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{lucide?.[o.value]?.map(([tag, a], k) => createElement(tag, { ...a, key: k }))}</svg>
                  : <span className="grid size-8 place-items-center">{pictures.has(o.value) && <img src={pictures.get(o.value)} alt="" className="size-8 object-contain" />}</span>}
                <span className="w-full truncate text-center text-[10px] text-muted-foreground">{o.value.replace(/^(aws|azure|gcp|k8s)-/, "")}</span>
              </button></li>
            ))}</ul>
          ) : (
            <ul>{found.map((o, i) => {
              const head = o.group && o.group !== group ? (group = o.group) : "";
              return (
                <li key={o.value}>
                  {head && <p className="px-2 pt-2 pb-1 text-xs text-muted-foreground">{head}</p>}
                  <span className={`flex items-center rounded-lg ${i === active ? "bg-muted" : ""}`}>
                    <button {...props(o, i)} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="grid size-4 shrink-0 place-items-center">{o.value === OWN ? <ImagePlus className="size-4 text-muted-foreground" /> : menu.once ? <Plus className="size-4 text-muted-foreground" /> : chosen(o.value) && <Check className="size-4 text-brand" />}</span>
                      <span className="min-w-0"><span className={`block ${o.name ? "font-medium" : "font-mono text-[13px]"}`}>{o.name ?? o.value}</span>{o.about && <span className="block text-xs text-muted-foreground">{o.about}</span>}</span>
                    </button>
                  </span>
                </li>
              );
            })}</ul>
          )}
          {!found.length && (kind !== "icon" || lucide) && <p className="px-2 py-3 text-muted-foreground">Nothing has this name.</p>}
          {!!others.length && !asked && <div className="mt-3 border-t px-1 pt-2 text-xs text-muted-foreground"><p className="mb-1">These need something else in the image:</p><ul className="grid gap-0.5">{others.map((o) => <li key={o.value}><b className="font-medium text-foreground">{o.value}</b>: {o.about}</li>)}</ul></div>}
        </Paged>
      )}
    </div>,
    document.body,
  );
}
