/* Small pieces of SVG that all styles are drawn with. */
import type { Run } from "./model";
import { faceFor, textWidth } from "./text";
import { customIcon } from "@/domain/icons/custom";
import { BRANDS, CLOUD } from "@/domain/icons/registry";
import signs from "./signs.generated.json";

export const generic: Record<string, string> = signs;
export const brand: Record<string, { hex: string; path: string }> = BRANDS;
export const cloud = CLOUD;

/* Icons that bring their own colours: those of the clouds, and the ones people add. */
export const pictured = (name: string) => Object.hasOwn(cloud, name) || Boolean(customIcon(name));
export const original = (name: string, x: number, y: number, size: number) => {
  const own = customIcon(name);
  return own
    ? `<image href="${esc(own)}" x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}"/>`
    : `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="${cloud[name].viewBox}">${cloud[name].body}</svg>`;
};


const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const n = (v: number) => String(Math.round(v * 100) / 100);

export const rect = (x: number, y: number, w: number, h: number, rx: number, rest: string) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" ${rest}/>`;
/* Letters of the style itself, as shapes: the picture needs no font then. */
function shapes(x: number, y: number, runs: Run[], size: number, fill: string, anchor: string) {
  const faces = runs.map((r) => faceFor(r.text, r.bold));
  if (!runs.length || faces.some((f) => !f)) return undefined;
  let at = 0;
  let d = "";
  runs.forEach((r, i) => { for (const ch of r.text) { const [width, shape] = faces[i]![ch]; if (shape) d += `M${at} 0${shape}`; at += width; } });
  const left = x - (anchor === "middle" ? 0.5 : anchor === "end" ? 1 : 0) * runs.reduce((w, r) => w + textWidth(r.text, size, r.bold), 0);
  return `<path transform="translate(${n(left)} ${n(y)}) scale(${size / 1000} ${-size / 1000})" fill="${fill}" d="${d}"/>`;
}
export const text = (x: number, y: number, runs: Run[], size: number, fill: string, anchor = "start") =>
  shapes(x, y, runs, size, fill, anchor) ?? `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}"${anchor === "start" ? "" : ` text-anchor="${anchor}"`} xml:space="preserve">` +
  (runs.length === 1 && !runs[0].bold ? esc(runs[0].text) : runs.map((r) => `<tspan${r.bold ? ' font-weight="700"' : ""}>${esc(r.text)}</tspan>`).join("")) + "</text>";
export const bold = (t: string): Run[] => [{ text: t, bold: true }];

export const lucide = (name: string, x: number, y: number, size: number, stroke: string, width = 1.8) =>
  `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${generic[name] ?? generic.box}</svg>`;

