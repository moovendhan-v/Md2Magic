import { Download, Maximize, Minus, Play, Plus, RotateCcw, X } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { type PointerEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { To } from "@/components/bits";
import { bestBy, colorOf, partOf } from "@/components/sidebar";
import { useDark } from "@/components/theme";
import { Tour } from "@/components/tour";
import { Button } from "@/components/ui/button";
import { program, tell } from "@/lib/host";
import { stepsOf } from "@/lib/tour";
import { type Address, go } from "@/lib/address";
import { refsOf, sentence, why } from "@/lib/explain";
import { type Box, type Detail, draw, HEAD, type Line, lineOf, ROW } from "@/lib/layout";
import type { Schema, Table } from "@/lib/schema";

/* The colours are in the drawing itself, so that a saved picture looks the same. */
const PALETTE = {
  dark: { page: "#09090b", card: "#121215", border: "#34343a", text: "#fafafa", soft: "#a1a1aa", line: "#5d5d66", on: "#34d399", key: "#fbbf24", area: "#0f0f12", head: "#1c1c21" },
  light: { page: "#ffffff", card: "#ffffff", border: "#d4d4d8", text: "#18181b", soft: "#71717a", line: "#a1a1aa", on: "#047857", key: "#a16207", area: "#fafafa", head: "#f4f4f5" },
};
type Colors = typeof PALETTE.dark;
const SANS = "'Geist Variable', ui-sans-serif, system-ui, sans-serif";
const MONO = "'Geist Mono Variable', ui-monospace, monospace";
const cut = (s: string, most: number) => (s.length > most ? `${s.slice(0, Math.max(most - 1, 1))}…` : s);

function Card({ b, t, schema, c, state }: { b: Box; t: Table; schema: Schema; c: Colors; state: "on" | "near" | "far" | "" }) {
  const color = colorOf(schema, t) ?? c.soft;
  const keys = new Set(schema.refs.filter((r) => r.from.table === t.id).flatMap((r) => r.from.columns));
  return (
    <g opacity={state === "far" ? 0.25 : 1}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill={c.card} stroke={state === "on" ? c.on : c.border} strokeWidth={state === "on" ? 2 : 1} />
      <path d={`M${b.x + 0.5} ${b.y + 8}a7.500 7.500 0 0 1 7.500-7.500h${b.w - 16}a7.500 7.500 0 0 1 7.500 7.500${b.rows.length || b.more ? `V${b.y + HEAD}H${b.x + 0.5}Z` : `V${b.y + b.h - 8}a7.500 7.500 0 0 1-7.500 7.500H${b.x + 8}a7.500 7.500 0 0 1-7.500-7.500Z`}`} fill={c.head} />
      <rect x={b.x + 12} y={b.y + HEAD / 2 - 5} width={10} height={10} rx={3} fill={color} />
      <text x={b.x + 30} y={b.y + HEAD / 2 + 4.5} fontFamily={SANS} fontSize={14} fontWeight={650} fill={c.text}>{cut(t.name, Math.floor((b.w - 40) / 8.2))}</text>
      {b.rows.map((name, i) => {
        const col = t.columns.find((x) => x.name === name)!;
        const y = b.y + HEAD + 4 + i * ROW + ROW / 2 + 4;
        const most = Math.floor((b.w - 40) / 6.9);
        return (
          <g key={name}>
            <text x={b.x + 12} y={y} fontFamily={SANS} fontSize={12.5} fontWeight={col.pk ? 650 : 400} fill={col.pk ? c.key : keys.has(name) ? c.on : c.text}>{cut(name, most)}</text>
            {name.length < most - 4 && <text x={b.x + b.w - 12} y={y} textAnchor="end" fontFamily={MONO} fontSize={11} fill={c.soft}>{cut(col.type, most - name.length - 2)}</text>}
          </g>
        );
      })}
      {b.more > 0 && <text x={b.x + 12} y={b.y + HEAD + 4 + b.rows.length * ROW + ROW / 2 + 4} fontFamily={SANS} fontSize={12} fill={c.soft}>{b.more} more</text>}
    </g>
  );
}
/** The signs at the ends of a line: a fork for many, a bar for one, a ring where there may be none. */
function End({ at, many, optional, color, page }: { at: Line["from"]; many: boolean; optional: boolean; color: string; page: string }) {
  const { x, y, side: s } = at;
  return <g stroke={color} strokeWidth={1.5} fill="none">{many ? <path d={`M${x} ${y - 6}L${x + s * 10} ${y}L${x} ${y + 6}`} /> : <path d={`M${x + s * 7} ${y - 5}V${y + 5}`} />}{optional && <circle cx={x + s * 14} cy={y} r={3.5} fill={page} />}</g>;
}

const howMany = (many: boolean, optional: boolean) => (many ? "many" : optional ? "0 or 1" : "1");
/** The same as the signs, for people who don't know them. */
function Count({ at, text, color, page }: { at: Line["from"]; text: string; color: string; page: string }) {
  return <text x={at.x + at.side * 20} y={at.y - 5} textAnchor={at.side > 0 ? "start" : "end"} fontFamily={SANS} fontSize={11} fontWeight={600} fill={color} stroke={page} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke" className="pointer-events-none">{text}</text>;
}

function Picture({ schema, boxes, areas = [], c, focus, onPick, onDown }: { schema: Schema; boxes: Box[]; areas?: { name: string; x: number; y: number; w: number; h: number }[]; c: Colors; focus?: string; onPick?: (id: string) => void; onDown?: (e: PointerEvent, id: string) => void }) {
  const by = useMemo(() => new Map(boxes.map((b) => [b.id, b])), [boxes]);
  const near = useMemo(() => new Set(schema.refs.filter((r) => r.from.table === focus || r.to.table === focus).flatMap((r) => [r.from.table, r.to.table])), [schema, focus]);
  const lines = schema.refs.flatMap((r) => {
    const l = lineOf(r, by);
    // A column that may be empty can point to nothing.
    const none = r.to.optional || (!r.to.many && schema.tables.some((t) => t.id === r.from.table && t.columns.some((x) => r.from.columns.includes(x.name) && !x.notNull && !x.pk)));
    return l ? [{ r, l, none }] : [];
  }).sort((a, b) => Number(isOn(a.r)) - Number(isOn(b.r)));
  // In a large drawing, what connects two areas would cover what is in them. It is there when a table is chosen.
  const group = new Map(schema.tables.map((t) => [t.id, t.group]));
  const apart = (r: Schema["refs"][number]) => areas.length > 0 && group.get(r.from.table) !== group.get(r.to.table);
  function isOn(r: Schema["refs"][number]) { return !!focus && (r.from.table === focus || r.to.table === focus); }
  const shown = (r: Schema["refs"][number], on: boolean) => (focus ? (on ? 1 : 0.12) : apart(r) ? 0.18 : 1);
  // Lines that meet at a column share one text: what is true for all of them. Those of the chosen table come last, and win.
  const counts = new Map<string, { at: Line["from"]; text: string; color: string; opacity: number; on: boolean }>();
  for (const { r, l, none } of lines) for (const [at, text] of [[l.from, howMany(r.from.many, false)], [l.to, howMany(r.to.many, none)]] as const) {
    const [key, on] = [`${at.x} ${at.y} ${at.side}`, isOn(r)];
    const old = counts.get(key);
    const same = old && old.on === on;
    counts.set(key, { at, on, color: on ? c.on : c.soft, text: same && old.text.length > text.length ? old.text : text, opacity: Math.max(shown(r, on), same ? old.opacity : 0) });
  }
  return (
    <>
      {areas.map((a) => <g key={a.name}><rect x={a.x} y={a.y} width={a.w} height={a.h} rx={16} fill={c.area} stroke={c.border} strokeOpacity={0.7} /><text x={a.x + 28} y={a.y + 36} fontFamily={SANS} fontSize={17} fontWeight={650} fill={c.soft}>{a.name}</text></g>)}
      {lines.map(({ r, l, none }) => {
        const on = isOn(r);
        const color = on ? c.on : (r.color ?? c.line);
        return (
          <g key={r.id} opacity={shown(r, on)}>
            <title>{`${r.from.many ? (r.to.many ? "Many to many" : "One to many") : r.to.many ? "Many to one" : "One to one"}: ${sentence(schema, r, "in")}`}</title>
            <path d={l.path} fill="none" stroke="transparent" strokeWidth={14} />
            <path d={l.path} fill="none" stroke={color} strokeWidth={on ? 2 : 1.25} />
            <End at={l.from} many={r.from.many} optional={r.from.optional} color={color} page={c.page} />
            <End at={l.to} many={r.to.many} optional={none} color={color} page={c.page} />
          </g>
        );
      })}
      {[...counts.values()].map((n) => <g key={`${n.at.x} ${n.at.y} ${n.at.side}`} opacity={n.opacity} aria-hidden><Count {...n} page={c.page} /></g>)}
      {boxes.map((b) => {
        const t = schema.tables.find((x) => x.id === b.id)!;
        const state = !focus ? "" : b.id === focus ? "on" : near.has(b.id) ? "near" : "far";
        return <g key={b.id} {...(onPick && { role: "button", tabIndex: 0, "aria-label": `${t.id}${t.note ? `. ${why(t)}` : ""}`, "aria-pressed": b.id === focus, "data-table": t.id, onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(b.id); } }, onPointerDown: (e) => onDown?.(e, b.id), className: "cursor-pointer outline-none [&:focus-visible>g>rect:first-child]:stroke-ring [&:focus-visible>g>rect:first-child]:stroke-3" })}><Card b={b} t={t} schema={schema} c={c} state={state} /></g>;
      })}
    </>
  );
}

