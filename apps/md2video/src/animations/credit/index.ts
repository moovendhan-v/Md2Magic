import { animation } from "../kit";
import { ease, font, mix, panel, since, spring } from "@/lib/draw";

export default animation({
  id: "credit",
  about: "What made the video. It comes by itself at the end, unless the file says `credit: false`.",
  suits: (s) => (s.credit ? 10 : 0),
  draw({ c, page: { w, h }, scene, t, colors }) {
    c.fillStyle = "#09090b";
    c.fillRect(0, 0, w, h);
    const v = spring(since(t, scene.from + 0.3, 0.9));
    if (v <= 0) return;
    const r = 78 * mix(0.6, 1, v);
    const y = h / 2 - 110;
    c.globalAlpha = Math.min(1, v * 1.5);
    panel(c, { x: w / 2 - r, y: y - r, w: r * 2, h: r * 2 }, r * 0.44, colors.accent);
    c.fillStyle = colors.on;
    c.strokeStyle = colors.on;
    c.lineWidth = r * 0.16;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(w / 2 - r * 0.26, y - r * 0.4);
    c.lineTo(w / 2 + r * 0.42, y);
    c.lineTo(w / 2 - r * 0.26, y + r * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.globalAlpha = ease(since(t, scene.from + 0.6, 0.6));
    c.fillStyle = "#fafafa";
    font(c, 72, "display");
    c.fillText("Made with md2video", w / 2, h / 2 + 66);
    font(c, 34);
    c.fillStyle = "#a1a1aa";
    c.fillText("From one Markdown file, in the browser", w / 2, h / 2 + 128);
    c.globalAlpha = 1;
  },
});
