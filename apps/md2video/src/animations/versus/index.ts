import { activeOf, animation, wordsOf } from "../kit";
import { ease, fit, font, heading, lift, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "versus",
  about: "Two sides beside each other, such as before and after, or the problem and the solution. For two `### Heading` with a list below each. The second one has the colour of the video.",
  like: "before and after; problem and solution; old way and new way; pros and cons; do and don't",
  needs: { what: "two headings with `###` and a list below each", has: (s) => (s.columns?.length ?? 0) > 1 },
  suits: (s) => ((s.columns?.length ?? 0) > 1 ? 8 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const sides = (scene.columns ?? []).slice(0, 2);
    const parts = sides.flatMap((s) => [s.title, ...s.items.slice(0, 5).map((i) => i.title)]);
    // With one sentence for each side, a side comes with its sentence.
    const plain = reveals(scene, sides.map((s) => s.title));
    const fine = reveals(scene, parts);
    const bySide = scene.beats.length <= 3;
    const active = activeOf(plain, t);
    const flat = format !== "tall";
    const gap = 32;
    let n = 0;
    sides.forEach((side, i) => {
      const items = side.items.slice(0, 5);
      const from = bySide ? plain[i] : fine[n];
      const starts = items.map((_, k) => (bySide ? from + 0.4 + k * 0.45 : fine[n + k + 1]));
      n += items.length + 1;
      const v = spring(since(t, from, 0.8));
      if (v <= 0) return;
      const w = flat ? (body.w - gap) / 2 : body.w;
      const h = flat ? body.h : (body.h - gap) / 2;
      const r = { x: body.x + (flat ? i * (w + gap) : 0), y: body.y + (flat ? 0 : i * (h + gap)) + (1 - v) * 90, w, h };
      const good = i === 1;
      c.save();
      c.globalAlpha = Math.min(1, v * 1.4) * (scene.beats.length && i < active ? 0.75 : 1);
      lift(c, colors.dark, () => panel(c, r, 32, good ? colors.accent : colors.card));
      const strong = good ? colors.on : colors.text;
      const name = fit(c, side.title, w - 100, 1, 56, 30, (p) => font(c, p, "display"));
      font(c, name.px, "display");
      c.fillStyle = strong;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillText(name.lines[0], r.x + 50, r.y + 76);
      const each = Math.min(140, (h - 150) / Math.max(1, items.length));
      items.forEach((item, k) => {
        const come = ease(since(t, starts[k], 0.5));
        if (come <= 0) return;
        const old = c.globalAlpha;
        c.globalAlpha = old * come;
        const y = r.y + 136 + each * (k + 0.5);
        const mark = item.icon && icons[item.icon] ? item.icon : "";
        if (mark) icon(c, icons, mark, r.x + 50, y - 24, 48, good ? colors.on : colors.accent, since(t, starts[k], 0.8));
        else {
          c.strokeStyle = good ? colors.on : colors.soft;
          c.lineWidth = 6;
          c.lineCap = c.lineJoin = "round";
          c.beginPath();
          if (good) { c.moveTo(r.x + 54, y); c.lineTo(r.x + 68, y + 14); c.lineTo(r.x + 94, y - 16); }
          else { c.moveTo(r.x + 58, y - 14); c.lineTo(r.x + 86, y + 14); c.moveTo(r.x + 86, y - 14); c.lineTo(r.x + 58, y + 14); }
          c.stroke();
        }
        const words = wordsOf(c, item, w - 190, { title: 38, text: 28, more: 2 });
        words.draw(r.x + 124 + (1 - come) * 30, y - words.high / 2, strong, good ? colors.on : colors.soft);
        c.globalAlpha = old;
      });
      c.restore();
    });
  },
});
