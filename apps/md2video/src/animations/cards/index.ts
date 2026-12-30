import { activeOf, animation, grid } from "../kit";
import { ease, fit, font, heading, lift, mix, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "cards",
  about: "Two to eight things side by side, each with an icon. For a list with `-`. A card lights up while the voice speaks of it.",
  like: "features; overview; parts; list of things; components; benefits",
  needs: { what: "a list with `-`", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.length && !s.ordered ? 6 : 0),
  draw(d) {
    const { c, page, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 8);
    const at = reveals(scene, items.map((i) => i.title));
    const active = scene.beats.length ? activeOf(at, t) : -1;
    grid(d, items.length).forEach((r, i) => {
      const v = spring(since(t, at[i], 0.8));
      if (v <= 0) return;
      const item = items[i];
      // The colour goes on to the next card with the voice.
      const on = i > active ? 0 : i === active ? ease(since(t, at[i], 0.4)) : 1 - ease(since(t, at[active], 0.4));
      const across = r.w > r.h * 1.7;
      const pad = Math.min(44, r.h * 0.14);
      c.save();
      c.globalAlpha = Math.min(1, v * 1.4);
      c.translate(r.x + r.w / 2, r.y + r.h / 2 + (1 - v) * 90);
      c.scale(mix(0.9, 1, v), mix(0.9, 1, v));
      c.translate(-r.w / 2, -r.h / 2);
      lift(c, colors.dark, () => panel(c, { x: 0, y: 0, w: r.w, h: r.h }, 28, colors.card));
      if (on > 0) {
        const old = c.globalAlpha;
        c.globalAlpha = old * on;
        panel(c, { x: 0, y: 0, w: r.w, h: r.h }, 28, colors.accent);
        c.globalAlpha = old;
      }
      const strong = on > 0.5 ? colors.on : colors.text;
      const size = item.icon ? Math.min(across ? 84 : 96, r.h * 0.34) : 0;
      if (item.icon) icon(c, icons, item.icon, pad, across ? (r.h - size) / 2 : pad, size, on > 0.5 ? colors.on : colors.accent, since(t, at[i] + 0.15, 0.9));
      const left = across && item.icon ? pad * 1.7 + size : pad;
      const w = r.w - left - pad;
      const name = fit(c, item.title, w, 2, across || page.format !== "wide" ? 42 : 46, 24, (p) => font(c, p, "display"));
      const words = item.text ? fit(c, item.text, w, across ? 2 : 4, 32, 20, (p) => font(c, p)) : { lines: [], px: 0 };
      const high = name.lines.length * name.px * 1.12 + (words.lines.length ? 14 + words.lines.length * words.px * 1.36 : 0);
      let y = across ? (r.h - high) / 2 : r.h - pad - high;
      c.textAlign = "left";
      c.textBaseline = "top";
      font(c, name.px, "display");
      c.fillStyle = strong;
      for (const l of name.lines) {
        c.fillText(l, left, y);
        y += name.px * 1.12;
      }
      font(c, words.px || 20);
      c.fillStyle = on > 0.5 ? colors.on : colors.soft;
      y += 14;
      for (const l of words.lines) {
        c.fillText(l, left, y);
        y += words.px * 1.36;
      }
      c.restore();
    });
  },
});
