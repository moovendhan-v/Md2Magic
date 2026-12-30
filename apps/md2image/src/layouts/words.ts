import { compose, head } from "../lib/compose.ts";
import { type Block, font, lift, marked, panel, place, stack, text, wide } from "../lib/draw.ts";
import type { Layout } from "./kit.ts";

export const title: Layout = {
  id: "title", about: "A large heading, with a line of text and a button if there are any. For a cover, an announcement or a thumbnail.", like: "headline announcement cover hook thumbnail launch",
  suits: () => 1,
  example: "# Your code review is **too slow**\n\n@label Engineering\n\nThree changes that gave our team its afternoons back\n",
  draw: (d) => compose(d, {}),
};
export const punch: Layout = {
  id: "punch", about: "A few words that fill everything, on your colour. Choose it with `@use punch`.", like: "bold statement shout big text hook loud",
  needs: { what: "a heading or a sentence", has: (s) => !!(s.title || s.text) },
  suits: () => 0, ground: "field",
  example: "# Delete the **meeting**\n\n@use punch\n",
  draw(d) { const h = head(d, 260, { rows: 6 }); if (h) place(h, d.area, 1.3); },
};
export const quote: Layout = {
  id: "quote", about: "What somebody said. For lines that begin with `>`. A last line such as `> — Name` is who said it.", like: "testimonial saying customer words citation",
  needs: { what: "a quote, with lines that begin with `>`", has: (s) => !!s.quote },
  suits: (s) => (s.quote ? 8 : 0),
  example: "> The best documentation is the one that somebody reads.\n>\n> — A colleague, on a Monday\n",
  draw(d) {
    const { sheet: { quote: q }, look, colors, c, u } = d;
    if (!q) return compose(d, {});
    const { align } = look;
    const mark: Block = {
      high: (_, s) => 84 * u * s,
      draw(r, s) {
        c.fillStyle = colors.ink;
        const k = 84 * u * s;
        const x = align === "center" ? r.x + (r.w - k * 1.1) / 2 : r.x;
        for (const o of [0, k * 0.6]) {
          c.beginPath();
          c.arc(x + o + k * 0.24, r.y + k * 0.58, k * 0.22, 0, 7);
          c.fill();
          c.beginPath();
          c.moveTo(x + o + k * 0.02, r.y + k * 0.58);
          c.bezierCurveTo(x + o + k * 0.02, r.y + k * 0.24, x + o + k * 0.18, r.y + k * 0.06, x + o + k * 0.44, r.y);
          c.lineTo(x + o + k * 0.48, r.y + k * 0.1);
          c.bezierCurveTo(x + o + k * 0.32, r.y + k * 0.18, x + o + k * 0.24, r.y + k * 0.3, x + o + k * 0.24, r.y + k * 0.44);
          c.closePath();
          c.fill();
        }
      },
    };
    const body = stack(d, mark, 34, marked(d, "quote", text(d, q.text, 84, { family: look, color: colors.text, align, rows: 8 })), q.by && 34, q.by && marked(d, "by", text(d, q.by, 32, { color: colors.soft, align })));
    if (d.sheet.title) compose(d, { body: { ...body, most: 0.9 } });
    else place(body, d.area, 1.3);
  },
};
export const post: Layout = {
  id: "post", about: "Your words on a card, as if posted, with your name and logo. For a thought or a tip. Choose it with `@use post`.", like: "tweet social card screenshot thought tip note",
  needs: { what: "some text", has: (s) => !!(s.title || s.text) },
  suits: () => 0, ground: "field",
  example: "@use post\n\nYou don't need a new framework.\nYou need to delete half of the old code.\n",
  draw(d) {
    const { sheet, colors, c, u, look, area, media } = d;
    // The card has the other look than what lies behind it.
    const dark = look.theme === "dark";
    const [ground, ink, soft] = dark ? ["#09090b", "#fafafa", "#a1a1aa"] : ["#ffffff", "#09090b", "#52525b"];
    const said = { ...d, colors: { ...colors, box: undefined, ink: dark ? "#fafafa" : "#09090b" } };
    const logo = media.get(look.logo);
    const name: Block | undefined = look.brand || look.handle ? {
      high: (w, s) => { font(c, 32 * u * s, "sans", 650); return wide(c, look.brand) + 94 * u * s > w ? Infinity : 76 * u * s; },
      draw(r, s) {
        const k = 76 * u * s;
        if (logo) { c.save(); c.beginPath(); c.arc(r.x + k / 2, r.y + k / 2, k / 2, 0, 7); c.clip(); c.drawImage(logo.image, r.x, r.y, k, k); c.restore(); }
        else {
          panel(c, { x: r.x, y: r.y, w: k, h: k }, k, look.accent);
          font(c, 36 * u * s, "sans", 650);
          c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "alphabetic";
          c.fillText((look.brand || look.handle).replace("@", "")[0]?.toUpperCase() ?? "", r.x + k / 2, r.y + k / 2 + 36 * u * s * 0.36);
        }
        c.textAlign = "left"; c.textBaseline = "alphabetic";
        font(c, 32 * u * s, "sans", 650);
        c.fillStyle = ink;
        c.fillText(look.brand || look.handle, r.x + k + 18 * u * s, r.y + k * (look.brand && look.handle ? 0.42 : 0.65));
        if (look.brand && look.handle) { font(c, 27 * u * s); c.fillStyle = soft; c.fillText(look.handle, r.x + k + 18 * u * s, r.y + k * 0.86); }
      },
    } : undefined;
    const inner = stack(said, name, 34, sheet.rich && marked(d, "title", text(said, sheet.rich, 58, { color: ink, weight: 600, lead: 1.26, even: true })), 20, sheet.text && marked(d, "text", text(said, sheet.text, sheet.title ? 36 : 54, { color: sheet.title ? soft : ink, weight: 500, lead: 1.36, even: true })));
    const pad = 64;
    place({
      high: (w, s) => inner.high(w - 2 * pad * u * s, s) + 2 * pad * u * s,
      draw(r, s) {
        lift(c, true, u, () => panel(c, r, 34 * u, ground));
        const p = pad * u * s;
        inner.draw({ x: r.x + p, y: r.y + p, w: r.w - 2 * p, h: r.h - 2 * p }, s);
      },
    }, area);
  },
};
