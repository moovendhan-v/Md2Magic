import { animationFor } from "@/animations";
import { colorsOf, ease, font, PAGES, panel, since, wide, type Ctx, type Draw } from "./draw.ts";
import type { Drawn } from "./ask.ts";
import type { Media, Moving } from "./media.ts";
import type { Icons } from "./icons.ts";
import { COME, sceneAt, subtitleAt, type Timed } from "./time.ts";

export interface Ready { timed: Timed; icons: Icons; drawn: Map<number, Drawn>; media?: Map<string, Media>; /** Without it, a video is a few small pictures. */ moving?: Moving }

/** One picture of the film. The same moment always gives the same picture. */
export function paint(c: Ctx, { timed, icons, drawn, media, moving }: Ready, t: number, subtitles = true) {
  const { settings } = timed.film;
  const page = PAGES[settings.format];
  const colors = colorsOf(settings);
  const one = (i: number, at: number) => {
    const scene = timed.scenes[i];
    const a = animationFor(scene, settings.version);
    c.fillStyle = a.ground === "accent" ? colors.accent : colors.ground;
    c.fillRect(0, 0, page.w, page.h);
    const d: Draw = { c, page, colors, scene, t: at, icons, drawn: drawn.get(scene.id), settings, media: scene.media && media?.get(scene.media.src), all: media, moving };
    c.save();
    a.draw(d);
    c.restore();
    c.globalAlpha = 1;
  };
  const i = sceneAt(timed, t);
  const scene = timed.scenes[i];
  if (!scene) {
    c.fillStyle = colors.ground;
    c.fillRect(0, 0, page.w, page.h);
    return;
  }
  const v = ease(since(t, scene.from, COME));
  if (i > 0 && v < 1) {
    // The next scene comes up over the one before it, like a sheet.
    c.save();
    c.translate(0, -v * page.h * 0.18);
    one(i - 1, scene.from);
    c.restore();
    c.save();
    c.beginPath();
    c.roundRect(0, (1 - v) * page.h, page.w, page.h + 80, 64 * (1 - v));
    c.clip();
    c.translate(0, (1 - v) * page.h);
    one(i, t);
    c.restore();
  } else one(i, t);
  const said = subtitles ? subtitleAt(scene, t, page.words.most) : null;
  if (!said) return;
  const { size, y } = page.words;
  font(c, size, "sans", 600);
  const space = wide(c, " ");
  const each = said.words.map((w) => wide(c, w));
  const w = each.reduce((a, b) => a + b, 0) + space * (each.length - 1);
  panel(c, { x: page.w / 2 - w / 2 - size * 0.7, y: y - size * 0.92, w: w + size * 1.4, h: size * 1.84 }, size * 0.42, "rgb(9 9 11 / .88)");
  c.textAlign = "left";
  c.textBaseline = "middle";
  let x = page.w / 2 - w / 2;
  said.words.forEach((word, k) => {
    c.fillStyle = k < said.said ? "#fafafa" : "#8b8b94";
    c.fillText(word, x, y + size * 0.04);
    x += each[k] + space;
  });
}

/** The fonts of the pictures, which a browser only loads once something is written with them. */
export const fontsReady = () => Promise.all(["800 60px 'Archivo Variable'", "900 60px 'Archivo Variable'", "500 30px 'Geist Variable'", "600 30px 'Geist Variable'", "500 30px 'Geist Mono Variable'"].map((f) => document.fonts.load(f)));
