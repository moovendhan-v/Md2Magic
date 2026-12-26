import { ArrowRight, Check, Copy, Database, Globe, HardDrive, ListOrdered, type LucideIcon, RotateCcw, Server, Trash2, Users, Zap } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PRODUCTS, type ProductId } from "@/lib/products";

interface Kind { id: string; name: string; icon: LucideIcon; /** What md2arch calls the icon. */ named: string }
const KINDS: Kind[] = [
  { id: "user", name: "User", icon: Users, named: "users" },
  { id: "web", name: "Website", icon: Globe, named: "web" },
  { id: "api", name: "API", icon: Server, named: "server" },
  { id: "db", name: "Database", icon: Database, named: "database" },
  { id: "queue", name: "Queue", icon: ListOrdered, named: "queue" },
  { id: "job", name: "Function", icon: Zap, named: "function" },
  { id: "files", name: "Files", icon: HardDrive, named: "storage" },
];
const kindOf = (id: string) => KINDS.find((k) => k.id === id)!;

/** Positions are parts of the drawing, from 0 to 1, so that it can have any size. */
interface Item { id: string; kind: string; name: string; x: number; y: number }
interface Drawing { items: Item[]; arrows: [from: string, to: string][] }
const START: Drawing = {
  items: [{ id: "user", kind: "user", name: "User", x: 0.13, y: 0.5 }, { id: "api", kind: "api", name: "API", x: 0.45, y: 0.5 }, { id: "db", kind: "db", name: "Database", x: 0.8, y: 0.26 }],
  arrows: [["user", "api"], ["api", "db"]],
};
const MOST = 9;
/** Half of a box, as a part of the drawing. */
const BOX = { x: 0.1, y: 0.115 };
const within = (v: number, half: number) => Math.min(1 - half - 0.01, Math.max(half + 0.01, v));
const place = (x: number, y: number) => ({ x: within(x, BOX.x), y: within(y, BOX.y) });

