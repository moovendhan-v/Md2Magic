import { activeOf, animation, wordsOf } from "../kit";
import { both, ease, fit, font, heading, lift, panel, since, spring } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "hub",
  about: "One thing in the middle, and what is connected to it around it. For a line of text (the middle) and a list of three to eight things. Choose it with `@use hub`.",
  like: "center and around; integrations; mind map; ecosystem; connected to everything; platform",
  needs: { what: "a line of text for the middle, and a list", has: (s) => s.items.length > 2 },
  suits: () => 0,
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 8);
    const n = items.length;
    if (!n) return;
    const at = reveals(scene, items.map((i) => i.title));
    const active = activeOf(at, t);
    const mid = { x: body.x + body.w / 2, y: body.y + body.h / 2 };
    const tall = format === "tall";
    const [w, h] = tall ? [body.w * 0.4, 150] : format === "wide" ? [420, 124] : [300, 116];
    const [rx, ry] = [(body.w - w) / 2, (body.h - h) / 2];
    // Left and right in turn, from the top down.
    const spot = (i: number) => {
      const rows = Math.ceil(n / 2);
      const row = Math.floor(i / 2);
      const alone = i === n - 1 && n % 2 === 1;
      const y = rows === 1 ? 0 : -1 + (2 * row) / (rows - 1);
      const x = alone ? 0 : (i % 2 ? 1 : -1) * (rows > 2 && (row === 0 || row === rows - 1) && !tall ? 0.78 : 1);
      return { x: mid.x + rx * x, y: mid.y + ry * y };
    };
    const come = spring(since(t, scene.from + 0.35, 0.8));
    items.forEach((_, i) => {
      const v = ease(since(t, at[i], 0.6));
      if (v <= 0) return;
      const p = spot(i);
      const bend = { x: mid.x + (p.x - mid.x) * 0.45, y: p.y };
      const on = (k: number) => {
        const u = 1 - k;
        return { x: u * u * mid.x + 2 * u * k * bend.x + k * k * p.x, y: u * u * mid.y + 2 * u * k * bend.y + k * k * p.y };
      };
      c.strokeStyle = i === active ? colors.accent : colors.line;
      c.lineWidth = i === active ? 7 : 5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(mid.x, mid.y);
      for (let k = 1; k <= 24; k++) c.lineTo(on((k / 24) * v).x, on((k / 24) * v).y);
      c.stroke();
      if (v < 1) return;
      const dot = on(both(((t - at[i]) / 1.7) % 1));
      panel(c, { x: dot.x - 9, y: dot.y - 9, w: 18, h: 18 }, 9, colors.accent);
    });
    items.forEach((item, i) => {
      const v = spring(since(t, at[i] + 0.2, 0.7));
      if (v <= 0) return;
      const p = spot(i);
      c.save();
      c.globalAlpha = Math.min(1, v * 1.4);
      c.translate(p.x, p.y);
      c.scale(0.8 + 0.2 * v, 0.8 + 0.2 * v);
      lift(c, colors.dark, () => panel(c, { x: -w / 2, y: -h / 2, w, h }, 26, colors.card, i === active ? colors.accent : undefined));
      const has = item.icon && icons[item.icon];
      if (has) icon(c, icons, item.icon!, -w / 2 + 28, -28, 56, colors.accent, since(t, at[i] + 0.3, 0.8));
      const words = wordsOf(c, item, w - 56 - (has ? 76 : 0), { title: 34, text: 24, rows: 1, more: 2 });
      words.draw(-w / 2 + 28 + (has ? 76 : 0), -words.high / 2, colors.text, colors.soft);
      c.restore();
    });
    if (come <= 0) return;
    const name = scene.text || scene.title;
    const size = format === "wide" ? 270 : 230;
    const text = fit(c, name, size - 50, 3, 50, 24, (p) => font(c, p, "display"));
    c.save();
    c.translate(mid.x, mid.y);
    c.scale(come, come);
    lift(c, colors.dark, () => panel(c, { x: -size / 2, y: -size / 2, w: size, h: size }, size / 2, colors.accent));
    font(c, text.px, "display");
    c.fillStyle = colors.on;
    c.textAlign = "center";
    c.textBaseline = "middle";
    text.lines.forEach((l, k) => c.fillText(l, 0, (k - (text.lines.length - 1) / 2) * text.px * 1.08));
    c.restore();
  },
});
