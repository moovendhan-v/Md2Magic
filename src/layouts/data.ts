import { compose, head, ratioOf } from "../lib/compose.ts";
import { type Block, font, lift, marked, mixed, panel, place, stack, text, wide } from "../lib/draw.ts";
import { icon } from "../lib/icons.ts";
import { type Layout, numberOf, rows, words, beside } from "./kit.ts";

export const number: Layout = {
  id: "number", about: "One large number with a few words. For a line such as `**42%** of all requests`.", like: "stat metric kpi percent result growth milestone",
  needs: { what: "a line such as `**42%** of all requests`", has: (s) => !!s.number },
  suits: (s) => (s.number ? 7 : 0),
  example: "@label Our build, since June\n\n**4 min** instead of 31, because the tests now run beside each other\n",
  draw(d) {
    const { sheet, look, colors, area } = d;
    const n = sheet.number;
    if (!n) return compose(d, {});
    const { align } = look;
    const h = sheet.title || sheet.label ? head(d, 64) : undefined;
    // As large as the width allows, whatever the size of the words around it.
    const { c, u } = d;
    const px = (w: number, s: number) => { font(c, 100, look); return Math.min(340 * u * s, (w / wide(c, n.value)) * 98); };
    const value: Block = {
      high: (w, s) => px(w, s) * 0.96,
      draw(r, s) {
        const p = px(r.w, s);
        font(c, p, look);
        c.fillStyle = colors.ink;
        c.textAlign = align;
        c.textBaseline = "alphabetic";
        c.fillText(n.value, align === "center" ? r.x + r.w / 2 : r.x, r.y + p * 0.835);
      },
    };
    place(stack(d, h, 30, marked(d, "number", stack(d, value, 24, n.text && text(d, n.text, 50, { color: colors.text, align, weight: 550, lead: 1.3, even: true, rows: 5 })))), area, 1.5);
  },
};
export const bars: Layout = {
  id: "bars", about: "Bars that compare numbers. For a table with a name and a number in each row, two to eight rows.", like: "chart graph benchmark ranking results faster",
  needs: { what: "a table with a name and a number in each row", has: (s) => !!s.table && s.table.length > 1 && s.table.slice(1).every((r) => numberOf(r[1]) !== null) },
  suits: (s) => (s.table?.[0].length === 2 && s.table.length <= 9 && s.table.slice(1).every((r) => numberOf(r[1]) !== null) ? 8 : 0),
  example: "## Time to open a page\n\n| Where from | Time |\n| --- | --- |\n| Our server | 480 ms |\n| A CDN | 90 ms |\n| Your own browser | 4 ms |\n",
  draw(d) {
    const { c, u, colors, sheet: { table = [] } } = d;
    const data = table.slice(1).map((r) => ({ name: r[0], cell: r[1], v: Math.abs(numberOf(r[1]) ?? 0) }));
    const most = Math.max(...data.map((r) => r.v), 1e-9);
    // The largest one stands out.
    compose(d, { body: rows(d, data.map((r): Block => ({
      high: (w, s) => { font(c, 34 * u * s, "sans", 600); return wide(c, `${r.name}  ${r.cell}`) + 20 * u * s > w ? Infinity : 100 * u * s; },
      draw(at, s) {
        const p = 34 * u * s;
        c.textBaseline = "alphabetic";
        font(c, p, "sans", 600);
        c.fillStyle = colors.text; c.textAlign = "left";
        c.fillText(r.name, at.x, at.y + p);
        c.textAlign = "right";
        c.fillText(r.cell, at.x + at.w, at.y + p);
        const y = at.y + 52 * u * s;
        const h = 44 * u * s;
        panel(c, { x: at.x, y, w: at.w, h }, 10 * u * s, colors.card);
        panel(c, { x: at.x, y, w: Math.max(h * 0.3, (at.w * r.v) / most), h }, 10 * u * s, r.v === most ? colors.accent : mixed(colors.accent, colors.card, 0.45));
      },
    })), 34, 1.45) });
  },
};
export const line: Layout = {
  id: "line", about: "How a number changed over time. For a table with a time and a number in each row, three to sixteen rows. Choose it with `@use line`.", like: "trend growth over time months curve history",
  needs: { what: "a table with a time and a number in each row", has: (s) => !!s.table && s.table.length > 3 && s.table.slice(1).every((r) => numberOf(r[1]) !== null) },
  suits: (s) => (s.table && s.table[0].length === 2 && s.table.length > 6 && s.table.slice(1).every((r) => numberOf(r[1]) !== null) && /month|year|week|day|date|time|quarter/i.test(s.table[0][0]) ? 9 : 0),
  example: "## Errors for each release\n\n@use line\n\n| Month | Errors |\n| --- | --- |\n| Jan | 42 |\n| Feb | 38 |\n| Mar | 40 |\n| Apr | 21 |\n| May | 12 |\n| Jun | 5 |\n",
  draw(d) {
    const { c, u, colors, sheet: { table = [] } } = d;
    const data = table.slice(1).map((r) => ({ name: r[0], cell: r[1], v: numberOf(r[1]) ?? 0 }));
    const [low, high] = [Math.min(0, ...data.map((r) => r.v)), Math.max(...data.map((r) => r.v), 1e-9)];
    compose(d, { body: { grow: 1.6, high: (w, s) => Math.min(w * 0.62, 620 * u) * Math.min(1, s), draw(r) {
      const p = 28 * u;
      const box = { x: r.x + 12 * u, y: r.y + 60 * u, w: r.w - 24 * u, h: r.h - 60 * u - 56 * u };
      const x = (i: number) => box.x + (box.w * i) / (data.length - 1);
      const y = (v: number) => box.y + box.h * (1 - (v - low) / (high - low));
      c.fillStyle = colors.line;
      for (let i = 0; i <= 3; i++) c.fillRect(r.x, box.y + (box.h * i) / 3, r.w, 1.6 * u);
      c.beginPath();
      data.forEach((q, i) => (i ? c.lineTo(x(i), y(q.v)) : c.moveTo(x(i), y(q.v))));
      c.strokeStyle = colors.ink; c.lineWidth = 7 * u; c.lineJoin = c.lineCap = "round";
      c.stroke();
      c.lineTo(x(data.length - 1), box.y + box.h); c.lineTo(x(0), box.y + box.h); c.closePath();
      c.globalAlpha = 0.16; c.fillStyle = colors.ink; c.fill(); c.globalAlpha = 1;
      font(c, p, "sans", 550);
      c.textBaseline = "alphabetic"; c.fillStyle = colors.soft;
      const room = Math.max(...data.map((q) => wide(c, q.name))) + 16 * u;
      const each = Math.max(1, Math.ceil(room / (box.w / (data.length - 1))));
      data.forEach((q, i) => { if ((data.length - 1 - i) % each) return; c.textAlign = i === data.length - 1 ? "right" : i ? "center" : "left"; c.fillText(q.name, i === data.length - 1 ? r.x + r.w : i ? x(i) : r.x, r.y + r.h - 8 * u); });
      // The first and the last value say what changed.
      font(c, p * 1.3, "sans", 700);
      for (const i of [0, data.length - 1]) {
        const at = y(data[i].v);
        c.fillStyle = colors.ink; c.beginPath(); c.arc(x(i), at, 12 * u, 0, 7); c.fill();
        c.fillStyle = colors.ground; c.beginPath(); c.arc(x(i), at, 5 * u, 0, 7); c.fill();
        c.fillStyle = colors.text; c.textAlign = i ? "right" : "left";
        c.fillText(data[i].cell, i ? r.x + r.w : r.x, at - 26 * u);
      }
    } } });
  },
};
export const compare: Layout = {
  id: "compare", about: "A table with two to four columns and up to eight rows. The last column stands out. `yes` and `no` become marks.", like: "table versus alternatives pricing plans features matrix",
  needs: { what: "a table", has: (s) => !!s.table && s.table.length > 1 },
  suits: (s) => (s.table ? 6 : 0),
  example: "## Where should it run?\n\n| | Server | Browser |\n| --- | --- | --- |\n| Costs grow with users | yes | no |\n| Works offline | no | yes |\n| Private by itself | no | yes |\n",
  draw(d) {
    const { c, u, colors, sheet: { table = [] } } = d;
    const cols = Math.max(...table.map((r) => r.length));
    const first = 0.4 + 0.12 * Number(cols < 4);
    const widths = (w: number) => Array.from({ length: cols }, (_, i) => (cols === 1 ? w : i ? (w * (1 - first)) / (cols - 1) : w * first));
    const cell = (row: number, k: number) => text(d, table[row][k] ?? "", row ? 32 : 30, { color: !row || (k && k < cols - 1) ? colors.soft : colors.text, weight: !row || !k || k === cols - 1 ? 650 : 500, lead: 1.26, align: k ? "center" : "left" });
    const mark = (v: string) => (/^(yes|✓|✔|✅)$/i.test(v) ? "check" : /^(no|✗|✘|❌|-|–|—)$/i.test(v) ? "x" : "");
    const high = (row: number, w: number, s: number) => Math.max(...widths(w).map((cw, k) => (mark(table[row][k] ?? "") ? 40 * u * s : cell(row, k).high(cw - 28 * u * s, s)))) + 44 * u * s;
    compose(d, { broad: cols > 3, body: { grow: 1.35, high: (w, s) => table.reduce((n, _, i) => n + high(i, w, s), 0), draw(r, s) {
      const all = table.map((_, i) => high(i, r.w, s));
      const more = (r.h - all.reduce((a, b) => a + b, 0)) / table.length;
      const ws = widths(r.w);
      if (cols > 1) panel(c, { x: r.x + r.w - ws[cols - 1], y: r.y, w: ws[cols - 1], h: r.h }, 22 * u, colors.card, colors.ink, 3 * u);
      let y = r.y;
      table.forEach((line, i) => {
        const h = all[i] + more;
        if (i) { c.fillStyle = colors.line; c.fillRect(r.x, y - u, r.w, 2 * u); }
        let x = r.x;
        ws.forEach((w, k) => {
          const sign = mark(line[k] ?? "");
          const size = 42 * u * s;
          if (sign) mark2(sign, x + (k ? (w - size) / 2 : 0), y + (h - size) / 2, size, sign === "x" ? colors.soft : colors.ink);
          else { const b = cell(i, k); const bh = b.high(w - 28 * u * s, s); b.draw({ x: x + (k ? 14 * u * s : 0), y: y + (h - bh) / 2, w: w - 28 * u * s, h: bh }, s); }
          x += w;
        });
        y += h;
      });
    } } });
    function mark2(sign: string, x: number, y: number, k: number, color: string) {
      c.strokeStyle = color; c.lineWidth = k * 0.13; c.lineCap = c.lineJoin = "round";
      c.beginPath();
      if (sign === "check") { c.moveTo(x + k * 0.16, y + k * 0.54); c.lineTo(x + k * 0.4, y + k * 0.77); c.lineTo(x + k * 0.86, y + k * 0.27); }
      else { c.moveTo(x + k * 0.24, y + k * 0.24); c.lineTo(x + k * 0.76, y + k * 0.76); c.moveTo(x + k * 0.76, y + k * 0.24); c.lineTo(x + k * 0.24, y + k * 0.76); }
      c.stroke();
    }
  },
};
export const versus: Layout = {
  id: "versus", about: "Two sides beside each other, such as before and after. For two times `### Heading`, each with a list.", like: "before after do dont good bad pros cons old new myth fact",
  needs: { what: "two times `### Heading` with a list below", has: (s) => (s.columns?.length ?? 0) > 1 },
  suits: (s) => ((s.columns?.length ?? 0) > 1 ? 9 : 0),
  example: "## The same bug, twice\n\n### Before\n\n- Somebody writes to support\n- Two teams look for the log\n- It is fixed on Thursday\n\n### After\n\n- An alarm, one minute later\n- The log is in the message\n- Fixed before lunch\n",
  draw(d) {
    const { c, u, colors, sheet, icons, area } = d;
    const two = (sheet.columns ?? []).slice(0, 2);
    const below = ratioOf(area) < 0.72;
    const side = (i: number): Block => {
      const on = i === 1;
      const color = on ? colors.on : colors.text;
      const dd = { ...d, colors: { ...colors, box: undefined } };
      const inside = stack(dd, text(dd, two[i].title, 44, { family: d.look, color, rows: 2 }), 22, rows(dd, two[i].items.map((it) => beside(dd, {
        high: (_, s) => 34 * u * s,
        draw(r, s) {
          const k = 34 * u * s;
          if (it.icon && icons[it.icon]) return icon(c, icons, it.icon, r.x, r.y + 3 * u * s, k, color);
          c.fillStyle = on ? colors.on : colors.soft;
          c.beginPath(); c.arc(r.x + k / 2, r.y + 21 * u * s, 6.5 * u * s, 0, 7); c.fill();
        },
      }, 34, words(dd, it, { title: 32, text: 26, color, soft: on ? colors.on : colors.soft }), 12)), 14, 1));
      return {
        high: (w, s) => inside.high(w - 68 * u * s, s) + 72 * u * s,
        draw(r, s) {
          lift(c, colors.dark, u, () => panel(c, r, 26 * u, on ? colors.accent : colors.card));
          inside.draw({ x: r.x + 34 * u * s, y: r.y + 36 * u * s, w: r.w - 68 * u * s, h: r.h - 72 * u * s }, s);
        },
      };
    };
    if (two.length < 2) return compose(d, {});
    const [a, b] = [side(0), side(1)];
    const gap = 22 * u;
    compose(d, { broad: true, body: below
      ? { grow: 1.25, high: (w, s) => a.high(w, s) + b.high(w, s) + gap, draw(r, s) { const [x, y] = [a.high(r.w, s), b.high(r.w, s)]; const more = (r.h - x - y - gap) / 2; a.draw({ ...r, h: x + more }, s); b.draw({ ...r, y: r.y + x + more + gap, h: y + more }, s); } }
      : { grow: 1.3, high: (w, s) => Math.max(a.high((w - gap) / 2, s), b.high((w - gap) / 2, s)), draw(r, s) { const w = (r.w - gap) / 2; a.draw({ ...r, w }, s); b.draw({ ...r, x: r.x + w + gap, w }, s); } } });
  },
};
