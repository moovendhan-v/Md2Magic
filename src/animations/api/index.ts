import { animation } from "../kit";
import { clamp, ease, fit, font, heading, lift, panel, since, spring, wide, type Rect } from "@/lib/draw";

const COLORS: Record<string, string> = { GET: "#0284c7", POST: "#059669", PUT: "#b45309", PATCH: "#7c3aed", DELETE: "#dc2626" };
const PIECE = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d[\d.]*)|\b(true|false|null)\b|([^"\d]+|.)/g;

/** The first line, what is sent, and what comes back after an empty line. */
export function callOf(lines: string[]) {
  const gap = lines.findIndex((l, i) => i > 0 && /^\s*(?:HTTP\/[\d.]+\s+)?[1-5]\d\d\b/.test(l));
  const [first = "", ...sent] = (gap < 0 ? lines : lines.slice(0, gap)).filter((l, i) => i === 0 || l.trim());
  const [answer = "", ...back] = gap < 0 ? [] : lines.slice(gap).filter((l) => l.trim());
  const m = /^\s*([A-Z]+)\s+(\S+)/i.exec(first);
  const s = /(\d{3})\s*(.*)$/.exec(answer);
  return { method: (m?.[1] ?? "GET").toUpperCase(), path: m?.[2] ?? first.trim(), sent, status: s?.[1] ?? "", says: s?.[2] ?? "", back };
}

export default animation({
  id: "api",
  about: "A call to an API: what is sent, how it goes to the server, and what it answers. For a code block marked `api`. The first line is the method and the path, then what is sent, an empty line, the status, and the answer.",
  like: "rest endpoint; request and response; http; json; web service; md2api; openapi; curl",
  needs: { what: "a code block marked `api`", has: (s) => !!s.code },
  suits: (s) => (s.code?.language === "api" ? 10 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t } = d;
    heading(d);
    const call = callOf(scene.code?.lines ?? []);
    const color = COLORS[call.method] ?? colors.accent;
    const ok = /^[123]/.test(call.status);
    // The answer comes with the second line of the voice, or after what is sent was read.
    const second = scene.beats[1]?.from ?? scene.from + Math.min(3.4, (scene.to - scene.from) * 0.45);
    const go = scene.from + 0.3;
    const bar = 104;
    const v = spring(since(t, go, 0.8));
    if (v <= 0) return;
    const side = format === "wide";
    const both = !!call.sent.length;
    const gap = side ? 110 : 90;
    const rows = Math.max(3, call.sent.length, call.back.length);
    font(c, 100, "mono", 500);
    const letter = wide(c, "0") / 100;
    const longest = Math.max(18, ...[...call.sent, ...call.back].map((l) => l.length));
    const w = side && both ? (body.w - gap) / 2 : body.w;
    const room = body.h - bar - 40;
    const px = Math.min(36, (w - 88) / longest / letter, ((side || !both ? room : (room - gap) / 2) - 120) / rows / 1.5);
    const high = (n: number) => 72 + 48 + Math.max(2, n) * px * 1.5;
    const h = side && both ? Math.max(high(call.sent.length), high(call.back.length)) : 0;
    const [one, two] = [both ? h || high(call.sent.length) : 0, h || high(call.back.length)];
    const all = bar + 40 + (side && both ? h : one + (both ? gap : 0) + two);
    const top = body.y + (body.h - all) / 2;

    // The method and the path are written.
    const line: Rect = { x: body.x, y: top + (1 - v) * 60, w: body.w, h: bar };
    c.save();
    c.globalAlpha = Math.min(1, v * 1.4);
    lift(c, colors.dark, () => panel(c, line, 24, colors.card, colors.line));
    font(c, 36, "mono", 750);
    c.textBaseline = "middle";
    c.textAlign = "left";
    const chip = wide(c, call.method) + 48;
    panel(c, { x: line.x + 20, y: line.y + 20, w: chip, h: bar - 40 }, 14, color);
    c.fillStyle = "#ffffff";
    c.fillText(call.method, line.x + 44, line.y + bar / 2 + 2);
    const path = fit(c, call.path, line.w - chip - 80, 1, 40, 18, (p) => font(c, p, "mono", 550)).lines[0] ?? "";
    c.fillStyle = colors.text;
    c.fillText(path.slice(0, Math.ceil(path.length * clamp((t - go - 0.3) / 0.7))), line.x + chip + 44, line.y + bar / 2 + 2);
    c.restore();

    const card = (r: Rect, name: string, dot: string, lines: string[], from: number) => {
      const seen = spring(since(t, from, 0.8));
      if (seen <= 0) return;
      c.save();
      c.globalAlpha = Math.min(1, seen * 1.4);
      c.translate(0, (1 - seen) * 60);
      lift(c, true, () => panel(c, r, 24, "#111113", "#27272a"));
      panel(c, { x: r.x + 32, y: r.y + 28, w: 16, h: 16 }, 8, dot);
      c.textAlign = "left";
      c.textBaseline = "middle";
      const title = fit(c, name, r.w - 110, 1, 28, 18, (p) => font(c, p, "sans", 650));
      c.fillStyle = "#fafafa";
      c.fillText(title.lines[0] ?? "", r.x + 64, r.y + 37);
      font(c, px, "mono", 500);
      lines.forEach((text, i) => {
        const part = ease(since(t, from + 0.35 + i * 0.09, 0.4));
        if (part <= 0) return;
        c.globalAlpha = part;
        let x = r.x + 44 - (1 - part) * 14;
        for (const [s, word, colon, number, fixed] of text.matchAll(PIECE)) {
          c.fillStyle = word ? (colon ? "#93c5fd" : "#86efac") : number ? "#fdba74" : fixed ? "#f9a8d4" : "#a1a1aa";
          c.fillText(s, x, r.y + 96 + (i + 0.5) * px * 1.5);
          x += s.length * letter * px;
        }
      });
      c.restore();
    };
    const y = top + bar + 40;
    const a: Rect = { x: body.x, y, w, h: one };
    const b: Rect = side && both ? { x: body.x + w + gap, y, w, h } : { x: body.x, y: y + one + (both ? gap : 0), w, h: two };
    if (both) card(a, "You send", colors.accent, call.sent, go + 0.8);
    if (call.status || call.back.length) card(b, call.status ? `${call.status} ${call.says}`.trim() : "The answer", ok || !call.status ? "#34d399" : "#f87171", call.back, second);
    if (!both) return;
    // A dot runs from what is sent to the answer.
    const run = since(t, second - 0.9, 0.9);
    if (run <= 0) return;
    const e = ease(run);
    const [x1, y1, x2, y2] = side ? [a.x + a.w + 14, a.y + a.h / 2, b.x - 14, b.y + b.h / 2] : [a.x + a.w / 2, a.y + a.h + 14, a.x + a.w / 2, b.y - 14];
    const [mx, my] = [x1 + (x2 - x1) * e, y1 + (y2 - y1) * e];
    c.save();
    c.strokeStyle = c.fillStyle = colors.accent;
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(mx, my);
    c.stroke();
    c.beginPath();
    c.arc(mx, my, 13, 0, Math.PI * 2);
    c.fill();
    c.restore();
  },
});
