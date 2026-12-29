/** What can be done with any scene, whatever it shows. Each is one line of the file, and what is written here is read again as the same. */

/** What the camera sees. `x` and `y` go from 0 (left, top) to 100 (right, bottom), and `z` is how close, in percent. */
export interface View { x: number; y: number; z: number }
/** From the beginning of the scene to its end. */
export interface Move { from: View; to: View }
const view = (z: number, x = 50, y = 50): View => ({ z, x, y });
const moves = (zoom: number, pan: number): Record<string, Move> => ({
  "zoom in": { from: view(100), to: view(zoom) },
  "zoom out": { from: view(zoom), to: view(100) },
  "pan left": { from: view(pan, 100), to: view(pan, 0) },
  "pan right": { from: view(pan, 0), to: view(pan, 100) },
  "pan up": { from: view(pan, 50, 100), to: view(pan, 50, 0) },
  "pan down": { from: view(pan, 50, 0), to: view(pan, 50, 100) },
});
/** So little that no heading is cut off. */
export const MOVES = moves(112, 106);
/** For photos and videos, which have nothing to read at their edges. They are written as numbers. */
export const WIDE_MOVES = moves(140, 130);
export const CLOSE = [100, 400] as const;

export const TRANSITIONS = ["sheet", "cut", "fade", "dip", "slide", "push", "wipe", "circle", "zoom"] as const;
export type Transition = (typeof TRANSITIONS)[number];
export interface Enter { name: Transition; seconds?: number }
/** The usual time that a transition takes, and the least and the most. */
export const ENTERS = 0.6;
const LONG = [0.1, 3] as const;

export const ADJUSTS = ["brightness", "contrast", "saturation", "warmth", "vignette"] as const;
export type Adjust = Partial<Record<(typeof ADJUSTS)[number], number>>;

export const KINDS = ["text", "label", "icon", "picture", "box", "circle", "line", "arrow"] as const;
export type Kind = (typeof KINDS)[number];
export interface Extra {
  kind: Kind;
  /** The words, or the name of the icon or of the picture. Empty for shapes. */
  what: string;
  /** The middle, in percent of the picture. A line and an arrow begin here. */
  x: number;
  y: number;
  /** Where a line or an arrow ends. */
  to?: [number, number];
  /** In hundredths of the shorter side of the picture. Of words, it is how high the letters are. */
  size: number;
  /** The height of a box, if it is no square. */
  high?: number;
  /** In degrees, clockwise. */
  turn: number;
  /** `accent`, or a colour with six digits. */
  color?: string;
  /** Seconds after the beginning of the scene. Without an end it stays. */
  from: number;
  until?: number;
}
const SIZES: Record<Kind, number> = { text: 8, label: 5, icon: 14, picture: 30, box: 30, circle: 20, line: 0.8, arrow: 0.8 };
export const hasWhat = (kind: Kind) => ["text", "label", "icon", "picture"].includes(kind);
export const isLine = (kind: Kind) => kind === "line" || kind === "arrow";
const FROM = 0.5;

const round = (n: number) => Math.round(n * 10) / 10;
const within = (n: number, [least, most]: readonly [number, number]) => Math.min(most, Math.max(least, n));
const NUM = "-?\\d+(?:\\.\\d+)?";

const VIEW = `(${NUM})%?(?:\\s+at\\s+(${NUM})%?[\\s,]+(${NUM})%?)?`;
const viewOf = (z: string, x = "50", y = "50"): View => ({ z: within(Number(z), CLOSE), x: within(Number(x), [0, 100]), y: within(Number(y), [0, 100]) });
/** `zoom in`, or `100 at 50 50 to 140 at 30 20`. One view alone stays all the time. */
export function moveOf(text: string): Move | null {
  const name = text.trim().toLowerCase().replace(/[-\s]+/g, " ");
  if (Object.hasOwn(MOVES, name)) return MOVES[name];
  const m = new RegExp(`^${VIEW}(?:\\s+to\\s+${VIEW})?$`, "i").exec(text.trim());
  if (!m) return null;
  const from = viewOf(m[1], m[2], m[3]);
  return { from, to: m[4] ? viewOf(m[4], m[5], m[6]) : from };
}
/** Where the camera of a scene is at a moment, from 0 to 1. It begins and ends softly. */
export function viewAt(m: Move, part: number): View {
  const v = Math.min(1, Math.max(0, part));
  const s = v * v * (3 - 2 * v);
  const mix = (a: number, b: number) => a + (b - a) * s;
  return { x: mix(m.from.x, m.to.x), y: mix(m.from.y, m.to.y), z: mix(m.from.z, m.to.z) };
}
const same = (a: View, b: View) => a.x === b.x && a.y === b.y && a.z === b.z;
export const nameOfMove = (m: Move, of = MOVES) => Object.entries(of).find(([, o]) => same(o.from, m.from) && same(o.to, m.to))?.[0];
/** Nothing, if the camera does nothing. */
export function moveText(m: Move): string | undefined {
  const of = (v: View): View => ({ x: round(v.x), y: round(v.y), z: round(v.z) });
  const [a, b] = [of(m.from), of(m.to)];
  // Where all of it is seen, the place says nothing.
  if (a.z === 100 && b.z === 100) return;
  const put = (v: View) => `${v.z} at ${v.x} ${v.y}`;
  return nameOfMove({ from: a, to: b }) ?? (same(a, b) ? put(a) : `${put(a)} to ${put(b)}`);
}