const quoted = (name: string) => name.replace(/["\n|[\]]/g, "").trim() || "Part";
const diagramOf = ({ items, arrows }: Drawing) => ["direction right", ...items.map((i) => `${i.id} "${quoted(i.name)}" [icon: ${kindOf(i.kind).named}]`), "", ...arrows.map(([a, b], n) => `${n + 1}. ${a} -> ${b}`)].join("\n");
const fileOf = (d: Drawing) => `---\napp: md2docs\n---\n# My system\n\n## How it works\n\n\`\`\`md2arch\n${diagramOf(d)}\n\`\`\`\n\n## The parts\n\n${d.items.map((i) => `- ${quoted(i.name)}`).join("\n")}\n`;

/** An arrow from the edge of one box to the edge of the other. */
function line(a: Item, b: Item) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const cut = Math.min(BOX.x / Math.max(1e-6, Math.abs(dx)), BOX.y / Math.max(1e-6, Math.abs(dy)));
  if (cut >= 0.5) return null;
  const gap = cut + 0.008 / Math.hypot(dx, dy);
  return { x1: a.x + dx * cut, y1: a.y + dy * cut, x2: b.x - dx * gap, y2: b.y - dy * gap };
}

/** Icons to drag into a drawing, which is a diagram, a slide and a document at once. */
export function Board() {
  const [drawing, setDrawing] = useState(START);
  const [look, setLook] = useState<ProductId>("arch");
  const [chosen, setChosen] = useState<string>();
  /** An icon on its way from the list, where the pointer is in the window. */
  const [held, setHeld] = useState<{ kind: string; x: number; y: number }>();
  /** An arrow that is being pulled out of a box. */
  const [pull, setPull] = useState<{ from: string; x: number; y: number; to?: string }>();
  const [copied, setCopied] = useState(false);
  const [said, setSaid] = useState("");
  const area = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const { items, arrows } = drawing;
  const pick = items.find((i) => i.id === chosen);
  const full = items.length >= MOST;

  const inArea = (e: { clientX: number; clientY: number }) => {
    const r = area.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const at = (p: { x: number; y: number }, but?: string) => items.findLast((i) => i.id !== but && Math.abs(i.x - p.x) < BOX.x && Math.abs(i.y - p.y) < BOX.y);

  function add(kind: string, to?: { x: number; y: number }) {
    if (full) return setSaid("The drawing is full. Take something away first.");
    let n = 1;
    while (items.some((i) => i.id === (n > 1 ? `${kind}${n}` : kind))) n++;
    const id = n > 1 ? `${kind}${n}` : kind;
    // Without a place, it goes where there is most room.
    const spots = [0.13, 0.32, 0.5, 0.68, 0.87].flatMap((x) => [0.2, 0.5, 0.8].map((y) => ({ x, y })));
    const room = (s: { x: number; y: number }) => Math.min(...items.map((i) => Math.hypot(i.x - s.x, (i.y - s.y) * 0.6)), 1);
    const spot = place(...(Object.values(to ?? spots.sort((a, b) => room(b) - room(a))[0]) as [number, number]));
    // It is connected to what is nearest on its left.
    const near = items.filter((i) => i.x < spot.x - BOX.x).sort((a, b) => Math.hypot(a.x - spot.x, a.y - spot.y) - Math.hypot(b.x - spot.x, b.y - spot.y))[0];
    const name = `${kindOf(kind).name}${n > 1 ? ` ${n}` : ""}`;
    setDrawing({ items: [...items, { id, kind, name, ...spot }], arrows: near ? [...arrows, [near.id, id]] : arrows });
    setChosen(id);
    setSaid(`${name} added${near ? `, connected to ${near.name}` : ""}`);
  }
  const change = (id: string, patch: Partial<Item>) => setDrawing((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  function remove(id: string) {
    setDrawing({ items: items.filter((i) => i.id !== id), arrows: arrows.filter((a) => !a.includes(id)) });
    setChosen(undefined);
    setSaid(`${items.find((i) => i.id === id)?.name} removed`);
  }
  function connect(from: string, to: string) {
    const has = arrows.some(([a, b]) => a === from && b === to);
    // The same arrow again takes it away.
    setDrawing({ items, arrows: has ? arrows.filter(([a, b]) => a !== from || b !== to) : [...arrows, [from, to]] });
  }

  const fromList = (kind: string) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button || full) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent) => {
      if (!start.current || (!held && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < 6)) return;
      setHeld({ kind, x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e: PointerEvent) => {
      const p = inArea(e);
      if (held && p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1) add(kind, p);
      setHeld(undefined);
      // What was dragged is not clicked as well.
      if (held) setTimeout(() => (start.current = null));
      else start.current = null;
    },
    onPointerCancel: () => {
      setHeld(undefined);
      start.current = null;
    },
    onClick: () => !start.current && add(kind),
  });
  const keys = (e: KeyboardEvent, i: Item) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [0, 0];
    if (e.key === "Delete" || e.key === "Backspace") remove(i.id);
    else if (dx || dy) change(i.id, place(i.x + dx * 0.03, i.y + dy * 0.05));
    else return;
    e.preventDefault();
  };

  const file = fileOf(drawing);
  const open = () => {
    try {
      sessionStorage.setItem("md2magic:draft", file);
      location.href = "/view?draft";
    } catch {
      location.href = "/view";
    }
  };
  const copy = async () => {
    setCopied(await navigator.clipboard.writeText(file).then(() => true, () => false));
    setTimeout(() => setCopied(false), 2000);
  };

  const pulled = pull && items.find((i) => i.id === pull.from);
  const app = PRODUCTS.find((p) => p.id === look)!;
  const dark = look === "slides";
  return (
    <div className={`overflow-hidden rounded-2xl p-4 transition-colors duration-500 sm:p-7 ${app.field}`}>
      <div className="flex items-center justify-between gap-2">
        <div role="group" aria-label="Show it as" className="flex rounded-xl bg-black/20 p-1">
          {([["arch", "Diagram"], ["slides", "Slide"], ["docs", "Document"]] as const).map(([id, name]) => {
            const Icon = PRODUCTS.find((p) => p.id === id)!.icon;
            return <button key={id} type="button" aria-pressed={look === id} onClick={() => setLook(id)} className={`flex h-10 items-center gap-2 rounded-lg px-3 font-medium outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-white sm:px-4 ${look === id ? "bg-white text-zinc-950" : "hover:bg-black/15"}`}><Icon className="size-4 max-sm:hidden" aria-hidden /> {name}</button>;
          })}
        </div>
        <button type="button" onClick={() => { setDrawing(START); setChosen(undefined); setSaid("Back to the start"); }} className="flex h-10 items-center gap-2 rounded-lg px-3 font-medium outline-none hover:bg-black/15 focus-visible:ring-3 focus-visible:ring-current"><RotateCcw className="size-4" aria-hidden /><span className="max-sm:sr-only">Start over</span></button>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[auto_minmax(0,1fr)]">
        <ul aria-label="Icons to drag into the drawing" className="grid grid-cols-7 gap-1.5 lg:grid-cols-1">
          {KINDS.map((k) => (
            <li key={k.id}>
              <button type="button" {...fromList(k.id)} aria-label={`Add ${k.name}`} className="flex w-full cursor-grab touch-none flex-col items-center gap-1 rounded-xl bg-white px-1 py-2.5 text-xs font-medium text-zinc-950 outline-none transition-transform select-none hover:scale-105 focus-visible:ring-3 focus-visible:ring-current active:cursor-grabbing motion-reduce:transition-none lg:w-34 lg:flex-row lg:gap-2.5 lg:px-3 lg:text-sm"><k.icon className="size-5 shrink-0 text-arch-field" aria-hidden /><span className="max-w-full truncate max-sm:sr-only">{k.name}</span></button>
            </li>
          ))}
        </ul>

        <div className={`flex min-h-[21rem] flex-col rounded-xl transition-colors duration-500 sm:min-h-[34rem] ${dark ? "bg-zinc-950 p-3 text-white sm:p-9" : look === "docs" ? "mx-auto w-full max-w-3xl bg-white p-3 text-zinc-900 sm:px-14 sm:py-10" : "bg-white p-1 text-zinc-900"}`}>
          {look !== "arch" && <p key={look} className={`animate-in font-display font-bold fade-in-0 slide-in-from-bottom-2 duration-500 motion-reduce:animate-none ${dark ? "text-2xl sm:text-4xl" : "border-b-3 border-docs-field pb-2 text-xl sm:text-3xl"}`}>My system</p>}
          <div
            ref={area}
            role="group"
            aria-label="The drawing"
            onPointerDown={(e) => e.target === e.currentTarget && setChosen(undefined)}
            className={`relative w-full rounded-lg transition-shadow ${look === "arch" ? "flex-1" : "my-auto aspect-[16/9]"} ${held ? "ring-3 ring-arch-field ring-inset" : ""} ${dark ? "" : "bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px]"}`}
          >
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden className={`pointer-events-none absolute inset-0 size-full overflow-visible ${dark ? "stroke-blue-400" : "stroke-arch-field"}`} fill="none">
              {arrows.map(([a, b]) => {
                const l = line(items.find((i) => i.id === a)!, items.find((i) => i.id === b)!);
                return l && <line key={`${a} ${b}`} {...l} strokeWidth={2.5} vectorEffect="non-scaling-stroke" className="flow" />;
              })}
              {pulled && pull && <line x1={pulled.x + BOX.x} y1={pulled.y} x2={pull.x} y2={pull.y} strokeWidth={2.5} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />}
            </svg>
            {arrows.map(([a, b]) => {
              const l = line(items.find((i) => i.id === a)!, items.find((i) => i.id === b)!);
              return l && <Head key={`${a} ${b}`} {...l} area={area} className={dark ? "bg-blue-400" : "bg-arch-field"} />;
            })}
            {items.map((i) => {
              const { icon: Icon } = kindOf(i.kind);
              const on = chosen === i.id;
              return (
                <div key={i.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${i.x * 100}%`, top: `${i.y * 100}%`, width: `${BOX.x * 200}%`, height: `${BOX.y * 200}%`, zIndex: on ? 2 : 1 }}>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${i.name}. Arrow keys move it, Delete removes it.`}
                    onKeyDown={(e) => keys(e, i)}
                    onFocus={() => setChosen(i.id)}
                    onPointerDown={(e) => {
                      if (e.button) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      const p = inArea(e);
                      grab.current = { dx: i.x - p.x, dy: i.y - p.y };
                      setChosen(i.id);
                    }}
                    onPointerMove={(e) => {
                      if (!grab.current) return;
                      const p = inArea(e);
                      change(i.id, place(p.x + grab.current.dx, p.y + grab.current.dy));
                    }}
                    onPointerUp={() => (grab.current = null)}
                    onPointerCancel={() => (grab.current = null)}
                    className={`flex size-full animate-in cursor-grab touch-none flex-col items-center justify-center gap-0.5 rounded-lg border-2 outline-none select-none zoom-in-50 duration-300 active:cursor-grabbing motion-reduce:animate-none sm:gap-1.5 sm:rounded-xl ${dark ? "bg-zinc-800" : "bg-white shadow-sm"} ${on || pull?.to === i.id ? (dark ? "border-blue-400" : "border-arch-field") : dark ? "border-zinc-700" : "border-zinc-300"}`}
                  >
                    <Icon className={`size-4 sm:size-6 ${dark ? "text-blue-400" : "text-arch-field"}`} aria-hidden />
                    <span className="max-w-full truncate px-0.5 text-[10px] font-medium sm:text-sm">{i.name}</span>
                  </button>
                  {on && (
                    <span
                      aria-hidden
                      title="Pull an arrow to another box"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setPull({ from: i.id, ...inArea(e) });
                      }}
                      onPointerMove={(e) => {
                        if (pull) setPull({ from: i.id, ...inArea(e), to: at(inArea(e), i.id)?.id });
                      }}
                      onPointerUp={() => {
                        if (pull?.to) connect(i.id, pull.to);
                        setPull(undefined);
                      }}
                      onPointerCancel={() => setPull(undefined)}
                      className="absolute top-1/2 -right-4 grid size-8 -translate-y-1/2 cursor-crosshair touch-none place-items-center"
                    ><span className={`size-4 rounded-full border-2 border-white ${dark ? "bg-blue-500" : "bg-arch-field"}`} /></span>
                  )}
                </div>
              );
            })}
            {!items.length && <p className="pointer-events-none absolute inset-0 grid place-items-center opacity-60">Drag an icon in here</p>}
          </div>
          {look === "docs" && <p key={items.map((i) => i.name).join()} className="mt-3 text-sm leading-relaxed text-zinc-700 sm:text-base">{items.length ? `It has ${items.length} ${items.length === 1 ? "part" : "parts"}: ${items.map((i) => i.name).join(", ")}.` : "It has no parts yet."}</p>}
        </div>
      </div>

      <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-3">
        {pick ? (
          <div className="flex items-center gap-2">
            <input aria-label="Name of this part" value={pick.name} maxLength={24} onChange={(e) => change(pick.id, { name: e.target.value })} className="h-11 w-44 rounded-lg bg-white px-3 text-base text-zinc-950 outline-none focus-visible:ring-3 focus-visible:ring-current" />
            <button type="button" onClick={() => remove(pick.id)} aria-label={`Remove ${pick.name}`} className="grid size-11 place-items-center rounded-lg outline-none hover:bg-black/15 focus-visible:ring-3 focus-visible:ring-current"><Trash2 className="size-5" /></button>
            <span className="text-sm max-sm:hidden">Pull its dot to another box for an arrow.</span>
          </div>
        ) : <p>Drag an icon into the drawing, or press it. Then move things around.</p>}
        <div className="flex gap-2">
          <Button size="lg" className="h-11 bg-black/20 px-4 text-current hover:bg-black/30" onClick={() => void copy()}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy as text"}</Button>
          <Button size="lg" className="h-11 bg-zinc-950 px-4 text-white hover:bg-zinc-800" title="With the real apps, which arrange the parts themselves" onClick={open}>Open as a page <ArrowRight /></Button>
        </div>
      </div>
      <p role="status" className="sr-only">{said}</p>
      {held && (() => {
        const { icon: Icon, name } = kindOf(held.kind);
        return <div aria-hidden className="pointer-events-none fixed z-50 flex -translate-x-1/2 -translate-y-1/2 rotate-3 items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-medium text-zinc-950 shadow-2xl" style={{ left: held.x, top: held.y }}><Icon className="size-5 text-arch-field" /> {name}</div>;
      })()}
    </div>
  );
}

/** The tip of an arrow. The lines are stretched with the drawing, and a tip must not be. */
function Head({ x1, y1, x2, y2, area, className }: { x1: number; y1: number; x2: number; y2: number; area: RefObject<HTMLDivElement | null>; className: string }) {
  const r = area.current?.getBoundingClientRect();
  const wide = r?.height ? r.width / r.height : 16 / 9;
  const turn = Math.atan2(y2 - y1, (x2 - x1) * wide);
  return <span aria-hidden className={`pointer-events-none absolute size-3 [clip-path:polygon(0_0,100%_50%,0_100%)] ${className}`} style={{ left: `${x2 * 100}%`, top: `${y2 * 100}%`, transform: `translate(-50%, -50%) rotate(${turn}rad)` }} />;
}
