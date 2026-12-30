import { animation } from "../kit";
import { cameraOf, fit, font, media, rising } from "@/lib/draw";

export default animation({
  id: "cover",
  about: "A picture or a video that fills everything, with the heading large on top of it. For a line such as `![What it is](photo.jpg)`, and `@use cover`.",
  like: "full screen photo; background video; background picture; big image; mood; full bleed",
  needs: { what: "a picture or a video, such as `![What it is](photo.jpg)`", has: (s) => !!s.media },
  suits: () => 0,
  draw(o) {
    const { c, page, scene, t } = o;
    c.fillStyle = "#09090b";
    c.fillRect(0, 0, page.w, page.h);
    media(o, { x: 0, y: 0, w: page.w, h: page.h }, cameraOf(scene, t));
    const words = scene.media?.text ?? "";
    if (!scene.title && !words) return;
    // The words stay clear on every picture.
    const foot = page.words.y - page.words.size * 1.8;
    const shade = c.createLinearGradient(0, page.h * 0.3, 0, foot);
    shade.addColorStop(0, "rgb(9 9 11 / 0)");
    shade.addColorStop(1, "rgb(9 9 11 / .82)");
    c.fillStyle = shade;
    c.fillRect(0, 0, page.w, page.h);
    const most = page.w - page.head.x * 2;
    let y = foot;
    if (words) {
      const { lines, px } = fit(c, words, most, 2, page.format === "wide" ? 40 : 42, 26, (p) => font(c, p));
      y -= lines.length * px * 1.35;
      c.fillStyle = "#e4e4e7";
      rising(c, lines, page.head.x, y + px, px * 1.35, t, scene.from + 0.8, { each: 0.035 });
      y -= 16;
    }
    if (!scene.title) return;
    const { lines, px } = fit(c, scene.title, most, 3, page.format === "wide" ? 120 : 104, 48, (p) => font(c, p, "display"));
    c.fillStyle = "#ffffff";
    rising(c, lines, page.head.x, y - (lines.length - 1) * px * 1.04 - px * 0.14, px * 1.04, t, scene.from + 0.25, { each: 0.08 });
  },
});
