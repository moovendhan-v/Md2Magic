import { activeOf, animation, wordsOf } from "../kit";
import { ease, font, heading, mix, panel, since, spring } from "@/lib/draw";
import { reveals } from "@/lib/time";

const WHEN = /^(?:\d{1,2}[:.]\d{2}|(?:19|20)\d{2}|Q[1-4]\b|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|(?:day|week|month|year|phase|sprint) \d)/i;
export default animation({
  id: "timeline",
  about: "What happened when, along a road that moves on with the voice. For a list such as `- 2024: Text` or `- 14:05: Text`, three to eight moments.",
  like: "what went wrong; what happened; history; roadmap; milestones; incident timeline; schedule; story of a project",
  needs: { what: "a list such as `- 2024: Text`", has: (s) => s.items.length > 1 && s.items.every((i) => i.text) },
  suits: (s) => (s.items.length > 1 && !s.ordered && s.items.every((i) => WHEN.test(i.title) && i.text) ? 8 : 0),
  draw(d) {
    const { c, page: { body, format, w: full }, colors, scene, t } = d;
    heading(d);
    const items = scene.items.slice(0, 8);
    const at = reveals(scene, items.map((i) => `${i.title} ${i.text}`));
    const active = Math.max(0, activeOf(at, t));
    const v = ease(since(t, at[active], 0.9));
    const flat = format === "wide";
    const each = flat ? 540 : Math.min(230, body.h / 3.4);
    const all = (items.length - 1) * each;
    // Where the voice is stays near the middle, and the road never leaves a hole at its ends.
    const view = flat ? body.w - 420 : body.h - 200;
    const wish = (i: number) => (all <= view ? 0 : Math.min(all - view, Math.max(0, i * each - view / 2)));
    const moved = mix(wish(Math.max(0, active - 1)), wish(active), v);
    const line = flat ? body.y + 210 : body.x + 50;
    const spot = (i: number) => (flat ? { x: body.x + 40 + i * each - moved, y: line } : { x: line, y: body.y + 70 + i * each - moved });
    c.save();
    c.beginPath();
    if (flat) c.rect(0, body.y, full, body.h);
    else c.rect(0, body.y - 10, full, body.h + 20);
    c.clip();
    c.lineWidth = 8;
    c.lineCap = "round";
    const road = (to: number, color: string) => {
      const [a, z] = [spot(0), spot(to)];
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(z.x, z.y);
      c.stroke();
    };
    c.globalAlpha = ease(since(t, scene.from + 0.3, 0.6));
    road(items.length - 1, colors.line);
    c.globalAlpha = 1;
    if (t >= at[0]) road(active ? mix(active - 1, active, v) : 0, colors.accent);
    items.forEach((item, i) => {
      const p = spot(i);
      const come = spring(since(t, at[i], 0.7));
      panel(c, { x: p.x - 13, y: p.y - 13, w: 26, h: 26 }, 13, colors.line);
      if (come <= 0) return;
      const r = 26 * come * (i === active ? 1.15 : 0.85);
      panel(c, { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }, r, colors.accent);
      panel(c, { x: p.x - r * 0.4, y: p.y - r * 0.4, w: r * 0.8, h: r * 0.8 }, r, colors.on);
      c.globalAlpha = Math.min(1, come * 1.4) * (i === active ? 1 : 0.6);
      font(c, flat ? 58 : 50, "display");
      c.fillStyle = i === active ? colors.accent : colors.text;
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      const left = flat ? p.x - 26 : p.x + 70;
      c.fillText(item.title, left, flat ? p.y - 70 : p.y + 2);
      const words = wordsOf(c, { title: item.text, text: "" }, flat ? each - 70 : body.w - 130, { title: flat ? 42 : 36, rows: flat ? 5 : 2 });
      words.draw(left, flat ? p.y + 66 : p.y + 24, colors.text, colors.soft);
      c.globalAlpha = 1;
    });
    c.restore();
  },
});
