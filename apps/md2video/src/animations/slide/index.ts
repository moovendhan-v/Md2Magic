import { animation } from "../kit";
import { both, clamp, ease, filled, heading, lift, mix, panel, since, spring, type Rect } from "@/lib/draw";
import { reveals } from "@/lib/time";

export default animation({
  id: "slide",
  about: "A slide of md2slides whose blocks come one after the other. `@show 2: …` goes in on the second block. For a block marked `md2slides`, with one slide.",
  like: "presentation; md2slides; deck; powerpoint; page of a presentation",
  needs: { what: "a block marked `md2slides`", has: (s) => s.block?.app === "slides" },
  suits: (s) => (s.block?.app === "slides" ? 9 : 0),
  draw(o) {
    const { c, page, colors, scene, t, drawn: d } = o;
    heading(o);
    // Without a heading, the slide has its place too.
    const room: Rect = scene.title ? page.body : { ...page.body, y: page.head.y - 10, h: page.body.h + page.body.y - page.head.y + 10 };
    const ratio = d?.app === "slides" ? d.width / d.height : 16 / 9;
    const w = Math.min(room.w, (room.h - 44) * ratio + 44);
    const h = (w - 44) / ratio + 44;
    const v = spring(since(t, scene.from + 0.25, 0.8));
    if (v <= 0) return;
    const outer = { x: room.x + (room.w - w) / 2, y: room.y + (room.h - h) / 2 + (1 - v) * 90, w, h };
    const inner = { x: outer.x + 22, y: outer.y + 22, w: w - 44, h: h - 44 };
    c.save();
    c.globalAlpha = Math.min(1, v * 1.4);
    lift(c, colors.dark, () => panel(c, outer, 34, colors.accent));
    panel(c, inner, 18, colors.card);
    c.beginPath();
    c.roundRect(inner.x, inner.y, inner.w, inner.h, 18);
    c.clip();
    if (d?.app === "slides") {
      let camera = { x: d.width / 2, y: d.height / 2, z: 1 + 0.03 * clamp((t - scene.from) / (scene.to - scene.from)) };
      for (const b of scene.beats) {
        if (t < b.from - 0.1) break;
        const at = d.blocks[Number(b.show?.[0]) - 1];
        const to = at ? { x: at.x + at.w / 2, y: at.y + at.h / 2, z: Math.min(2, (d.width / at.w) * 0.88, (d.height / at.h) * 0.88) } : { ...camera, x: d.width / 2, y: d.height / 2, z: 1.03 };
        if (at && to.z < 1) to.z = 1;
        const m = both(t - b.from + 0.1);
        camera = { x: mix(camera.x, to.x, m), y: mix(camera.y, to.y, m), z: mix(camera.z, to.z, m) };
      }
      // Nothing beside the slide comes into the picture.
      const half = { x: d.width / 2 / camera.z, y: d.height / 2 / camera.z };
      camera.x = Math.min(d.width - half.x, Math.max(half.x, camera.x));
      camera.y = Math.min(d.height - half.y, Math.max(half.y, camera.y));
      const scale = inner.w / d.width;
      c.translate(inner.x + inner.w / 2, inner.y + inner.h / 2);
      c.scale(scale * camera.z, scale * camera.z);
      c.translate(-camera.x, -camera.y);
      c.drawImage(d.empty, 0, 0, d.width, d.height);
      const base = c.globalAlpha;
      // A video plays where its picture is: below the blocks, or as a part of one.
      const play = (block: number, alpha: number) => d.clips?.forEach((r) => {
        const m = o.all?.get(r.src);
        if (r.block !== block || !m) return;
        c.save();
        c.globalAlpha = base * alpha;
        c.beginPath();
        c.roundRect(r.x, r.y, r.w, r.h, r.radius);
        c.clip();
        filled(o, m, r, undefined, r.at);
        c.restore();
      });
      play(-1, 1);
      const sharp = d.full.width / d.width;
      const at = reveals(scene, d.blocks.map(() => ""));
      d.blocks.forEach((b, i) => {
        const seen = ease(since(t, at[i], 0.7));
        const r = { x: Math.max(0, b.x - 6), y: Math.max(0, b.y - 6), w: b.w + 12, h: b.h + 12 };
        r.w = Math.min(r.w, d.width - r.x);
        r.h = Math.min(r.h, d.height - r.y);
        if (seen <= 0 || r.w <= 0 || r.h <= 0) return;
        c.globalAlpha = base * seen;
        c.drawImage(d.full, r.x * sharp, r.y * sharp, r.w * sharp, r.h * sharp, r.x, r.y, r.w, r.h);
        play(i, seen);
      });
      c.globalAlpha = base;
    }
    c.restore();
  },
});
