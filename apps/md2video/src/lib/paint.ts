import { animationFor } from "@/animations";
import { colorsOf, font, PAGES, panel, since, wide, type Ctx, type Draw } from "./draw.ts";
import type { Drawn } from "./ask.ts";
import type { Media, Moving } from "./media.ts";
import type { Icons } from "./icons.ts";
import { ENTERS, viewAt } from "./extras.ts";
import { adjust, drawExtra, look, transition } from "./layers.ts";
import { goesOn, sceneAt, subtitleAt, type Timed } from "./time.ts";

export interface Ready { timed: Timed; icons: Icons; drawn: Map<number, Drawn>; media?: Map<string, Media>; /** Without it, a video is a few small pictures. */ moving?: Moving }

/** One picture of the film. The same moment always gives the same picture. */
export function paint(c: Ctx, { timed, icons, drawn, media, moving }: Ready, t: number, subtitles = true) {
  const { settings } = timed.film;
  const page = PAGES[settings.format];
  const colors = colorsOf(settings);
  const one = (c: Ctx, i: number, at: number) => {
    let scene = timed.scenes[i];
    // What moved in with the part before is there already.
    if (goesOn(timed.scenes, i)) scene = { ...scene, from: scene.from - 1.5, media: { ...scene.media!, at: scene.media!.at - 1.1 } };
    const a = animationFor(scene, settings.version);
    c.fillStyle = a.ground === "accent" ? colors.accent : colors.ground;
    c.fillRect(0, 0, page.w, page.h);
    const view = scene.camera && viewAt(scene.camera, (at - timed.scenes[i].from) / (scene.to - timed.scenes[i].from));
    const inside = !!scene.media && ["picture", "cover"].includes(a.id);
    const d: Draw = { view: inside ? view : undefined, c, page, colors, scene, t: at, icons, drawn: drawn.get(scene.id), settings, media: scene.media && media?.get(scene.media.src), all: media, moving };
    c.save();
    if (view && !inside) look(c, page, view);
    a.draw(d);
    c.restore();
    c.globalAlpha = 1;
    if (scene.adjust) adjust(c, page, scene.adjust);
    scene.extras?.forEach((e, n) => drawExtra(c, e, at - timed.scenes[i].from, { page, media, colors, icons, moving, scene: `${scene.id} ${n}` }));
  };
  const i = sceneAt(timed, t);
  const scene = timed.scenes[i];
  if (!scene) {
    c.fillStyle = colors.ground;
    c.fillRect(0, 0, page.w, page.h);
    return;
  }
  const { name, seconds = ENTERS } = scene.enter ?? { name: settings.transition };
  const v = i > 0 ? since(t, scene.from, Math.min(seconds, (scene.to - scene.from) * 0.6)) : 1;
  if (v < 1) transition(c, page, name, v, (o) => one(o, i - 1, scene.from), (o) => one(o, i, t), "#000000");
  else one(c, i, t);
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