/** One table with those it is connected to. */
export function Mini({ schema, table, address }: { schema: Schema; table: Table; address: Address }) {
  const c = PALETTE[useDark() ? "dark" : "light"];
  const { out, in: into } = refsOf(schema, table.id);
  // More than a few are easier to read in the list below.
  const ids = new Set([table.id, ...[...out.map((r) => r.to.table), ...into.map((r) => r.from.table)].slice(0, 12)]);
  const part = { ...schema, tables: schema.tables.filter((t) => ids.has(t.id)), refs: schema.refs.filter((r) => (r.from.table === table.id || r.to.table === table.id) && ids.has(r.from.table) && ids.has(r.to.table)) };
  const d = draw(part, ids.size > 7 ? "names" : "keys", () => "");
  return (
    <div className="overflow-x-auto rounded-xl border bg-background">
      <svg viewBox={`-30 -20 ${d.w + 60} ${d.h + 40}`} width={d.w + 60} height={d.h + 40} className="mx-auto block max-w-full max-lg:max-w-none" role="group" aria-label={`${table.id} and the tables it is connected to`}>
        <Picture schema={part} boxes={d.boxes} c={c} onPick={(id) => go({ ...address, table: id })} onDown={(_, id) => go({ ...address, table: id })} />
      </svg>
    </div>
  );
}

