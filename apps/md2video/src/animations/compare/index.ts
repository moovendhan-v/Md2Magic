import { activeOf, animation } from "../kit";
import { ease, fit, font, heading, lift, panel, since, spring } from "@/lib/draw";
import { reveals } from "@/lib/time";

export default animation({
  id: "compare",
  about: "A table whose rows come one after the other, with the last column in the colour of the video. For before and after, or this against that. Two to four columns, up to seven rows.",
  like: "comparison table; this or that; options; difference between; features of products",
  needs: { what: "a table", has: (s) => (s.table?.length ?? 0) > 1 },
  suits: (s) => ((s.table?.length ?? 0) > 1 ? 7 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t } = d;
    heading(d);
    const [head = [], ...rest] = scene.table ?? [];
    const rows = rest.slice(0, 7);
    const n = Math.min(4, head.length || 1);
    const at = reveals(scene, rows.map((r) => r.join(" ")));
    const active = scene.beats.length ? activeOf(at, t) : -1;
    const high = Math.min(120, body.h / (rows.length + 1));
    const top = body.y + (body.h - high * (rows.length + 1)) / 2;
    const w = body.w / n;
    const come = spring(since(t, scene.from + 0.4, 0.8));
    if (come > 0) {
      c.save();
      c.globalAlpha = Math.min(1, come * 1.4);
      const last = { x: body.x + w * (n - 1), y: top - 14 + (1 - come) * 80, w, h: high * (rows.length + 1) + 28 };
      lift(c, colors.dark, () => panel(c, last, 28, colors.accent));
      c.restore();
    }
    const write = (cells: string[], y: number, v: number, title: boolean, strong: boolean) =>
      cells.slice(0, n).forEach((cell, i) => {
        const last = i === n - 1;
        const { lines, px } = fit(c, cell, w - 56, 2, title ? 38 : format === "wide" ? 36 : 32, 20, (p) => font(c, p, title ? "display" : "sans", title ? 800 : i ? 500 : 600));
        c.globalAlpha = ease(v);
        c.fillStyle = last ? colors.on : title || !i || strong ? colors.text : colors.soft;
        c.textAlign = "left";
        c.textBaseline = "middle";
        lines.forEach((l, k) => c.fillText(l, body.x + w * i + 28, y + high / 2 + (k - (lines.length - 1) / 2) * px * 1.2 + (1 - ease(v)) * 30));
        c.globalAlpha = 1;
      });
    write(head, top, since(t, scene.from + 0.6, 0.5), true, true);
    rows.forEach((r, i) => {
      const y = top + high * (i + 1);
      const v = since(t, at[i], 0.5);
      if (v <= 0) return;
      c.fillStyle = colors.line;
      c.fillRect(body.x, y, (body.w - w) * ease(v), 2);
      c.globalAlpha = 0.35;
      c.fillStyle = colors.on;
      c.fillRect(body.x + w * (n - 1) + 28, y, (w - 56) * ease(v), 2);
      c.globalAlpha = 1;
      write(r, y, v, false, i === active);
    });
  },
});
