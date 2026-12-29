import type { Ctx } from "./draw.ts";

type Shape = [string, Record<string, string | number>];
export type Icons = Record<string, Shape[]>;

const camel = (id: string) => id.split("-").map((p) => p[0]?.toUpperCase() + p.slice(1)).join("");
let all: Promise<Icons> | undefined;
/** The icons of Lucide by their names. They are loaded once a film has one. */
export async function iconsFor(ids: string[]): Promise<Icons> {
  if (!ids.length) return {};
  all ??= import("lucide").then((m) => m.icons as unknown as Icons);
  const set = await all;
  return Object.fromEntries(ids.flatMap((id) => (set[camel(id)] ? [[id, set[camel(id)]]] : [])));
}

const kebab = (id: string) => id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-zA-Z])(\d)/g, "$1-$2").toLowerCase();
/** All of them, by the names that can stand in a film. */
export async function allIcons(): Promise<Icons> {
  all ??= import("lucide").then((m) => m.icons as unknown as Icons);
  return Object.fromEntries(Object.entries(await all).flatMap(([id, shapes]) => { const name = [kebab(id), id.toLowerCase()].find((n) => camel(n) === id); return name ? [[name, shapes]] : []; }));
}

/** Whether an icon with this name exists. */
export async function iconTest() {
  all ??= import("lucide").then((m) => m.icons as unknown as Icons);
  const set = await all;
  return (id: string) => camel(id) in set;
}

function pathOf([tag, a]: Shape): Path2D {
  const n = (k: string) => Number(a[k] ?? 0);
  if (tag === "path") return new Path2D(String(a.d));
  const p = new Path2D();
  if (tag === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, Math.PI * 2);
  else if (tag === "ellipse") p.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, Math.PI * 2);
  else if (tag === "rect") p.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx"));
  else if (tag === "line") {
    p.moveTo(n("x1"), n("y1"));
    p.lineTo(n("x2"), n("y2"));
  } else {
    const at = String(a.points ?? "").trim().split(/[\s,]+/).map(Number);
    for (let i = 0; i + 1 < at.length; i += 2) p.lineTo(at[i], at[i + 1]);
    if (tag === "polygon") p.closePath();
  }
  return p;
}
const made = new Map<string, Path2D[]>();

/** Draws an icon as if by hand: `v` from 0 to 1 is how much of its lines is there. */
export function icon(c: Ctx, icons: Icons, id: string, x: number, y: number, size: number, color: string, v = 1) {
  const shapes = icons[id];
  if (!shapes || v <= 0) return;
  if (!made.has(id)) made.set(id, shapes.map(pathOf));
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.strokeStyle = color;
  c.lineWidth = 1.9;
  c.lineCap = c.lineJoin = "round";
  // Longer than any line of an icon.
  if (v < 1) c.setLineDash([70 * v, 200]);
  made.get(id)!.forEach((p) => c.stroke(p));
  c.restore();
}
