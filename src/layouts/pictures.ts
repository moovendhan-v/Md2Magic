import { compose, head, ratioOf } from "../lib/compose.ts";
import { type Block, type Draw, filled, font, lift, panel, place, type Rect } from "../lib/draw.ts";
import type { Layout } from "./kit.ts";

const has = { what: "a picture, such as `![](photo.jpg)`", has: (s: { media?: unknown }) => !!s.media };
type Image = { image: CanvasImageSource; w: number; h: number };
/** All of a picture, in the frame that was chosen. */
function framed({ c, u, look, colors, sheet }: Draw, m: Image, plain = false): Block {
  const frame = plain ? "none" : look.frame;
  const bar = frame === "browser" ? 58 * u : 0;
  const edge = frame === "phone" ? 16 * u : 0;
  return {
    most: 1, least: 0.05,
    high: (w, s) => ((w * s - 2 * edge) * m.h) / m.w + bar + 2 * edge,
    draw(r, s) {
      const w = r.w * s;
      const at = { x: r.x + (r.w - w) / 2, y: r.y, w, h: r.h };
      const radius = (frame === "phone" ? 56 : 20) * u;
      lift(c, colors.dark, u, () => panel(c, at, radius, frame === "phone" ? "#18181b" : colors.dark ? "#27272a" : "#e4e4e7"));
      const inside: Rect = { x: at.x + edge, y: at.y + bar + edge, w: at.w - 2 * edge, h: at.h - bar - 2 * edge };
      if (bar) {
        ["#f87171", "#fbbf24", "#34d399"].forEach((color, i) => panel(c, { x: at.x + (24 + i * 28) * u, y: at.y + 21 * u, w: 16 * u, h: 16 * u }, 8 * u, color));
        const field = { x: at.x + 126 * u, y: at.y + 12 * u, w: at.w - 146 * u, h: 34 * u };
        panel(c, field, 10 * u, colors.dark ? "#18181b" : "#ffffff");
        // What the picture is called can be the address of the page.
        if (/^[\w.-]+\.\w{2,}(\/\S*)?$/.test(sheet.media?.text ?? "")) { font(c, 19 * u); c.fillStyle = colors.dark ? "#a1a1aa" : "#52525b"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(sheet.media!.text, field.x + 16 * u, field.y + 23.5 * u); }
        c.save();
        c.beginPath();
        c.roundRect(at.x, at.y + bar, at.w, at.h - bar, [0, 0, radius, radius]);
        c.clip();
        filled(c, m, inside);
        c.restore();
      } else filled(c, m, inside, frame === "phone" ? radius - edge : radius);
    },
  };
}
export const picture: Layout = {
  id: "picture", about: "All of a picture, with the heading beside or above it. `@frame browser` or `@frame phone` puts a screenshot into a frame.", like: "screenshot photo image product browser phone mockup",
  needs: has,
  suits: (s) => (s.media ? 8 : 0),
  example: "## Dark mode is **here**\n\n@frame browser\n\n![example.com/settings](/samples/screen.svg)\n",
  draw(d) {
    const m = d.sheet.media && d.media.get(d.sheet.media.src);
    compose(d, m ? { body: framed(d, m), broad: m.w / m.h > 2.2 } : {});
  },
};
export const side: Layout = {
  id: "side", about: "A picture that fills one half up to the edge, and the words in the other. For a thumbnail with a person. Choose it with `@use side`.", like: "split half portrait person thumbnail speaker",
  needs: has, suits: () => 0,
  example: "# I read **100** outage reports\n\n@use side\n\n![](/samples/hills.svg)\n",
  draw(d) {
    const { c, size: { w, h, top = 0 }, area, u } = d;
    const m = d.sheet.media && d.media.get(d.sheet.media.src);
    if (!m) return compose(d, {});
    const flat = w / h > 1.15;
    const words = { ...area };
    if (flat) {
      filled(c, m, { x: w * 0.55, y: 0, w: w * 0.45, h });
      words.w = w * 0.55 - area.x - 48 * u;
    } else {
      const high = h * 0.46;
      filled(c, m, { x: 0, y: 0, w, h: high });
      words.y = high + 56 * u;
      words.h = area.y + area.h - words.y;
      void top;
    }
    const b = head(d, 150);
    if (b) place(b, words, 1.25);
  },
};
export const cover: Layout = {
  id: "cover", about: "A picture behind everything, with the heading on it. Choose it with `@use cover`.", like: "background photo full bleed hero",
  needs: has, suits: () => 0, cover: true,
  example: "# Slow is **smooth**\n\n@use cover\n\n![](/samples/hills.svg)\n\nWhy we take one week without new features\n",
  draw(d) {
    const { c, size: { w, h }, area } = d;
    const m = d.sheet.media && d.media.get(d.sheet.media.src);
    if (m) {
      filled(c, m, { x: 0, y: 0, w, h });
      const g = c.createLinearGradient(0, 0, 0, h);
      [[0, 0.12], [0.35, 0.3], [0.7, 0.78], [1, 0.92]].forEach(([at, a]) => g.addColorStop(at, `rgb(9 9 11 / ${a})`));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    const b = head(d, 140);
    if (!b) return;
    // The words stand at the lower edge, where the picture is dark.
    const box = ratioOf(area) > 1.4 ? { ...area, w: area.w * 0.78 } : area;
    let s = 1.25;
    while (s > 0.3 && b.high(box.w, s) > box.h * 0.62) s *= 0.97;
    const high = b.high(box.w, s);
    b.draw({ ...box, x: d.look.align === "center" ? area.x + (area.w - box.w) / 2 : box.x, y: area.y + area.h - high, h: high }, s);
  },
};
export const diagram: Layout = {
  id: "diagram", about: "A cloud architecture, a flowchart, a sequence or database tables, drawn by md2arch. For a code block marked `md2arch`.", like: "architecture flowchart system sequence erd aws cloud workflow",
  needs: { what: "a code block marked `md2arch`", has: (s) => s.block?.app === "arch" },
  suits: (s) => (s.block?.app === "arch" ? 9 : 0),
  example: "## What happens when you press buy\n\n```md2arch\ndiagram architecture\ndirection right\n\nuser \"Customer\" [icon: users]\ngate \"API Gateway\" [icon: aws-api-gateway]\napp \"Orders\" [icon: aws-lambda]\ndb \"Order table\" [icon: aws-dynamodb]\n\n1. user -> gate : Buys\n2. gate -> app\n3. app -> db : Saves\n```\n",
  draw(d) {
    const { drawn, c, u, colors, area, sheet } = d;
    if (!drawn) return compose(d, {});
    // On its own ground, so that its colours are right on every background.
    const pad = 30;
    const body: Block = {
      most: 1, least: 0.05, high: (w, s) => ((w * s - 2 * pad * u) * drawn.h) / drawn.w + 2 * pad * u,
      draw(r, s) {
        const w = r.w * s;
        const at = { x: r.x + (r.w - w) / 2, y: r.y, w, h: r.h };
        if (drawn.ground && drawn.ground !== colors.ground) panel(c, at, 24 * u, drawn.ground, colors.line, 2 * u);
        const p = drawn.ground !== colors.ground ? pad * u : pad * u * 0.3;
        c.drawImage(drawn.image, at.x + p, at.y + p, at.w - 2 * p, ((at.w - 2 * p) * drawn.h) / drawn.w);
      },
    };
    const shape = drawn.w / drawn.h;
    // A flat diagram uses the whole width, and a high one stands beside the heading.
    compose(d, { body, broad: shape > ratioOf(area) * 0.62 || !sheet.title });
  },
};
export const slide: Layout = {
  id: "slide", about: "A slide of md2slides. For a code block marked `md2slides`. Without a heading of its own it fills the image if the shape is the same.", like: "deck presentation powerpoint md2slides",
  needs: { what: "a code block marked `md2slides`", has: (s) => s.block?.app === "slides" },
  suits: (s) => (s.block?.app === "slides" ? 9 : 0),
  example: "```md2slides\n# What changed this month\n\n:::stats style=boxed\n- 3 | Steps to begin\n- 1 | File for everything\n- 0 | Servers to pay\n:::\n```\n",
  draw(d) {
    const { drawn, c, size: { w, h } } = d;
    if (!drawn) return compose(d, {});
    if (!d.sheet.title && Math.abs(w / h - drawn.w / drawn.h) < 0.03) return void c.drawImage(drawn.image, 0, 0, w, h);
    compose(d, { body: framed(d, drawn, true), broad: true });
  },
};
