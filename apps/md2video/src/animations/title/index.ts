import { animation } from "../kit";
import { ease, fit, font, panel, rising, since, wide } from "@/lib/draw";

export default animation({
  id: "title",
  about: "The name of the video, very large, with one line below it. For the first scene.",
  like: "opening; intro; name of the video; cover; start",
  suits: (s) => (s.id === 0 && !s.items.length && !s.code && !s.block && !s.table && !s.number ? 9 : 0),
  ground: "accent",
  draw({ c, page, colors, scene, t }) {
    const most = page.w - page.head.x * 2;
    const { lines, px } = fit(c, scene.title, most, page.format === "wide" ? 3 : 5, page.format === "wide" ? 168 : 128, 60, (p) => font(c, p, "display"));
    const step = px * 1.02;
    const top = page.h / 2 - ((lines.length - 1) * step) / 2 - (scene.text ? 40 : 0) + px * 0.3;
    c.fillStyle = colors.on;
    rising(c, lines, page.head.x, top, step, t, scene.from + 0.25, { each: 0.1 });
    if (scene.text) {
      const below = fit(c, scene.text, most, 3, page.format === "wide" ? 44 : 42, 28, (p) => font(c, p, "sans", 500));
      c.globalAlpha *= 0.88;
      rising(c, below.lines, page.head.x, top + (lines.length - 1) * step + 96, below.px * 1.35, t, scene.from + 0.9, { each: 0.035 });
      c.globalAlpha = 1;
    }
    // A line that is drawn below the last word.
    font(c, px, "display");
    const v = ease(since(t, scene.from + 0.7, 0.9));
    if (v > 0 && !scene.text) panel(c, { x: page.head.x, y: top + (lines.length - 1) * step + px * 0.24, w: Math.max(1, wide(c, lines.at(-1)!) * v), h: 12 }, 6, colors.on);
  },
});