/** All tables in a page of another website, which moves with its own wheel. */
export function Still({ schema }: { schema: Schema }) {
  const c = PALETTE[useDark() ? "dark" : "light"];
  const [focus, setFocus] = useState<string>();
  const by = bestBy(schema);
  const plan = useMemo(() => draw(schema, schema.tables.length > 20 ? "names" : schema.tables.length > 8 ? "keys" : "all", (t) => partOf(t, by)), [schema, by]);
  const pick = (id: string) => setFocus(focus === id ? undefined : id);
  const t = schema.tables.find((x) => x.id === focus);
  return (
    <div>
      <svg viewBox={`-24 -24 ${plan.w + 48} ${plan.h + 48}`} className="mx-auto block w-full" style={{ maxWidth: plan.w + 48 }} role="group" aria-label="Diagram of all tables"><Picture schema={schema} boxes={plan.boxes} areas={plan.areas} c={c} focus={focus} onPick={pick} onDown={(_, id) => pick(id)} /></svg>
      <p className="min-h-16 border-t px-4 py-3 text-sm" aria-live="polite">{t ? <><span className="font-semibold">{t.id}</span> <span className="text-muted-foreground">{t.note ? why(t) : "Nobody has written down yet why it is there."}</span></> : <span className="text-muted-foreground">Choose a table to see why it is there.</span>}</p>
    </div>
  );
}

type Moved = Record<string, [number, number]>;
const readMoved = (key: string): Moved => { try { return JSON.parse(localStorage.getItem(key) ?? "{}") as Moved; } catch { return {}; } };

