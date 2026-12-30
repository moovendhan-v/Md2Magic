import { animation } from "../kit";
import { ease, fit, font, heading, panel, rising, since, spring } from "@/lib/draw";

export default animation({
  id: "quote",
  about: "What someone said, in large letters, with their name. For lines that begin with `>`. A last line such as `> — Name` is who said it.",
  like: "testimonial; customer feedback; citation; what people say; review",
  needs: { what: "a line that begins with `>`", has: (s) => !!s.quote?.text },
  suits: (s) => (s.quote ? 8 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t } = d;
    heading(d);
    const { text, by } = scene.quote ?? { text: scene.text, by: "" };
    const v = spring(since(t, scene.from + 0.25, 0.8));
    if (v <= 0 || !text) return;
    const size = format === "wide" ? 260 : 220;
    font(c, size * v, "display", 900);
    c.fillStyle = colors.accent;
    c.textAlign = "left";
    c.textBaseline = "top";
    c.fillText("“", body.x - 14, body.y - 10);
    const { lines, px } = fit(c, text, body.w - 20, format === "wide" ? 4 : 8, 84, 38, (p) => font(c, p, "display"));
    const top = body.y + size * 0.55 + (body.h - size * 0.55 - lines.length * px * 1.16 - (by ? 90 : 0)) * 0.4;
    c.fillStyle = colors.text;
    const beat = scene.beats[0];
    const each = beat ? Math.min(0.28, ((beat.to - beat.from) * 0.7) / text.split(" ").length) : 0.08;
    rising(c, lines, body.x, top + px * 0.84, px * 1.16, t, scene.from + 0.5, { each });
    if (!by) return;
    const come = ease(since(t, scene.from + 0.6 + each * text.split(" ").length, 0.6));
    c.globalAlpha = come;
    const y = top + lines.length * px * 1.16 + 50;
    panel(c, { x: body.x, y: y - 4, w: Math.max(8, 64 * come), h: 8 }, 4, colors.accent);
    font(c, 40, "sans", 600);
    c.fillStyle = colors.soft;
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.fillText(by, body.x + 88, y);
    c.globalAlpha = 1;
  },
});
