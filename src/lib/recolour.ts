/* One colour for the whole design: titles, headings, rules, table heads and quotes. */

const parts = (hex: string) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
};
const toHex = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const light = (hex: string) => {
  const [r, g, b] = parts(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/* The colour itself, or the nearest one of its kind that can be read on `paper`. */
export function readable(colour: string, paper: string) {
  const to = light(paper) < 0.18 ? 255 : 0;
  let out = colour;
  for (let k = 0.1; contrast(out, paper) < 4.5 && k <= 1; k += 0.1) out = toHex(parts(colour).map((v) => v + (to - v) * k));
  return out;
}

export function recolour(styles: any, colour: string) {
  const paper = /^#/.test(styles.page?.bg || "") ? styles.page.bg : "#ffffff";
  const text = readable(colour, paper);
  const table = styles.table;
  // a table head that was filled stays filled; a pale one keeps its background
  const filled = /^#/.test(table.headerBg) && light(table.headerBg) < 0.4;
  return {
    ...styles,
    title: { ...styles.title, color: text, ruleColor: text },
    heading: { ...styles.heading, color: text, ruleColor: text },
    table: filled
      ? { ...table, headerBg: colour, headerColor: contrast("#ffffff", colour) >= 4.5 ? "#ffffff" : "#0a0a0a" }
      : { ...table, headerColor: readable(colour, /^#/.test(table.headerBg) ? table.headerBg : paper) },
    blockquote: { ...styles.blockquote, borderColor: text },
  };
}
