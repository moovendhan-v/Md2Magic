import { animation } from "../kit";
import { ease, fit, font, heading, rising, since } from "@/lib/draw";

export default animation({
  id: "number",
  about: "One number that counts up, as large as the picture. For `**42%** and what it means`. Take only real numbers.",
  like: "big number; statistic; percentage; counter; result; kpi",
  needs: { what: "a line such as `**42%** of all requests`", has: (s) => !!s.number },
  suits: (s) => (s.number ? 8 : 0),
  ground: "accent",
  draw(d) {
    const { c, page, colors, scene, t } = d;
    heading(d, colors.on);
    const { value, text } = scene.number ?? { value: scene.title, text: scene.text };
    const m = /^(\D*?)([\d.,]*\d)(.*)$/s.exec(value);
    // `1,200` has a comma between thousands, `1.5` has one digit behind the point.
    const digits = m ? (/\.(\d{1,2})$/.exec(m[2])?.[1].length ?? 0) : 0;
    const goal = m ? Number(m[2].replace(/,/g, "")) : NaN;
    const v = ease(since(t, scene.from + 0.35, 1.7));
    const now = Number.isFinite(goal) ? `${m![1]}${(goal * v).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: m![2].includes(",") })}${m![3]}` : value;
    const most = page.w - page.head.x * 2;
    const { px } = fit(c, value, most, 1, page.format === "wide" ? 420 : 320, 90, (p) => font(c, p, "display", 900));
    font(c, px, "display", 900);
    c.fillStyle = colors.on;
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.globalAlpha = ease(since(t, scene.from + 0.25, 0.4));
    const base = page.body.y + page.body.h / 2 + px * (text ? 0.2 : 0.35);
    c.fillText(now, page.head.x, base);
    c.globalAlpha = 1;
    if (!text) return;
    const below = fit(c, text, most, 3, page.format === "wide" ? 54 : 50, 30, (p) => font(c, p, "sans", 600));
    rising(c, below.lines, page.head.x, base + below.px * 1.9, below.px * 1.3, t, scene.from + 0.9, { each: 0.05 });
  },
});
