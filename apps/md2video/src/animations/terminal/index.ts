import { animation } from "../kit";
import { clamp, fit, font, heading, lift, panel, since, spring, wide } from "@/lib/draw";

export default animation({
  id: "terminal",
  about: "A terminal in which commands are typed and then answer. For a code block marked `console`, `bash` or `sh`. Lines that begin with `$ ` are typed, the others are the answer.",
  like: "command line; shell; install a package; how to start; cli demo",
  needs: { what: "a code block marked `console`", has: (s) => !!s.code },
  suits: (s) => (s.code && /^(?:console|bash|sh|shell|zsh|terminal)$/.test(s.code.language) ? 9 : 0),
  draw(d) {
    const { c, page: { body }, colors, scene, t } = d;
    heading(d);
    const code = scene.code;
    const v = spring(since(t, scene.from + 0.3, 0.8));
    if (v <= 0 || !code) return;
    const lines = code.lines.some((l) => /^\$ /.test(l)) ? code.lines : code.lines.map((l) => (l.trim() && !/^#/.test(l) ? `$ ${l}` : l));
    font(c, 100, "mono", 500);
    const letter = wide(c, "0") / 100;
    const px = Math.min(44, (body.h - 150) / Math.max(4, lines.length) / 1.6, (body.w - 100) / Math.max(24, ...lines.map((l) => l.length + 1)) / letter);
    const h = 64 + 90 + lines.length * px * 1.6;
    const r = { x: body.x, y: body.y + (body.h - h) / 2 + (1 - v) * 90, w: body.w, h };
    c.save();
    c.globalAlpha = Math.min(1, v * 1.4);
    lift(c, true, () => panel(c, r, 24, "#0c0c0e", "#27272a"));
    ["#f87171", "#fbbf24", "#34d399"].forEach((color, i) => panel(c, { x: r.x + 32 + i * 30, y: r.y + 25, w: 16, h: 16 }, 8, color));
    const name = fit(c, code.name || "Terminal", r.w - 300, 1, 24, 18, (p) => font(c, p, "mono", 500));
    c.fillStyle = "#a1a1aa";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(name.lines[0], r.x + r.w / 2, r.y + 34);
    c.globalAlpha = 1;
    // All of it is there well before the scene ends.
    const typed = lines.map((l) => (/^\$ /.test(l) ? 0.45 + (l.length - 2) * 0.045 : 0.16));
    const pace = Math.min(1, (scene.to - scene.from - 1.8) / typed.reduce((a, b) => a + b, 0));
    let at = scene.from + 0.9;
    c.textAlign = "left";
    lines.forEach((line, i) => {
      const y = r.y + 64 + 45 + (i + 0.5) * px * 1.6;
      const long = typed[i] * pace;
      const part = clamp((t - at) / long);
      const begun = t >= at;
      at += long;
      if (!begun) return;
      font(c, px, "mono", 500);
      const cmd = /^\$ /.test(line);
      const x = r.x + 50;
      if (cmd) {
        c.fillStyle = colors.accent;
        c.fillText("$", x, y);
        const text = line.slice(2);
        const shown = text.slice(0, Math.ceil(text.length * clamp(part * 1.25)));
        c.fillStyle = "#fafafa";
        c.fillText(shown, x + letter * px * 2, y);
        if (part < 1 || i === lines.length - 1) c.fillRect(x + letter * px * (2 + shown.length) + 3, y - px * 0.55, letter * px * 0.85, px * 1.1);
      } else {
        c.fillStyle = /^(?:✓|✔|ok\b|done|success)/i.test(line.trim()) ? "#86efac" : /^(?:✗|error|fail)/i.test(line.trim()) ? "#fca5a5" : /^#/.test(line) ? "#71717a" : "#a1a1aa";
        c.fillText(line, x, y);
      }
    });
    c.restore();
  },
});
