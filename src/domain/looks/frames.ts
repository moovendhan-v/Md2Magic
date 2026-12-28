/* Accounts, regions and networks the way cloud diagrams draw them, for the style "aws-frames". */
import { headHeight, KINDS } from "./layout";
import { FONT } from "./looks";
import { boldRuns, type Box } from "./model";
import type { Point } from "./route";
import { colorOfGroup } from "./styled";
import { bold, brand, lucide, n, original, pictured, rect, text } from "./svg";
import { textWidth } from "./text";

const INK = "#111827";
const MUTED = "#4b5563";

/* Cloud icons bring their own tile, brands get a light one and the others a full one. */
function tile(name: string, x: number, y: number, size: number, color: string) {
  if (pictured(name)) return original(name, x, y, size);
  const inner = size * 0.6;
  const at = (size - inner) / 2;
  if (Object.hasOwn(brand, name)) {
    const paint = `#${brand[name].hex}`;
    return rect(x, y, size, size, 6, `fill="${paint}" fill-opacity="0.1"`) + `<svg x="${n(x + at)}" y="${n(y + at)}" width="${n(inner)}" height="${n(inner)}" viewBox="0 0 24 24"><path fill="${paint}" d="${brand[name].path}"/></svg>`;
  }
  return rect(x, y, size, size, 6, `fill="${color}"`) + lucide(name, x + at, y + at, inner, "#fff");
}

/* The corner of a cloud, a region, a network: what cloud diagrams put there. */
function corner(kind: string, x: number, y: number, size: number, color: string) {
  const glyph: Record<string, string> = {
    region: '<path d="M7 20V4M7 5h10l-2.5 3.5L17 12H7M4 20h6"/>',
    vpc: '<path d="M7.5 17a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.5 1 3.6 3.6 0 0 1-.6 7z"/><path d="M10.4 13.2h3.2v2.4h-3.2zM11 13.2v-.8a1 1 0 0 1 2 0v.8"/>',
    public: '<path d="M6 11h12v9H6zM9 11V7.5a3 3 0 0 1 5.8-1M12 14.5v2.5"/>',
    private: '<path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3M12 14.5v2.5"/>',
  };
  const inner = kind === "aws"
    ? text(x + size / 2, y + size * 0.54, bold("aws"), size * 0.42, "#fff", "middle") + `<path d="M${n(x + size * 0.2)} ${n(y + size * 0.68)}q${n(size * 0.3)} ${n(size * 0.2)} ${n(size * 0.6)} 0" fill="none" stroke="#ff9900" stroke-width="1.4" stroke-linecap="round"/>`
    : `<svg x="${n(x + 2)}" y="${n(y + 2)}" width="${size - 4}" height="${size - 4}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${glyph[kind]}</svg>`;
  return rect(x, y, size, size, 0, `fill="${color}"`) + inner;
}

/* How strongly a group is filled with its colour. */
const FILL: Record<string, number> = { frame: 0, dashed: 0, band: 0.1, outline: 0.065 };
const fillOf = (style: string) => FILL[style] ?? 0.075;

const paint = (b: Box) => {
  const kind = Object.hasOwn(KINDS, b.attrs.kind || "") ? b.attrs.kind : "";
  return { kind, color: KINDS[kind]?.color ?? colorOfGroup(b), style: b.attrs.style || KINDS[kind]?.style || "frame" };
};

export function drawGroup(b: Box) {
  const { color, style } = paint(b);
  const looks: Record<string, string> = {
    panel: `fill="${color}" fill-opacity="${fillOf("")}"`,
    outline: `fill="${color}" fill-opacity="${FILL.outline}" stroke="${color}" stroke-opacity="0.8"`,
    frame: `fill="none" stroke="${color}"`,
    dashed: `fill="none" stroke="${color}" stroke-dasharray="4 3"`,
    band: `fill="${color}" fill-opacity="${FILL.band}"`,
  };
  return rect(b.x, b.y, b.w, b.h, style === "panel" ? 8 : 0, looks[style] ?? looks.panel);
}

/* A colour laid thinly over white, as groups are filled. */
const pale = (hex: string, alpha: number) => {
  const full = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return `rgb(${full.match(/../g)!.map((v) => Math.round(255 - (255 - parseInt(v, 16)) * alpha)).join(",")})`;
};

/* Drawn after the lines, so that one that passes behind a name doesn't strike it out. */
export function drawHead(b: Box, lines: Point[][]) {
  if (!headHeight(b)) return "";
  const { kind, color, style } = paint(b);
  let out = "";
  let x = b.x + 14;
  if (kind) { out += corner(kind, b.x, b.y, 22, color); x = b.x + 30; }
  else if (b.attrs.icon) { out += tile(b.attrs.icon, x, b.y + 6, 18, color); x += 25; }
  // a halo, drawn as a copy below because Word knows no paint-order, only where a line runs through the name
  const right = x + textWidth(b.label, FONT.head, true) + (b.notes.length ? 6 + textWidth(b.notes.join(" "), FONT.small) : 0);
  const crossed = lines.some((points) => points.slice(1).some((p, i) =>
    Math.min(p[0], points[i][0]) < right + 3 && Math.max(p[0], points[i][0]) > x - 3 && Math.min(p[1], points[i][1]) < b.y + 24 && Math.max(p[1], points[i][1]) > b.y + 4));
  let name = "";
  name += text(x, b.y + (kind ? 16 : 20), bold(b.label), FONT.head - (kind ? 0.5 : 0), kind || style === "outline" ? color : INK);
  if (b.notes.length) name += text(x + textWidth(b.label, FONT.head, true) + 6, b.y + (kind ? 16 : 20), boldRuns(b.notes.join(" ")), FONT.small, MUTED);
  if (crossed) {
    const behind = pale(color, fillOf(style));
    out += name.replace(/ fill="[^"]*"/g, ` fill="${behind}" stroke="${behind}" stroke-width="4" stroke-linejoin="round"`);
  }
  return out + name;
}
