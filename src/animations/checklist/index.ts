import { animation, wordsOf } from "../kit";
import { clamp, ease, heading, lift, panel, since, spring } from "@/lib/draw";
import { reveals } from "@/lib/time";

export default animation({
  id: "checklist",
  about: "Things to do that get a tick one after the other. For a list with `- [x]`, and `- [ ]` for what is still open. Two to eight things.",
  like: "tasks; to do list; requirements; what is done; release checklist; best practices",
  needs: { what: "a list with `- [x]` or `- [ ]`", has: (s) => s.items.some((i) => i.done !== undefined) },
  suits: (s) => (s.items.some((i) => i.done !== undefined) ? 9 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t } = d;
    heading(d);
    const items = scene.items.slice(0, 8);
    const at = reveals(scene, items.map((i) => i.title));
    const across = format === "wide" && items.length > 4 ? 2 : 1;
    const rows = Math.ceil(items.length / across);
    const gap = 24;
    const w = (body.w - gap * (across - 1)) / across;
    const h = Math.min(150, (body.h - gap * (rows - 1)) / rows);
    const top = body.y + (body.h - rows * h - gap * (rows - 1)) / 2;
    items.forEach((item, i) => {
      const come = spring(since(t, scene.from + 0.35 + i * 0.09, 0.7));
      if (come <= 0) return;
      const x = body.x + Math.floor(i / rows) * (w + gap);
      const y = top + (i % rows) * (h + gap) + (1 - come) * 70;
      const v = item.done === false ? 0 : since(t, at[i] + 0.15, 0.5);
      const seen = ease(since(t, at[i], 0.4));
      c.save();
      c.globalAlpha = Math.min(1, come * 1.4) * (0.55 + 0.45 * seen);
      lift(c, colors.dark, () => panel(c, { x, y, w, h }, 26, colors.card));
      const s = Math.min(64, h * 0.5);
      const box = { x: x + 36, y: y + (h - s) / 2, w: s, h: s };
      panel(c, box, s * 0.3, colors.ground, colors.line);
      if (v > 0) {
        const p = spring(v);
        panel(c, { x: box.x + (s * (1 - p)) / 2, y: box.y + (s * (1 - p)) / 2, w: s * p, h: s * p }, s * 0.3 * p, colors.accent);
        c.strokeStyle = colors.on;
        c.lineWidth = s * 0.12;
        c.lineCap = c.lineJoin = "round";
        c.setLineDash([s * 0.9 * clamp((v - 0.3) / 0.7), s * 2]);
        c.beginPath();
        c.moveTo(box.x + s * 0.27, box.y + s * 0.52);
        c.lineTo(box.x + s * 0.44, box.y + s * 0.69);
        c.lineTo(box.x + s * 0.74, box.y + s * 0.34);
        if (v > 0.32) c.stroke();
        c.setLineDash([]);
      }
      const words = wordsOf(c, item, w - s - 110, { title: 40, text: 28, more: 1 });
      words.draw(x + 36 + s + 34, y + (h - words.high) / 2, colors.text, colors.soft);
      c.restore();
    });
  },
});
