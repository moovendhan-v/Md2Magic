import { activeOf, animation } from "../kit";
import { ease, fit, font, heading, mix, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "steps",
  about: "What happens one after the other, on a line that grows. For a list with `1.`, of two to six steps.",
  like: "process; how to; stages; in order; one after the other; tutorial",
  needs: { what: "a list with `1.`", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.length && s.ordered ? 7 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 6);
    const n = items.length;
    const at = reveals(scene, items.map((i) => i.title));
    const active = activeOf(at, t);
    const flat = format === "wide";
    const each = (flat ? body.w : body.h) / n;
    const R = flat ? 52 : Math.min(48, each * 0.3);
    const spot = (i: number) => (flat ? { x: body.x + each * i + R, y: body.y + body.h * 0.32 } : { x: body.x + R, y: body.y + each * i + each / 2 });
    // The line, up to where the voice is.
    c.lineWidth = 8;
    c.lineCap = "round";
    const a = spot(0);
    const z = spot(n - 1);
    const all = ease(since(t, scene.from + 0.4, 1));
    c.strokeStyle = colors.line;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(mix(a.x, z.x, all), mix(a.y, z.y, all));
    if (all > 0) c.stroke();
    if (active > 0) {
      const p = spot(active);
      const o = spot(active - 1);
      const v = ease(since(t, at[active], 0.5));
      c.strokeStyle = colors.accent;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(mix(o.x, p.x, v), mix(o.y, p.y, v));
      c.stroke();
    }
    items.forEach((item, i) => {
      const v = spring(since(t, at[i], 0.7));
      const { x, y } = spot(i);
      const here = i === active;
      const seen = since(t, at[i], 0.35);
      panel(c, { x: x - R * 0.42, y: y - R * 0.42, w: R * 0.84, h: R * 0.84 }, R, colors.line);
      if (v <= 0) return;
      const r = R * v * (here ? 1.12 : 1);
      panel(c, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, r, colors.accent);
      if (item.icon && icons[item.icon]) icon(c, icons, item.icon, x - r * 0.52, y - r * 0.52, r * 1.04, colors.on, since(t, at[i] + 0.1, 0.8));
      else {
        font(c, R * 0.95 * v, "display");
        c.fillStyle = colors.on;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(i + 1), x, y + 3);
      }
      const w = flat ? each - 36 : body.w - R * 2 - 40;
      const name = fit(c, item.title, w, flat ? 3 : 2, 44, 24, (p) => font(c, p, "display"));
      const words = item.text ? fit(c, item.text, w, flat ? 5 : 2, 32, 20, (p) => font(c, p)) : { lines: [], px: 0 };
      const high = name.lines.length * name.px * 1.12 + (words.lines.length ? 12 + words.lines.length * words.px * 1.36 : 0);
      const left = flat ? body.x + each * i : x + R + 40;
      let top = (flat ? y + R + 48 : y - high / 2) + (1 - ease(seen)) * 36;
      c.save();
      c.globalAlpha = seen * (here || active < 0 ? 1 : 0.62);
      c.textAlign = "left";
      c.textBaseline = "top";
      font(c, name.px, "display");
      c.fillStyle = colors.text;
      for (const l of name.lines) {
        c.fillText(l, left, top);
        top += name.px * 1.12;
      }
      font(c, words.px || 20);
      c.fillStyle = colors.soft;
      top += 12;
      for (const l of words.lines) {
        c.fillText(l, left, top);
        top += words.px * 1.36;
      }
      c.restore();
    });
  },
});
