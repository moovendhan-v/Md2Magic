import { animation } from "../kit";
import { ease, fit, font, heading, lift, panel, since, spring, wide } from "@/lib/draw";
import { icon } from "@/lib/icons";
import { reveals } from "@/lib/time";

export default animation({
  id: "chat",
  about: "A conversation, message by message. For a list such as `- You: Text`. The first one who writes is on the right. Choose it with `@use chat`.",
  like: "conversation; messages; ask an AI; prompt and answer; dialog; support",
  needs: { what: "a list such as `- You: Text`", has: (s) => s.items.length > 1 && s.items.every((i) => i.text) },
  suits: () => 0,
  draw(d) {
    const { c, page: { body, format }, colors, scene, t, icons } = d;
    heading(d);
    const items = scene.items.slice(0, 8);
    const at = reveals(scene, items.map((i) => i.text));
    const px = format === "wide" ? 36 : 38;
    const most = body.w * (format === "wide" ? 0.62 : 0.8);
    const boxes = items.map((i) => {
      const { lines, px: size } = fit(c, i.text, most - 80, 5, px, 24, (p) => font(c, p));
      font(c, size);
      return { lines, size, w: Math.max(...lines.map((l) => wide(c, l))) + 80, h: lines.length * size * 1.4 + 52 + 44 };
    });
    // The newest message is always in sight, and the others go up.
    let high = 0;
    boxes.forEach((b, i) => (high += (b.h + 18) * ease(since(t, at[i] - 0.1, 0.5))));
    let y = body.y + Math.min(0, body.h - high) + (high < body.h ? Math.max(0, (body.h - boxes.reduce((a, b) => a + b.h + 18, 0)) / 2) : 0);
    c.save();
    c.beginPath();
    c.rect(body.x - 60, body.y - 10, body.w + 120, body.h + 40);
    c.clip();
    items.forEach((item, i) => {
      const b = boxes[i];
      const v = spring(since(t, at[i], 0.6));
      if (v > 0) {
        const mine = item.title === items[0].title;
        const x = mine ? body.x + body.w - b.w : body.x;
        c.save();
        c.globalAlpha = Math.min(1, v * 1.5);
        const cx = mine ? x + b.w : x;
        c.translate(cx, y + b.h);
        c.scale(0.8 + 0.2 * v, 0.8 + 0.2 * v);
        c.translate(-cx, -y - b.h);
        font(c, 26, "sans", 600);
        c.fillStyle = colors.soft;
        c.textAlign = mine ? "right" : "left";
        c.textBaseline = "top";
        const inset = item.icon && icons[item.icon] ? 40 : 0;
        if (inset) icon(c, icons, item.icon!, mine ? x + b.w - 38 : x + 8, y - 1, 30, colors.accent);
        c.fillText(item.title, mine ? x + b.w - 8 - inset : x + 8 + inset, y);
        const box = { x, y: y + 40, w: b.w, h: b.h - 44 };
        lift(c, colors.dark, () => panel(c, box, 30, mine ? colors.accent : colors.card));
        font(c, b.size);
        c.fillStyle = mine ? colors.on : colors.text;
        c.textAlign = "left";
        b.lines.forEach((l, k) => c.fillText(l, x + 40, box.y + 28 + k * b.size * 1.4));
        c.restore();
      }
      y += b.h + 18;
    });
    c.restore();
  },
});
