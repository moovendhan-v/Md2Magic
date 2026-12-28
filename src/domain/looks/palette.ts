import { PALETTES, type Palette } from "@/domain/render/palette";
import { bright, LOOKS, mix } from "./looks";

/** What marks the selected thing and the step that is shown, where blue would not be seen. */
const ACCENT: Record<string, string> = { "dark-glow": "#ffffff", blueprint: "#ffd54a", "mono-line": "#d40000", "pastel-flow": "#7c3aed", "hand-sketch": "#e0361c" };

/** The colours around a diagram: those of its style, or else those of the page. */
export function paletteOf(style: string | undefined, page: Palette): Palette {
  const look = style && Object.hasOwn(LOOKS, style) ? LOOKS[style] : undefined;
  if (!look) return page;
  const background = look.ground ?? "#ffffff";
  const dark = bright(background) < 0.4;
  const base = PALETTES[dark ? "dark" : "light"];
  return {
    ...base, background, text: look.ink, muted: look.muted, edge: look.wire.color,
    grid: style === "blueprint" ? background : mix(background, look.ink, 0.12),
    node: dark ? mix(background, "#ffffff", 0.08) : "#ffffff",
    accent: ACCENT[style!] ?? base.accent,
  };
}
