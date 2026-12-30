/* Sizes and colours that the preview and Word share for ::: blocks. */

const channels = (hex = "") => {
  const m = hex.match(/^#([0-9a-f]{3}|[0-9a-f]{6})\b/i)?.[1];
  if (!m) return null;
  return (m.length === 3 ? m.replace(/./g, "$&$&") : m).match(/../g)!.map((v) => parseInt(v, 16));
};
const light = (hex?: string) => {
  const c = channels(hex);
  return c ? (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255 : 1;
};
export const isDark = (hex?: string) => light(hex) < 0.45;

/* `color` laid over `under` as a solid colour: Word knows no transparency. */
export function mix(color: string, under: string, alpha: number) {
  const [a, b] = [channels(color) || [100, 116, 139], channels(under) || [255, 255, 255]];
  return `#${a.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
}

export const accentOf = (block: { color?: string }, st: any): string => block.color || st.heading?.color || st.title?.color || "#1d4ed8";
export const onAccent = (accent: string) => (light(accent) > 0.62 ? "#111827" : "#ffffff");
export const paperOf = (st: any): string => (channels(st.page.bg) ? st.page.bg : "#ffffff");
export const mutedOf = (st: any) => mix(st.page.textColor || "#1f2937", paperOf(st), 0.68);

export const COLUMN_GAP = 28; // px between columns
export const PANEL_PAD = 14;

/* How many cards stand side by side so that each is still readable. */
export function perRow(count: number, width: number, least = 140) {
  const most = Math.max(1, Math.floor(width / least));
  return count <= most ? count : Math.ceil(count / Math.ceil(count / most));
}

export const inRows = <T,>(items: T[], n: number): T[][] => Array.from({ length: Math.ceil(items.length / n) }, (_, i) => items.slice(i * n, i * n + n));

/* The width of each column in px. */
export function columnWidths(widths: number[], room: number) {
  const total = widths.reduce((a, b) => a + b, 0);
  const free = room - COLUMN_GAP * (widths.length - 1);
  return widths.map((w) => Math.floor((free * w) / total));
}

/* 🟢 and its family are drawn as dots, the same on every machine and in every export. */
export const DOTS: Record<string, string> = { "🟢": "#0f766e", "🔵": "#2563eb", "🔴": "#dc2626", "🟠": "#ea580c", "🟡": "#eab308", "🟣": "#7c3aed", "🟤": "#92400e", "⚫": "#1f2937", "⚪": "#94a3b8" };
export const DOT_RE = new RegExp(`(${Object.keys(DOTS).join("|")})\\uFE0F?`, "u");
