import { ChevronDown } from "lucide-react";
import { useCallback, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import { LAYOUTS } from "@/layouts";
import { InsertMenu } from "@/components/insert-menu";
import { OptionMenu } from "@/components/option-menu";
import { colored, type Piece } from "@/lib/colored";
import { setLayout } from "@/lib/edit";
import type { Doc, Settings } from "@/lib/doc";
import { insertsAt, type Insert } from "@/lib/insert";
import { OWN, spotsOf, type Menu, type Spot } from "@/lib/options";

export interface EditorHandle {
  /** Goes to a line, from 1. `mark` chooses all of it. */
  goTo(line: number, mark?: boolean): void;
  put(cursor: number): void;
}
/** Which menu is open: that of a place in a line, that of an image, or that of a line that asks what can be put there. */
type Open = { line: number; nth: number; typing: boolean } | { sheet: number } | { insert: number };

/** The pieces of a line, cut where a place with a menu begins and ends. */
function cut(pieces: Piece[], spots: Spot[]) {
  let at = 0;
  return pieces.flatMap(([kind, text]) => {
    const start = at;
    at += text.length;
    const edges = [...new Set([start, at, ...spots.flatMap((s) => [s.from, s.to]).filter((x) => x > start && x < start + text.length)])].sort((a, b) => a - b);
    return edges.slice(0, -1).map((from, i) => ({ kind, text: text.slice(from - start, edges[i + 1] - start), spot: spots.findIndex((s) => from >= s.from && from < s.to) }));
  });
}

/**
 * The text in colours. The letters are written by a layer below a clear text field, and both wrap in the same way.
 * The stripe on the left is beside each image. What has dots below it has a menu.
 */
export function Editor({ md, doc, names, active, onChange, onSheet, onOwn, onSlides, onMore, onAdded, onAsking, settings, handle }: {
  md: string; doc: Doc; /** The layout of each image. */ names: string[]; active: number;
  onChange: (md: string, typing: boolean) => void; /** The cursor was put into an image. */ onSheet: (sheet: number) => void; /** A place for a picture of your own was clicked. */ onOwn: (menu: Menu) => void; /** Another slide is wanted for an image. */ onSlides: (sheet: number) => void; /** New slides are wanted behind an image. */ onMore: (sheet: number) => void; /** An image was put in here. */ onAdded: (sheet: number) => void; /** The text without the `/` that asks, while the menu is open: the images don't show it. */ onAsking: (clean?: string) => void; settings: Settings; handle: Ref<EditorHandle>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [over, setOver] = useState("");
  const [at, setAt] = useState(-1);
  /** The empty line with the cursor. */
  const [empty, setEmpty] = useState(0);
  const shown = useRef<string[]>([]);

  const spots = useMemo(() => {
    const byLine = new Map<number, Spot[]>();
    for (const s of spotsOf(md)) byLine.set(s.line, [...(byLine.get(s.line) ?? []), s]);
    return byLine;
  }, [md]);
  const heads = useMemo(() => new Map(doc.sheets.map((s) => [s.line, s.id])), [doc]);
  const lines = useMemo(() => colored(md).map((l, i) => ({ sheet: l.sheet, pieces: cut(l.pieces, spots.get(i + 1) ?? []) })), [md, spots]);
  const texts = useMemo(() => md.split("\n"), [md]);
  const placeOf = (cursor: number) => {
    const before = md.slice(0, cursor).split("\n");
    return { line: before.length, column: before.at(-1)!.length };
  };

  useImperativeHandle(handle, () => ({
    put: (cursor) => field.current?.setSelectionRange(cursor, cursor),
    goTo: (line, mark) => {
      const [el, row] = [box.current, page.current?.children[line - 1] as HTMLElement | undefined];
      if (!el || !row) return;
      if (mark) {
        const from = texts.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
        field.current?.focus({ preventScroll: true });
        field.current?.setSelectionRange(from, from + (texts[line - 1]?.length ?? 0));
      }
      const { offsetTop: top, offsetHeight: tall } = row;
      if (mark ? top < el.scrollTop || top + tall > el.scrollTop + el.clientHeight : true) el.scrollTo({ top: Math.max(0, top - (mark ? el.clientHeight / 2 : 16)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    },
  }), [texts]);

  const onShown = useCallback((v: string[]) => void (shown.current = v), []);
  const close = useCallback(() => { setOpen(null); setAt(-1); }, []);
  const spot = open && "line" in open ? spots.get(open.line)?.[open.nth] : undefined;
  const menu = useMemo((): Menu | null => {
    if (spot) return spot.menu();
    const s = open && "sheet" in open ? doc.sheets[open.sheet] : undefined;
    return s ? { title: "Show this image as", kind: "layout", value: s.use ?? "", options: [], sheet: s.id, pick: (v) => setLayout(md, s.id, v || undefined) } : null;
  }, [spot, open, doc, md]);
  const inserts = useMemo(() => (open && "insert" in open ? insertsAt(md, open.insert, LAYOUTS, true) : null), [open, md]);
  const asking = inserts?.clean;
  useLayoutEffect(() => {
    onAsking(asking);
    // Also when the text is no longer there, such as while a slide is chosen.
    return () => onAsking(undefined);
  }, [asking, onAsking]);
  const insert = (o: Insert) => {
    if (!inserts || !open || !("insert" in open)) return;
    close();
    if (o.ask) {
      onChange(inserts.clean, false);
      if (o.ask === "slides") return onMore(inserts.sheet);
      if (o.ask === "own") return onOwn({ title: "Picture", kind: "own", value: "", options: [], pick: o.own ?? inserts.own });
      page.current?.children[(doc.sheets[inserts.sheet]?.line ?? 1) - 1]?.scrollIntoView({ block: "nearest" });
      return setOpen({ sheet: inserts.sheet });
    }
    const put = o.put!();
    if (put.sheet !== undefined) onAdded(put.sheet);
    onChange(put.md, false);
    if (put.open) { setAt(-1); setOpen({ line: put.open, nth: 0, typing: false }); }
    // A field whose text is changed puts its cursor at the very end.
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(put.from, put.to);
      page.current?.children[put.md.slice(0, put.from).split("\n").length - 1]?.scrollIntoView({ block: "nearest" });
    });
  };
  const anchor = useCallback(() => {
    if (!open) return;
    if ("insert" in open) return page.current?.children[open.insert - 1]?.getBoundingClientRect();
    if ("sheet" in open) return page.current?.querySelector(`[data-chip="${open.sheet}"]`)?.getBoundingClientRect();
    const row = page.current?.children[open.line - 1];
    return (row?.querySelector(`[data-spot="${open.nth}"]`) ?? row)?.getBoundingClientRect();
  }, [open]);
  const pick = (value: string, dragging = false) => {
    if (!menu) return;
    if (value === OWN) { close(); return onOwn({ ...menu, value: "" }); }
    const next = menu.kind === "layout" && !value && menu.sheet !== undefined ? setLayout(md, menu.sheet) : menu.pick(value);
    onChange(next, dragging);
    if (menu.once || (spot && menu.kind === "layout" && !value)) close();
    else setOpen((o) => (o && "line" in o ? { ...o, typing: false } : o));
    if (!spot || document.activeElement !== field.current) return;
    // A field whose text is changed puts its cursor at the very end.
    const cursor = texts.slice(0, spot.line - 1).reduce((n, l) => n + l.length + 1, 0) + spot.from;
    requestAnimationFrame(() => field.current?.setSelectionRange(cursor, cursor));
  };

  const show = (s?: { line: number; nth: number }) => {
    const m = s && spots.get(s.line)?.[s.nth]?.menu();
    if (m?.kind === "own" || m?.kind === "slides") {
      close();
      return m.kind === "own" ? onOwn(m) : onSlides(m.sheet ?? 0);
    }
    setOpen(s ? { ...s, typing: false } : null);
  };
  /** The place with a menu that is under the pointer. */
  const under = (x: number, y: number) => {
    for (const el of page.current?.querySelectorAll<HTMLElement>("[data-spot]") ?? []) {
      const near = el.getBoundingClientRect();
      if (y < near.top - 2 || y > near.bottom + 2) continue;
      if ([...el.getClientRects()].some((r) => x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 2 && y <= r.bottom + 2)) return { line: Number(el.dataset.line), nth: Number(el.dataset.spot) };
    }
  };
  const layer = "col-start-1 row-start-1 min-w-0 py-3 pr-4 pl-5 font-mono text-[13px] leading-[1.65] whitespace-pre-wrap [overflow-wrap:anywhere] [tab-size:2]";
  return (
    <div ref={box} className="relative h-[45dvh] overflow-y-auto bg-muted/30 focus-within:ring-2 focus-within:ring-ring focus-within:ring-inset lg:h-auto lg:min-h-0 lg:flex-1">
      <div className="grid min-h-full">
        <div ref={page} aria-hidden className={`md-colors pointer-events-none ${layer}`}>
          {lines.map(({ pieces, sheet }, i) => (
            <div key={i} className={`relative min-h-[1.65em] ${sheet >= 0 && sheet === active ? "md-active" : ""}`}>
              {sheet >= 0 && <i className={`absolute -left-5 h-full w-[3px] ${sheet % 2 ? "bg-brand/35" : "bg-brand"}`} />}
              {empty === i + 1 && !texts[i]?.trim() && <span className="absolute left-0.5 font-sans text-muted-foreground/70">Type / to add something</span>}
              {pieces.map(({ kind, text, spot: nth }, k) => {
                const mine = open && "line" in open && open.line === i + 1 && open.nth === nth;
                return nth >= 0 ? <span key={k} data-line={i + 1} data-spot={nth} className={`md-spot ${kind && `md-${kind}`} ${mine || over === `${i + 1} ${nth}` ? "md-over" : ""}`}>{text}</span> : kind ? <span key={k} className={`md-${kind}`}>{text}</span> : text;
              })}
              {heads.has(i + 1) && names[heads.get(i + 1)!] && (
                <button type="button" tabIndex={-1} data-chip={heads.get(i + 1)} onClick={() => { const s = heads.get(i + 1)!; onSheet(s); setAt(-1); setOpen({ sheet: s }); }} className="pointer-events-auto absolute top-0 -right-2 z-10 flex h-[1.65em] items-center gap-0.5 rounded-md border bg-background px-1.5 font-sans text-[11px] text-muted-foreground hover:text-foreground">{names[heads.get(i + 1)!]}<ChevronDown className="size-3" /></button>
              )}
            </div>
          ))}
        </div>
        <textarea
          ref={field} aria-label="Markdown" aria-describedby="menus" value={md} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          onChange={(e) => {
            const { value, selectionStart } = e.target;
            onChange(value, true);
            // After `theme:` or `@use` and such, the menu comes by itself, and what is typed narrows it.
            const before = value.slice(0, selectionStart).split("\n");
            // `/` or `@` at the beginning of a line asks what can be put there.
            const whole = value.split("\n")[before.length - 1] === before.at(-1);
            if (whole && (/^\s*[/@]$/.test(before.at(-1)!) || (open && "insert" in open && open.insert === before.length)) && insertsAt(value, before.length, LAYOUTS)) {
              setAt(0);
              return setOpen({ insert: before.length });
            }
            const here = spotsOf(value).filter((s) => s.line === before.length);
            const nth = here.findIndex((s) => before.at(-1)!.length >= s.from && before.at(-1)!.length <= s.to && !/^(color|own|slides)$/.test(s.menu().kind));
            if (nth >= 0 && (here[nth].from === here[nth].to || (open && "line" in open && open.typing && open.line === before.length))) { setAt(-1); setOpen({ line: before.length, nth, typing: true }); } else close();
          }}
          onPointerMove={(e) => { const s = e.pointerType === "mouse" ? under(e.clientX, e.clientY) : undefined; setOver(s ? `${s.line} ${s.nth}` : ""); }}
          onPointerLeave={() => setOver("")}
          onSelect={(e) => {
            const { selectionStart: a, selectionEnd: b } = e.currentTarget;
            const { line } = placeOf(a);
            setEmpty(a === b && !texts[line - 1]?.trim() && insertsAt(md, line, LAYOUTS, true) ? line : 0);
          }}
          onBlur={() => setEmpty(0)}
          onClick={(e) => {
            const { selectionStart: a, selectionEnd: b } = e.currentTarget;
            const { sheet } = lines[placeOf(a).line - 1] ?? { sheet: -1 };
            if (sheet >= 0) onSheet(sheet);
            const s = a === b || e.detail === 0 ? under(e.clientX, e.clientY) : undefined;
            setAt(-1);
            show(s);
          }}
          onKeyDown={(e) => {
            if (e.key === " " && e.ctrlKey) {
              const { line, column } = placeOf(e.currentTarget.selectionStart);
              const nth = (spots.get(line) ?? []).findIndex((s) => column >= s.from && column <= s.to);
              if (nth >= 0) { setAt(0); show({ line, nth }); }
              else if (insertsAt(md, line, LAYOUTS, true)) { setAt(0); setOpen({ insert: line }); }
              return e.preventDefault();
            }
            if (inserts) {
              const last = inserts.options.length - 1;
              if (e.key === "Escape") close();
              else if (e.key === "ArrowDown") setAt(Math.min(last, at + 1));
              else if (e.key === "ArrowUp") setAt(Math.max(0, at - 1));
              else if ((e.key === "Enter" || e.key === "Tab") && inserts.options[at]) insert(inserts.options[at]);
              else return;
              return e.preventDefault();
            }
            if (!menu) return;
            const all = shown.current;
            if (e.key === "Escape") close();
            else if (e.key === "ArrowDown" && all.length) setAt(Math.min(all.length - 1, at + 1));
            else if (e.key === "ArrowUp" && all.length) setAt(Math.max(0, at - 1));
            else if (e.key === "Enter" && at >= 0 && all[at] !== undefined) { pick(all[at]); close(); }
            else if (e.key === "Tab" && open && "line" in open && open.typing && all.length) { pick(all[Math.max(0, at)]); close(); }
            else return;
            e.preventDefault();
          }}
          className={`relative block resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-brand/30 selection:text-transparent ${over ? "cursor-pointer" : ""} ${layer}`}
        />
        <span id="menus" className="sr-only">Control and Space opens a menu where there is something to choose. A slash at the beginning of a line shows what can be added.</span>
      </div>
      {inserts && <InsertMenu title={inserts.title} options={inserts.options} anchor={anchor} moment={md} settings={settings} active={at} onActive={setAt} onPick={insert} onClose={close} />}
      {menu && open && !("insert" in open) && <OptionMenu key={"line" in open ? `${open.line} ${open.nth}` : `sheet ${open.sheet}`} menu={menu} typed={"line" in open && open.typing && spot ? texts[spot.line - 1].slice(spot.from, spot.to) : ""} anchor={anchor} doc={doc} moment={md} active={at} onActive={setAt} onPick={pick} onClose={close} onShown={onShown} />}
    </div>
  );
}
