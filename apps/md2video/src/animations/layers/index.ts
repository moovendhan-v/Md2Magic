import { activeOf, animation, wordsOf } from "../kit";
import { ease, heading, lift, mix, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "layers",
  about: "Layers that stand on each other. The first of the list is on top, and the lowest comes first. For three to six things. Choose it with `@use layers`.",
  like: "stack; tech stack; osi model; architecture layers; levels; foundation; pyramid",
  needs: { what: "a list with two things or more", has: (s) => s.items.length > 1 },
  suits: () => 0,
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 6);
    const n = items.length;
    // From the lowest one up, as the voice goes, unless it names them otherwise.
    const at = reveals(scene, [...items].reverse().map((i) => i.title)).reverse();
    const order = [...at].sort((a, b) => a - b);
    const newest = at.indexOf(order[Math.max(0, activeOf(order, t))]);
    const gap = 16;
    const h = Math.min(150, (body.h - gap * (n - 1)) / n);
    const top = body.y + (body.h - n * h - (n - 1) * gap) / 2;
    items.forEach((item, i) => {
      const v = spring(since(t, at[i], 0.75));
      if (v <= 0) return;
      // A little narrower at the top.
      const inset = ((n - 1 - i) * body.w * (format === "wide" ? 0.12 : 0.05)) / Math.max(1, n - 1);
      const r = { x: body.x + inset, y: top + i * (h + gap) - (1 - v) * 160, w: body.w - inset * 2, h };
      const on = i === newest ? ease(since(t, at[i], 0.4)) : 0;
      c.save();
      c.globalAlpha = Math.min(1, v * 1.4);
      lift(c, colors.dark, () => panel(c, r, 26, colors.card));
      const old = c.globalAlpha;
      c.globalAlpha = old * mix(0, 1, on);
      panel(c, r, 26, colors.accent);
      c.globalAlpha = old;
      const s = Math.min(72, h * 0.5);
      const has = item.icon && icons[item.icon];
      if (has) icon(c, icons, item.icon!, r.x + 44, r.y + (h - s) / 2, s, on > 0.5 ? colors.on : colors.accent, since(t, at[i] + 0.1, 0.8));
      const words = wordsOf(c, item, r.w - 100 - (has ? s + 36 : 0), { title: 44, text: 30, rows: 1, more: 1 });
      words.draw(r.x + 44 + (has ? s + 36 : 0), r.y + (h - words.high) / 2, on > 0.5 ? colors.on : colors.text, on > 0.5 ? colors.on : colors.soft);
      c.restore();
    });
  },
});
