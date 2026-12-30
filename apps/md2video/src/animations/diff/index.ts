import { animation } from "../kit";
import { clamp, ease, font, heading, lift, mix, panel, since, spring, wide } from "@/lib/draw";

export default animation({
  id: "diff",
  about: "A change in code: first the old lines go, then the new ones come. For a code block marked `diff`, with `-` and `+` in front of the lines.",
  like: "code change; refactoring; fix a bug; pull request; what changed; before and after in code",
  needs: { what: "a code block marked `diff`", has: (s) => s.code?.language === "diff" },
  suits: (s) => (s.code?.language === "diff" ? 9 : 0),
  draw(d) {
    const { c, page: { body }, scene, t } = d;
    heading(d);
    const code = scene.code;
    const come = spring(since(t, scene.from + 0.3, 0.8));
    if (come <= 0 || !code) return;
    const lines = code.lines.map((l) => l.replace(/\t/g, "  "));
    font(c, 100, "mono", 500);
    const letter = wide(c, "0") / 100;
    const px = Math.min(40, (body.h - 150) / lines.length / 1.6, (body.w - 110) / Math.max(24, ...lines.map((l) => l.length)) / letter);
    const step = px * 1.6;
    // Old lines are there at first, and new ones make room for themselves.
    const long = scene.to - scene.from;
    const gone = scene.from + Math.max(1.6, long * 0.3);
    const born = scene.from + Math.max(2.4, long * 0.48);
    const plus = lines.filter((l) => l.startsWith("+"));
    const h = 64 + 80 + lines.length * step;
    const r = { x: body.x, y: body.y + (body.h - h) / 2 + (1 - come) * 90, w: body.w, h };
    c.save();
    c.globalAlpha = Math.min(1, come * 1.4);
    lift(c, true, () => panel(c, r, 24, "#111113", "#27272a"));
    ["#f87171", "#fbbf24", "#34d399"].forEach((color, i) => panel(c, { x: r.x + 32 + i * 30, y: r.y + 25, w: 16, h: 16 }, 8, color));
    font(c, 24, "mono", 500);
    c.fillStyle = "#a1a1aa";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(code.name || "What changed", r.x + 136, r.y + 34);
    let y = r.y + 64 + 40;
    lines.forEach((line) => {
      const added = line.startsWith("+");
      const old = line.startsWith("-");
      const v = added ? ease(since(t, born + plus.indexOf(line) * 0.3, 0.6)) : 1;
      const out = old ? ease(since(t, gone, 0.6)) : 0;
      if (v > 0) {
        c.globalAlpha = v * mix(1, 0.6, out);
        if (added || out > 0) {
          const g = c.globalAlpha;
          c.globalAlpha = g * (added ? 1 : out);
          c.fillStyle = added ? "rgb(34 197 94 / .2)" : "rgb(239 68 68 / .2)";
          c.fillRect(r.x + 1, y, r.w - 2, step);
          c.globalAlpha = g;
        }
        font(c, px, "mono", 500);
        c.fillStyle = added ? "#bbf7d0" : out > 0.5 ? "#fecaca" : "#e4e4e7";
        const text = line.slice(1);
        const shown = added ? text.slice(0, Math.ceil(text.length * clamp(v * 1.1))) : text;
        if (added || out > 0.5) c.fillText(line[0], r.x + 40, y + step / 2);
        c.fillText(shown, r.x + 40 + letter * px * 2, y + step / 2);
        if (out > 0) c.fillRect(r.x + 40 + letter * px * 2, y + step / 2, letter * px * text.trimEnd().length * out, Math.max(2, px * 0.07));
      }
      y += step * v;
    });
    c.restore();
  },
});