/** `fade`, or `fade 1.2`. */
export function enterOf(text: string): Enter | null {
  const m = new RegExp(`^([a-z]+)(?:\\s+(${NUM})\\s*s?)?$`, "i").exec(text.trim());
  const name = m?.[1].toLowerCase() as Transition;
  if (!m || !TRANSITIONS.includes(name)) return null;
  return { name, ...(m[2] && { seconds: within(Number(m[2]), LONG) }) };
}
export const enterText = ({ name, seconds }: Enter) => (seconds === undefined || seconds === ENTERS || name === "cut" ? name : `${name} ${round(seconds)}`);

/** `contrast 20, warmth -10`. */
export function adjustOf(text: string): Adjust | null {
  const out: Adjust = {};
  for (const part of text.split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = new RegExp(`^([a-z]+)\\s*:?\\s*(\\+?${NUM})%?$`, "i").exec(part);
    const name = m?.[1].toLowerCase() as keyof Adjust;
    if (!m || !ADJUSTS.includes(name)) return null;
    out[name] = within(Number(m[2]), name === "vignette" ? [0, 100] : [-100, 100]);
  }
  return Object.keys(out).length ? out : null;
}
export const adjustText = (a: Adjust) => ADJUSTS.filter((k) => a[k]).map((k) => `${k} ${Math.round(a[k]!)}`).join(", ") || undefined;

const quoted = (s: string) => `"${s.replaceAll("\"", "”").replace(/\n/g, "\\n")}"`;
/** `text "New" at 50 20 size 8 color accent from 1 to 4`. What isn't said is as usual. */
export function extraOf(line: string): Extra | null {
  const m = /^([a-z]+)\b[ \t]*(?:"([^"]*)"|((?!(?:at|size|turn|color|from|until)\b)[^\s"]+))?[ \t]*(.*)$/i.exec(line.trim());
  const kind = m?.[1].toLowerCase() as Kind;
  if (!m || !KINDS.includes(kind)) return null;
  const what = (m[2] ?? m[3] ?? "").trim();
  if (hasWhat(kind) !== !!what) return null;
  const out: Extra = { kind, what, x: 50, y: 50, size: SIZES[kind], turn: 0, from: FROM };
  let rest = m[4].trim();
  while (rest) {
    const p = new RegExp(`^(?:(at|to)\\s+(${NUM})%?[\\s,]+(${NUM})%?|(size)\\s+(${NUM})(?:\\s*[x×,\\s]\\s*(${NUM}))?|(turn|from|until)\\s+(${NUM})\\s*s?|colou?r\\s+(accent|#[0-9a-f]{6}))(?:,?\\s+|$)`, "i").exec(rest);
    if (!p) return null;
    const word = (p[1] ?? p[4] ?? p[7] ?? "color").toLowerCase();
    if (word === "at") [out.x, out.y] = [Number(p[2]), Number(p[3])];
    else if (word === "to") {
      if (!isLine(kind)) return null;
      out.to = [Number(p[2]), Number(p[3])];
    }
    else if (word === "size") {
      out.size = within(Number(p[5]), [0.2, 200]);
      if (p[6]) out.high = within(Number(p[6]), [0.2, 200]);
    } else if (word === "color") out.color = p[9].toLowerCase();
    else if (word === "turn") out.turn = Number(p[8]);
    else out[word as "from" | "until"] = within(Number(p[8]), [0, 600]);
    rest = rest.slice(p[0].length);
  }
  if (isLine(kind)) out.to ??= [Math.min(100, out.x + 20), out.y];
  return out;
}
export function extraText(e: Extra): string {
  return [
    e.kind, ...(hasWhat(e.kind) ? [e.kind === "icon" ? e.what : quoted(e.what)] : []),
    `at ${round(e.x)} ${round(e.y)}`, ...(e.to ? [`to ${round(e.to[0])} ${round(e.to[1])}`] : []),
    ...(e.size === SIZES[e.kind] && !e.high ? [] : [`size ${round(e.size)}${e.high ? ` ${round(e.high)}` : ""}`]),
    ...(e.turn ? [`turn ${Math.round(e.turn)}`] : []), ...(e.color ? [`color ${e.color}`] : []),
    ...(e.from === FROM ? [] : [`from ${round(e.from)}`]), ...(e.until === undefined ? [] : [`until ${round(e.until)}`]),
  ].join(" ");
}
/** Something new, in the middle. */
export const newExtra = (kind: Kind, what = ""): Extra => ({ kind, what, x: isLine(kind) ? 35 : 50, y: 50, ...(isLine(kind) && { to: [65, 50] as [number, number] }), size: SIZES[kind], turn: 0, from: FROM });
