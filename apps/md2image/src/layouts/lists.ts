import { compose, ratioOf } from "../lib/compose.ts";
import { type Block, boxes, type Draw, font, marked, panel, stack, text, wide } from "../lib/draw.ts";

import { beside, iconBlock, type Layout, rows, words } from "./kit.ts";

const across = (d: Draw, n: number) => (ratioOf(d.area) > 1.4 && !d.sheet.title ? (n <= 4 ? n : Math.ceil(n / 2)) : n <= 3 || (ratioOf(d.area) < 0.75 && n <= 5) ? 1 : 2);

export const cards: Layout = {
  id: "cards", about: "Two to eight things in boxes, each with an icon. For a list whose lines have icons.", like: "features benefits grid boxes icons list tips",
  needs: { what: "a list with `-`", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.length ? (s.items.some((i) => i.icon) ? 6 : 2) : 0),
  example: "## What a good pull request has\n\n- :file-text: One topic: Nobody reviews three things at once\n- :flask-conical: A test: It fails without your change\n- :message-circle: A reason: Why, and not only what\n- :ruler: Under 300 lines: The rest is a second one\n",
  draw(d) {
    const { sheet: { items }, colors } = d;
    const n = across(d, items.length);
    compose(d, { body: boxes(d, items.length, n, (i) => {
      const it = items[i];
      const about = words(d, it);
      if (!it.icon || !d.icons[it.icon]) return about;
      const mark = iconBlock(d, it.icon, n === 1 ? 46 : 42, colors.ink);
      return n === 1 ? beside(d, mark, 46, about, 26, true) : stack(d, mark, 16, about);
    }, { middle: n === 1 }) });
  },
};
export const points: Layout = {
  id: "points", about: "A plain list with lines between. For two to eight short points.", like: "bullets list key takeaways summary lessons",
  needs: { what: "a list with `-`", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.length ? 4 : 0),
  example: "## What we learned from 40 outages\n\n- Most of them began with a small change\n- The first alarm came from a customer\n- Going back was faster than any fix\n",
  draw(d) {
    const { c, u, colors, sheet: { items } } = d;
    compose(d, { body: rows(d, items.map((it): Block => {
      const inside = it.icon && d.icons[it.icon] ? beside(d, iconBlock(d, it.icon, 42, colors.ink), 42, words(d, it, { title: 40, text: 30 }), 24, true) : words(d, it, { title: 40, text: 30 });
      return { high: (w, s) => inside.high(w, s) + 26 * u * s, draw(r, s) { c.fillStyle = colors.line; c.fillRect(r.x, r.y, r.w, 2 * u); inside.draw({ ...r, y: r.y + 26 * u * s, h: r.h - 26 * u * s }, s); } };
    }), 26, 1.35) });
  },
};
export const steps: Layout = {
  id: "steps", about: "Two to seven steps with numbers. For a list with `1.`", like: "how to tutorial process numbered guide recipe",
  needs: { what: "a list", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.length && s.ordered ? 7 : 0),
  example: "## Go live without fear\n\n1. Hide it: Behind a switch that only you can see\n2. Show it to ten people: And watch the errors\n3. Open it for everybody: On a Tuesday morning\n",
  draw(d) {
    const { c, u, colors, look, sheet: { items } } = d;
    compose(d, { body: rows(d, items.map((it, i): Block => beside(d, {
      high: (_, s) => 74 * u * s,
      draw(r, s) {
        const k = 74 * u * s;
        panel(c, { x: r.x, y: r.y, w: k, h: k }, 18 * u * s, colors.accent);
        font(c, 40 * u * s, look);
        c.fillStyle = colors.on; c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.fillText(String(i + 1), r.x + k / 2, r.y + k / 2 + 40 * u * s * 0.36);
      },
    }, 74, words(d, it, { title: 40, text: 30 }), 28, true)), 34, 1.5) });
  },
};
export const checklist: Layout = {
  id: "checklist", about: "What is done and what is open. For a list with `- [x] Done` and `- [ ] Open`.", like: "todo tasks done open tick before you release",
  needs: { what: "a list with `- [x]` or `- [ ]`", has: (s) => s.items.length > 0 },
  suits: (s) => (s.items.some((i) => i.done !== undefined) ? 8 : 0),
  example: "## Before you press release\n\n- [x] The tests are green\n- [x] Somebody else has read it\n- [x] You know how to go back\n- [ ] It is not Friday, 5 p.m.\n",
  draw(d) {
    const { c, u, colors, sheet: { items } } = d;
    compose(d, { body: rows(d, items.map((it) => beside(d, {
      high: (_, s) => 50 * u * s,
      draw(r, s) {
        const k = 50 * u * s;
        const line = 3.5 * u * s;
        if (!it.done) return panel(c, { x: r.x + line / 2, y: r.y + line / 2, w: k - line, h: k - line }, 13 * u * s, undefined, colors.soft, line);
        panel(c, { x: r.x, y: r.y, w: k, h: k }, 13 * u * s, colors.accent);
        c.strokeStyle = colors.on; c.lineWidth = 5.5 * u * s; c.lineCap = c.lineJoin = "round";
        c.beginPath(); c.moveTo(r.x + k * 0.27, r.y + k * 0.52); c.lineTo(r.x + k * 0.43, r.y + k * 0.68); c.lineTo(r.x + k * 0.74, r.y + k * 0.34); c.stroke();
      },
    }, 50, words(d, it, { title: 42, text: 30, color: colors.text }), 26, true)), 30, 1.5) });
  },
};
export const timeline: Layout = {
  id: "timeline", about: "What happened when. For a list such as `- 2024: What happened` or `- 14:05: What happened`.", like: "history roadmap story years moments plan schedule",
  needs: { what: "a list such as `- 2024: What happened`", has: (s) => s.items.length > 1 && s.items.every((i) => i.text) },
  suits: (s) => (s.items.length > 2 && s.items.every((i) => i.text && /^(\d{1,2}[:.]\d{2}|(19|20)\d{2}\b|(q[1-4]|day|week|month|year)\b)/i.test(i.title)) ? 8 : 0),
  example: "## 31 minutes on a Tuesday\n\n- 14:02: The first customers can't pay\n- 14:05: An alarm wakes the person on call\n- 14:20: The last release is the reason\n- 14:33: Everybody can pay again\n",
  draw(d) {
    const { c, u, colors, look, sheet: { items } } = d;
    font(c, 100, look);
    const w = Math.max(...items.map((i) => wide(c, i.title))) * 0.42 + 8;
    const list = items.map((it) => beside(d, text(d, it.title, 42, { family: look, color: colors.ink, rows: 1 }), w, text(d, it.text, 36, { color: colors.text, weight: 550, lead: 1.3 }), 72)).map((b, i) => marked(d, "item", b, i));
    const all = rows(d, list, 44, 1.5);
    compose(d, { body: { ...all, draw(r, s) {
      const x = r.x + (w + 36) * u * s;
      const highs = list.map((b) => b.high(r.w, s));
      const space = (r.h - highs.reduce((a, b) => a + b, 0)) / Math.max(1, items.length - 1);
      const dots = highs.map((_, i) => r.y + highs.slice(0, i).reduce((a, b) => a + b, 0) + i * space + 27 * u * s);
      c.fillStyle = colors.line;
      c.fillRect(x - 1.75 * u * s, dots[0], 3.5 * u * s, dots.at(-1)! - dots[0]);
      for (const y of dots) { c.fillStyle = colors.accent; c.beginPath(); c.arc(x, y, 11 * u * s, 0, 7); c.fill(); }
      all.draw(r, s);
    } } });
  },
};
