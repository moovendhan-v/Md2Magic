import { animation } from "../kit";
import { ease, fit, font, since, spring } from "@/lib/draw";

export default animation({
  id: "punch",
  about: "A sentence in which a few words at a time fill the whole picture. For the first seconds, or the one thing to remember. Choose it with `@use punch`, and keep the text under twelve words.",
  like: "hook; opening; big words; kinetic typography; statement; attention",
  needs: { what: "a line of text", has: (s) => !!(s.text || s.title) },
  suits: () => 0,
  ground: "accent",
  draw({ c, page, colors, scene, t }) {
    // Up to three words, or until a comma or a full stop.
    const parts: string[] = [];
    let part = "";
    for (const w of (scene.text || scene.title).split(" ")) {
      part += (part ? " " : "") + w;
      if (/[,.!?:]$/.test(w) || part.split(" ").length === 3) {
        parts.push(part);
        part = "";
      }
    }
    if (part) parts.push(part);
    if (!parts.length) return;
    const beat = scene.beats[0];
    const from = beat ? beat.from : scene.from + 0.4;
    const long = beat ? beat.to - beat.from : scene.to - scene.from - 1;
    const letters = parts.join("").length;
    let at = from;
    const starts = parts.map((p) => {
      const now = at;
      at += (long * p.length) / letters;
      return now;
    });
    const i = Math.max(0, starts.findLastIndex((s) => s <= t));
    const most = page.w - page.head.x * 2;
    const v = spring(since(t, starts[i], 0.5));
    if (v <= 0) return;
    const { lines, px } = fit(c, parts[i].replace(/[,.:]$/, ""), most, page.format === "wide" ? 2 : 3, page.format === "wide" ? 300 : 230, 70, (p) => font(c, p, "display", 900));
    c.save();
    c.translate(page.w / 2, page.h / 2 - 20);
    // It keeps growing a little, so that nothing stands still.
    const s = (0.7 + 0.3 * v) * (1 + 0.04 * ease(since(t, starts[i], 3)));
    c.scale(s, s);
    c.globalAlpha = Math.min(1, v * 2);
    c.fillStyle = colors.on;
    c.textAlign = "center";
    c.textBaseline = "middle";
    lines.forEach((l, k) => c.fillText(l, 0, (k - (lines.length - 1) / 2) * px * 0.98));
    c.restore();
  },
});
