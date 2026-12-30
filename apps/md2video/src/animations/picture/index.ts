import { animation } from "../kit";
import { cameraOf, ease, fit, font, heading, lift, media, panel, since, spring, type Rect } from "@/lib/draw";

export default animation({
  id: "picture",
  about: "A picture, a video or a recording of your screen, in a frame below the heading. For a line such as `![What it is](photo.jpg)`. `@show left: …` goes closer to a part of it.",
  like: "photo; image; screenshot; screen recording; demo; own video; clip; show the product",
  needs: { what: "a picture or a video, such as `![What it is](photo.jpg)`", has: (s) => !!s.media },
  suits: (s) => (s.media ? 9 : 0),
  draw(o) {
    const { c, page, colors, scene, t, media: m } = o;
    heading(o);
    const words = scene.media?.text;
    const room: Rect = scene.title ? page.body : { ...page.body, y: page.head.y - 10, h: page.body.h + page.body.y - page.head.y + 10 };
    const below = words ? 64 : 0;
    const ratio = m ? m.w / m.h : 16 / 9;
    const w = Math.min(room.w, (room.h - below) * ratio);
    const h = w / ratio;
    const v = spring(since(t, scene.from + 0.25, 0.8));
    if (v <= 0) return;
    const r = { x: room.x + (room.w - w) / 2, y: room.y + (room.h - below - h) / 2 + (1 - v) * 90, w, h };
    c.save();
    c.globalAlpha = Math.min(1, v * 1.4);
    lift(c, colors.dark, () => panel(c, r, 26, colors.card));
    c.beginPath();
    c.roundRect(r.x, r.y, r.w, r.h, 26);
    c.clip();
    media(o, r, cameraOf(scene, t));
    c.restore();
    if (!words) return;
    c.save();
    c.globalAlpha = ease(since(t, scene.from + 0.8, 0.6));
    c.textAlign = "center";
    c.textBaseline = "middle";
    const { lines } = fit(c, words, room.w, 1, page.format === "wide" ? 30 : 32, 20, (p) => font(c, p));
    c.fillStyle = colors.soft;
    c.fillText(lines[0], room.x + room.w / 2, r.y + h + 40);
    c.restore();
  },
});