export function Diagram({ schema, address, name, place }: { schema: Schema; address: Address; name: string; place: string }) {
  const c = PALETTE[useDark() ? "dark" : "light"];
  const [detail, setDetail] = useState<Detail>(schema.tables.length > 60 ? "names" : schema.tables.length > 20 ? "keys" : "all");
  const key = `md2db:moved:${place}:${detail}`;
  const [moved, setMoved] = useState<Moved>(() => readMoved(key));
  useEffect(() => setMoved(readMoved(key)), [key]);
  const by = bestBy(schema);
  const plan = useMemo(() => draw(schema, detail, (t) => partOf(t, by)), [schema, detail, by]);
  const boxes = useMemo(() => plan.boxes.map((b) => (moved[b.id] ? { ...b, x: b.x + moved[b.id][0], y: b.y + moved[b.id][1] } : b)), [plan, moved]);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const frame = useRef<HTMLDivElement>(null);
  const focus = schema.tables.find((t) => t.id === address.table);

  const steps = useMemo(() => stepsOf(schema, name), [schema, name]);
  /** The view moves by itself, and is seen moving. */
  const [glides, setGlides] = useState(false);
  useEffect(() => { if (!glides) return; const t = setTimeout(() => setGlides(false), 900); return () => clearTimeout(t); }, [glides, view]);

  const fit = useCallback((to?: { x: number; y: number; w: number; h: number }, tour = false) => {
    const el = frame.current;
    if (!el) return;
    if (tour) {
      // Its card is below, and the buttons are above.
      const [w, h] = [el.clientWidth - 48, Math.max(el.clientHeight - 270, 120)];
      const a = to ?? { x: 0, y: 0, w: plan.w, h: plan.h };
      const k = Math.max(Math.min(w / a.w, h / a.h, 1.1), 0.06);
      return setView({ k, x: el.clientWidth / 2 - (a.x + a.w / 2) * k, y: 60 + h / 2 - (a.y + a.h / 2) * k });
    }
    // The card of the chosen table needs its place.
    const side = address.table !== undefined && el.clientWidth > 900 ? 340 : 0;
    const a = to ?? { x: 0, y: 0, w: plan.w, h: plan.h };
    const k = Math.min((el.clientWidth - side - 64) / a.w, (el.clientHeight - 96) / a.h, to ? 1 : 1.1);
    const zoom = Math.max(k, 0.06);
    setView({ k: zoom, x: (el.clientWidth - side) / 2 - (a.x + a.w / 2) * zoom, y: (el.clientHeight - 24) / 2 - (a.y + a.h / 2) * zoom });
  }, [plan]);
  useLayoutEffect(() => {
    // On a phone, a whole database is too small to read. The chosen table is what matters there.
    if (address.tour) return;
    const b = frame.current!.clientWidth < 700 && boxes.find((x) => x.id === address.table);
    if (b) setView({ k: 0.7, x: frame.current!.clientWidth / 2 - (b.x + b.w / 2) * 0.7, y: 64 - b.y * 0.7 });
    else fit();
    // Only for a new drawing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fit]);
  const zoom = useCallback((by: number, x?: number, y?: number) => setView((v) => {
    const el = frame.current!;
    const [cx, cy] = [x ?? el.clientWidth / 2, y ?? el.clientHeight / 2];
    const k = Math.min(Math.max(v.k * by, 0.06), 3);
    return { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k };
  }), []);
  // On a tour, each table is shown with those around it, as long as it can still be read.
  useLayoutEffect(() => {
    if (!address.tour) return;
    const el = frame.current!;
    const b = boxes.find((x) => x.id === address.table);
    const some = b ? boxes.filter((x) => x === b || schema.refs.some((r) => (r.from.table === b.id && r.to.table === x.id) || (r.to.table === b.id && r.from.table === x.id))) : [];
    const [x, y] = [Math.min(...some.map((s) => s.x)), Math.min(...some.map((s) => s.y))];
    const [w, h] = [Math.max(...some.map((s) => s.x + s.w)) - x, Math.max(...some.map((s) => s.y + s.h)) - y];
    setGlides(true);
    fit(b && (Math.min(el.clientWidth / w, (el.clientHeight - 270) / h) > 0.55 ? { x, y, w, h } : b), true);
    // Not when a table or the view is moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address.tour, address.table, fit]);
  // What is chosen in the list comes into view.
  const last = useRef(focus?.id);
  useEffect(() => {
    if (!focus || address.tour || last.current === focus.id) return void (last.current = focus?.id);
    last.current = focus.id;
    const near = new Set([focus.id, ...schema.refs.filter((r) => r.from.table === focus.id || r.to.table === focus.id).flatMap((r) => [r.from.table, r.to.table])]);
    const some = boxes.filter((b) => near.has(b.id));
    const el = frame.current!;
    const b = boxes.find((x) => x.id === focus.id)!;
    const seen = b.x * view.k + view.x > 0 && (b.x + b.w) * view.k + view.x < el.clientWidth - (el.clientWidth > 900 ? 340 : 0) && b.y * view.k + view.y > 0 && (b.y + b.h) * view.k + view.y < el.clientHeight;
    if (seen && view.k > 0.35) return;
    const [x, y] = [Math.min(...some.map((s) => s.x)), Math.min(...some.map((s) => s.y))];
    const [w, h] = [Math.max(...some.map((s) => s.x + s.w)) - x, Math.max(...some.map((s) => s.y + s.h)) - y];
    fit(Math.min(el.clientWidth / w, el.clientHeight / h) > 0.4 ? { x, y, w, h } : b);
    // Only when another one is chosen, not when the view is moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.id]);

  // React listens to the wheel passively, where the page could not be kept from moving.
  useEffect(() => {
    const el = frame.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      setGlides(false);
      const at = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * 0.01), e.clientX - at.left, e.clientY - at.top);
      else setView((v) => ({ ...v, x: v.x - (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX), y: v.y - (e.shiftKey && !e.deltaX ? 0 : e.deltaY) }));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ id?: string; x: number; y: number; far: boolean }>(undefined);
  const pick = (id?: string) => {
    if (!address.tour) return go({ ...address, table: id === address.table ? undefined : id }, true);
    // A tour only stops at tables that it has something to say about.
    if (id && steps.some((s) => s.table === id)) go({ ...address, table: id }, true);
  };
  const down = (e: PointerEvent, id?: string) => {
    if (e.button) return;
    e.stopPropagation();
    setGlides(false);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    frame.current!.setPointerCapture(e.pointerId);
    drag.current = fingers.current.size > 1 ? undefined : { id, x: e.clientX, y: e.clientY, far: false };
  };
  const move = (e: PointerEvent) => {
    const old = fingers.current.get(e.pointerId);
    if (!old) return;
    const now = { x: e.clientX, y: e.clientY };
    if (fingers.current.size === 2) {
      const other = [...fingers.current].find(([id]) => id !== e.pointerId)![1];
      const at = frame.current!.getBoundingClientRect();
      zoom(Math.hypot(now.x - other.x, now.y - other.y) / (Math.hypot(old.x - other.x, old.y - other.y) || 1), (now.x + other.x) / 2 - at.left, (now.y + other.y) / 2 - at.top);
    }
    fingers.current.set(e.pointerId, now);
    const d = drag.current;
    if (!d) return;
    if (!d.far && Math.hypot(now.x - d.x, now.y - d.y) < 5) return void fingers.current.set(e.pointerId, old);
    d.far = true;
    const [dx, dy] = [now.x - old.x, now.y - old.y];
    if (d.id) { const id = d.id; setMoved((m) => ({ ...m, [id]: [(m[id]?.[0] ?? 0) + dx / view.k, (m[id]?.[1] ?? 0) + dy / view.k] })); }
    else setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const up = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId);
    const d = drag.current;
    drag.current = undefined;
    if (!d) return;
    if (d.far) { if (d.id) try { localStorage.setItem(key, JSON.stringify(moved)); } catch { /* It stays until the page is closed. */ } }
    else if (e.type === "pointerup") { if (d.id) pick(d.id); else if (focus && !address.tour) pick(undefined); }
  };

  const svg = useRef<SVGGElement>(null);
  const save = async (as: "svg" | "png") => {
    const [x, y] = [Math.min(0, ...boxes.map((b) => b.x)) - 32, Math.min(0, ...boxes.map((b) => b.y)) - 32];
    const [w, h] = [Math.max(plan.w, ...boxes.map((b) => b.x + b.w)) - x + 32, Math.max(plan.h, ...boxes.map((b) => b.y + b.h)) - y + 32];
    const text = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.page}"/>${svg.current!.innerHTML}</svg>`;
    let blob = new Blob([text], { type: "image/svg+xml" });
    if (as === "png") {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
      await img.decode();
      const k = Math.min(2, 12_000 / Math.max(w, h));
      const canvas = Object.assign(document.createElement("canvas"), { width: w * k, height: h * k });
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("Too large"))), "image/png"));
    }
    download(blob, `${name}.${as}`);
  };

  return (
    <div className="relative min-h-0 flex-1 shrink! overflow-hidden">
      <div ref={frame} onPointerDown={(e) => down(e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="size-full touch-none cursor-grab select-none active:cursor-grabbing">
        <svg className="block size-full" role="group" aria-label="Diagram of all tables"><g ref={svg} className={glides ? "transition-transform duration-700 ease-out motion-reduce:transition-none" : ""} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}><Picture schema={schema} boxes={boxes} areas={Object.keys(moved).length ? [] : plan.areas} c={c} focus={focus?.id} onPick={pick} onDown={down} /></g></svg>
      </div>
      <div className="absolute top-3 left-3 flex rounded-lg border bg-background p-0.5" role="group" aria-label="How much is shown">
        {([["names", "Names"], ["keys", "Keys"], ["all", "All columns"]] as const).map(([d, l]) => <Button key={d} size="sm" variant="ghost" aria-pressed={detail === d} className={detail === d ? "bg-muted" : "text-muted-foreground"} onClick={() => setDetail(d)}>{l}</Button>)}
      </div>
      {!address.tour && !focus && steps.length > 2 && <Button size="sm" variant="outline" className="absolute top-3 right-3 bg-background" onClick={() => go({ ...address, tour: true })}><Play /> Take a tour</Button>}
      <div className={`absolute bottom-3 left-3 flex items-center rounded-lg border bg-background p-0.5 ${address.tour ? "max-2xl:hidden" : ""}`}>
        <Button size="icon-sm" variant="ghost" aria-label="Smaller" onClick={() => zoom(0.8)}><Minus /></Button>
        <span className="w-11 text-center text-xs tabular-nums">{Math.round(view.k * 100)}%</span>
        <Button size="icon-sm" variant="ghost" aria-label="Larger" onClick={() => zoom(1.25)}><Plus /></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Show everything" title="Show everything" onClick={() => fit()}><Maximize /></Button>
        {Object.keys(moved).length > 0 && <Button size="icon-sm" variant="ghost" aria-label="Put the tables back" title="Put the tables back" onClick={() => { setMoved({}); try { localStorage.removeItem(key); } catch { /* Nothing was kept. */ } }}><RotateCcw /></Button>}
        <Menu label="Save the picture" button={<Button size="icon-sm" variant="ghost" aria-label="Save the picture" title="Save the picture"><Download /></Button>} items={[["PNG picture", () => void save("png")], ["SVG picture", () => void save("svg")]]} />
      </div>
      {address.tour && <Tour steps={steps} address={address} />}
      {focus && !address.tour && <aside aria-label={focus.id} className="absolute inset-x-3 bottom-14 max-h-[45%] overflow-y-auto rounded-xl border bg-background p-4 shadow-lg sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-auto sm:max-h-[calc(100%-1.5rem)] sm:w-80">
        <div className="flex items-start justify-between gap-2"><h2 className="font-semibold [overflow-wrap:anywhere]">{focus.id}</h2><Button size="icon-xs" variant="ghost" aria-label="Close" onClick={() => pick(undefined)}><X /></Button></div>
        <p className={`mt-1 text-sm ${focus.note ? "" : "text-muted-foreground"}`}>{(focus.note && focus.note.length < 260 ? focus.note : why(focus)) || "Nobody has written down yet why it is there."}</p>
        <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{[...refsOf(schema, focus.id).out.map((r) => [r, "out"] as const), ...refsOf(schema, focus.id).in.map((r) => [r, "in"] as const)].slice(0, 8).map(([r, d]) => <li key={r.id + d}>{sentence(schema, r, d)}</li>)}</ul>
        <Button asChild size="sm" variant="outline" className="mt-4"><To to={{ ...address, view: "wiki" }}>Open the table</To></Button>
      </aside>}
    </div>
  );
}

export function download(what: Blob | string, name: string) {
  if (program()) return void new Response(what).arrayBuffer().then((b) => tell({ type: "save", name, data: new Uint8Array(b) }));
  const url = URL.createObjectURL(typeof what === "string" ? new Blob([what], { type: "text/plain" }) : what);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
export function Menu({ button, items, label }: { button: ReactNode; label: string; items: [string, () => void][] }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{button}</DropdownMenu.Trigger>
      <DropdownMenu.Portal><DropdownMenu.Content align="end" sideOffset={6} aria-label={label} className="z-50 min-w-48 rounded-xl border bg-popover p-1 text-sm shadow-lg">{items.map(([l, act]) => <DropdownMenu.Item key={l} onSelect={act} className="cursor-default rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-muted">{l}</DropdownMenu.Item>)}</DropdownMenu.Content></DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
