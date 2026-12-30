/** What can be put on any image, whatever it shows. Each is one line of the file, and what is written here is read again as the same. md2video has the same lines. */

export const ADJUSTS = ["brightness", "contrast", "saturation", "warmth", "vignette"] as const;
export type Adjust = Partial<Record<(typeof ADJUSTS)[number], number>>;

export const KINDS = ["text", "label", "icon", "picture", "box", "circle", "line", "arrow"] as const;
export type Kind = (typeof KINDS)[number];
export interface Extra {
  kind: Kind;
  /** The words, or the name of the icon or of the picture. Empty for shapes. */
  what: string;
  /** The middle, in percent of the image. A line and an arrow begin here. */
  x: number;
  y: number;
  /** Where a line or an arrow ends. */
  to?: [number, number];
  /** In hundredths of the shorter side of the image. Of words, it is how high the letters are. */
  size: number;
  /** The height of a box, if it is no square. */
  high?: number;
  /** In degrees, clockwise. */
  turn: number;
  /** `accent`, or a colour with six digits. */
  color?: string;
}
const SIZES: Record<Kind, number> = { text: 8, label: 5, icon: 14, picture: 30, box: 30, circle: 20, line: 0.8, arrow: 0.8 };
export const hasWhat = (kind: Kind) => ["text", "label", "icon", "picture"].includes(kind);
export const isLine = (kind: Kind) => kind === "line" || kind === "arrow";

const round = (n: number) => Math.round(n * 10) / 10;
const within = (n: number, [least, most]: readonly [number, number]) => Math.min(most, Math.max(least, n));
const NUM = "-?\\d+(?:\\.\\d+)?";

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
/** `text "New" at 50 20 size 8 color accent`. What isn't said is as usual. */
export function extraOf(line: string): Extra | null {
  const m = /^([a-z]+)\b[ \t]*(?:"([^"]*)"|((?!(?:at|size|turn|color)\b)[^\s"]+))?[ \t]*(.*)$/i.exec(line.trim());
  const kind = m?.[1].toLowerCase() as Kind;
  if (!m || !KINDS.includes(kind)) return null;
  const what = (m[2] ?? m[3] ?? "").trim();
  if (hasWhat(kind) !== !!what) return null;
  const out: Extra = { kind, what, x: 50, y: 50, size: SIZES[kind], turn: 0 };
  let rest = m[4].trim();
  while (rest) {
    const p = new RegExp(`^(?:(at|to)\\s+(${NUM})%?[\\s,]+(${NUM})%?|(size)\\s+(${NUM})(?:\\s*[x×,\\s]\\s*(${NUM}))?|(turn)\\s+(${NUM})|colou?r\\s+(accent|#[0-9a-f]{6}))(?:,?\\s+|$)`, "i").exec(rest);
    if (!p) return null;
    const word = (p[1] ?? p[4] ?? p[7] ?? "color").toLowerCase();
    if (word === "at") [out.x, out.y] = [Number(p[2]), Number(p[3])];
    else if (word === "to") {
      if (!isLine(kind)) return null;
      out.to = [Number(p[2]), Number(p[3])];
    } else if (word === "size") {
      out.size = within(Number(p[5]), [0.2, 200]);
      if (p[6]) out.high = within(Number(p[6]), [0.2, 200]);
    } else if (word === "color") out.color = p[9].toLowerCase();
    else out.turn = Number(p[8]);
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
  ].join(" ");
}
/** Something new, in the middle. */
export const newExtra = (kind: Kind, what = ""): Extra => ({ kind, what, x: isLine(kind) ? 35 : 50, y: 50, ...(isLine(kind) && { to: [65, 50] as [number, number] }), size: SIZES[kind], turn: 0 });
export const nameOfExtra = (e: Extra) => (hasWhat(e.kind) ? e.what.replaceAll("\\n", " ").split("/").pop()! : e.kind);
