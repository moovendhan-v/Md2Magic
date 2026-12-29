import { activeOf, animation, wordsOf } from "../kit";
import { both, ease, font, heading, mix, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "cycle",
  about: "Steps that begin again after the last one, in a circle with something that goes round. For a list of three to six things. Choose it with `@use cycle`.",
  like: "loop; circle; feedback loop; life cycle; agent loop; repeat; iteration; devops",
  needs: { what: "a list with three things or more", has: (s) => s.items.length > 2 },
  suits: () => 0,
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 6);
    const n = items.length;
    if (!n) return;
    const at = reveals(scene, items.map((i) => i.title));
    const active = activeOf(at, t);
    const flat = format !== "tall";
    const R = flat ? body.h * 0.37 : body.w * 0.3;
    const mid = { x: body.x + body.w / 2, y: body.y + (flat ? body.h * 0.5 : R + 90) };
    const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const spot = (i: number) => ({ x: mid.x + R * Math.cos(angle(i)), y: mid.y + R * Math.sin(angle(i)) });
    c.lineWidth = 8;
    c.lineCap = "round";
    const ring = (to: number, color: string) => {
      if (to <= 0) return;
      c.strokeStyle = color;
      c.beginPath();
      c.arc(mid.x, mid.y, R, angle(0), angle(0) + to * 2 * Math.PI);
      c.stroke();
    };
    ring(ease(since(t, scene.from + 0.3, 1.1)), colors.line);
    // After the last one, the circle closes.
    const last = at[n - 1] + 0.9;
    if (active >= 0) ring((active ? mix(active - 1, active, ease(since(t, at[active], 0.7))) / n : 0) + (active === n - 1 ? ease(since(t, last, 0.9)) / n : 0), colors.accent);
    if (t > last + 0.9) {
      const a = angle(0) + (((t - last - 0.9) / 3.2) % 1) * 2 * Math.PI;
      panel(c, { x: mid.x + R * Math.cos(a) - 14, y: mid.y + R * Math.sin(a) - 14, w: 28, h: 28 }, 14, colors.text);
    }
    items.forEach((item, i) => {
      const v = spring(since(t, at[i], 0.7));
      if (v <= 0) return;
      const p = spot(i);
      const r = 56 * v * (i === active ? 1.12 : 1);
      panel(c, { x: p.x - r - 8, y: p.y - r - 8, w: r * 2 + 16, h: r * 2 + 16 }, r + 8, colors.ground);
      panel(c, { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }, r, colors.accent);
      if (item.icon && icons[item.icon]) icon(c, icons, item.icon, p.x - r * 0.52, p.y - r * 0.52, r * 1.04, colors.on, since(t, at[i] + 0.1, 0.8));
      else {
        font(c, 50 * v, "display");
        c.fillStyle = colors.on;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(i + 1), p.x, p.y + 3);
      }
      c.globalAlpha = ease(since(t, at[i] + 0.1, 0.5));
      if (flat) {
        const cos = Math.cos(angle(i));
        const side = cos > 0.15 ? 1 : cos < -0.15 ? -1 : 0;
        const room = side ? body.w / 2 - R * Math.abs(cos) - 100 : body.w / 2 - 100;
        const words = wordsOf(c, item, room, { title: 40, text: 28, more: 2 });
        const y = p.y - words.high / 2 + (side ? 0 : Math.sin(angle(i)) * 54);
        if (side < 0) {
          // Its right edge is at the circle.
          const wideOf = Math.min(room, Math.max(...[item.title, item.text].map((s, k) => (font(c, k ? 28 : 40, k ? "sans" : "display"), c.measureText(s).width))));
          words.draw(p.x - 86 - wideOf, y, colors.text, colors.soft);
        } else words.draw(p.x + 86, y, colors.text, colors.soft);
      }
      c.globalAlpha = 1;
    });
    // On a tall picture, the names are below the circle, one at a time.
    if (!flat && active >= 0) {
      const v = both(since(t, at[active], 0.4));
      c.globalAlpha = v;
      const words = wordsOf(c, items[active], body.w - 60, { title: 64, text: 40 });
      words.draw(mid.x, mid.y + R + 130 + (1 - v) * 40, colors.text, colors.soft, "center");
      c.globalAlpha = 1;
    }
  },
});
