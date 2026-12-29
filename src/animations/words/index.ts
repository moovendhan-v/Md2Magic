import { animation } from "../kit";
import { fit, font, heading, panel, rising, since, spring } from "@/lib/draw";

export default animation({
  id: "words",
  about: "One thought in large words. For a scene with only a sentence, or only a heading.",
  like: "sentence; statement; message; takeaway; summary; conclusion",
  suits: () => 1,
  draw(d) {
    const { c, page, colors, scene, t } = d;
    const text = scene.text || scene.title;
    if (scene.text) heading(d);
    const { body } = page;
    const { lines, px } = fit(c, text, body.w - 60, page.format === "wide" ? 4 : 8, page.format === "wide" ? 108 : 92, 40, (p) => font(c, p, "display"));
    const step = px * 1.1;
    const high = lines.length * step;
    const top = body.y + (body.h - high) / 2;
    const v = spring(since(t, scene.from + 0.25, 0.8));
    if (v > 0) panel(c, { x: body.x, y: top + (high * (1 - v)) / 2, w: 14, h: Math.max(1, high * v) }, 7, colors.accent);
    c.fillStyle = colors.text;
    const beat = scene.beats[0];
    // About as fast as the voice.
    const each = beat ? Math.min(0.28, ((beat.to - beat.from) * 0.7) / text.split(" ").length) : 0.09;
    rising(c, lines, body.x + 60, top + px * 0.84, step, t, scene.from + 0.4, { each });
  },
});
