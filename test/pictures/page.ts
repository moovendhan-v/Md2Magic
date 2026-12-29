import "../../src/index.css";
import { ANIMATIONS } from "../../src/animations";
import { arch, picturesOf, slides } from "../../src/lib/ask";
import { PAGES } from "../../src/lib/draw";
import { readFilm, type Format } from "../../src/lib/film";
import { iconsFor } from "../../src/lib/icons";
import { paint } from "../../src/lib/paint";
import { setSetting } from "../../src/lib/setting";
import { timeFilm } from "../../src/lib/time";

/* What md2arch and md2slides answered is in answers.json, so that the test needs no network and only looks at md2video. */
type Answers = Record<string, Record<string, unknown>>;
const text = (b: Blob) => new Promise<string>((done) => { const r = new FileReader(); r.onload = () => done(String(r.result)); r.readAsDataURL(b); });
export const answers: Answers = {};
function answer(from: Answers | null) {
  for (const [name, app] of [["arch", arch], ["slides", slides]] as const) {
    const real = app.ask.bind(app);
    app.ask = async (md, more = {}) => {
      const key = `${name} ${JSON.stringify(more)} ${md}`;
      if (from) {
        if (!from[key]) throw new Error(`answers.json has no answer for ${name}. Run: npm run pictures`);
        const out = { ...from[key] };
        for (const k of ["full", "empty"]) if (typeof out[k] === "string") out[k] = await (await fetch(out[k])).blob();
        return out;
      }
      const got = await real(md, more);
      const { id: _i, type: _t, ...kept } = got;
      for (const k of ["full", "empty"]) if (kept[k] instanceof Blob) kept[k] = await text(kept[k]);
      answers[key] = kept;
      return got;
    };
  }
}
const LOOKS = [["wide", "light"], ["wide", "dark"], ["tall", "light"]] as const;
const SMALL = 6;

/** One picture of an animation: its beginning, middle and end in three looks. */
async function sheet(id: string): Promise<string> {
  const one = ANIMATIONS.find((a) => a.id === id)!;
  const out = Object.assign(document.createElement("canvas"), { width: 3 * 320, height: 180 * 2 + 320 });
  const o = out.getContext("2d")!;
  let top = 0;
  for (const [format, theme] of LOOKS) {
    let md = one.example || "# Credit\n";
    for (const [k, v] of [["credit", String(id === "credit")], ["theme", theme], ["format", format]]) md = setSetting(md, k, v);
    const film = readFilm(md);
    if (id !== "credit") film.scenes[0].use ??= id;
    const timed = timeFilm(film);
    const icons = await iconsFor(film.scenes.flatMap((s) => [...s.items, ...(s.columns?.flatMap((c) => c.items) ?? [])].flatMap((i) => i.icon ?? [])));
    const { drawn, media, problems } = await picturesOf(film);
    if (problems.size) throw new Error([...problems.values()].join());
    const { w, h } = PAGES[format as Format];
    const big = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const from = id === "credit" ? timed.scenes[1].from : 0;
    [0.25, 0.6, 0.93].forEach((part, i) => {
      paint(big.getContext("2d", { alpha: false })!, { timed, icons, drawn, media }, from + (timed.length - from) * part, false);
      o.imageSmoothingQuality = "high";
      o.drawImage(big, i * 320, top, w / SMALL, h / SMALL);
    });
    top += h / SMALL;
  }
  return out.toDataURL("image/png");
}
/** The largest difference of a small square, from 0 to 255. Edges of letters are not the same in every browser. */
async function apart(a: string, b: string) {
  const data = await Promise.all([a, b].map(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: Math.ceil(img.width / 10), height: Math.ceil(img.height / 10) }).getContext("2d", { willReadFrequently: true })!;
    c.imageSmoothingQuality = "high";
    c.drawImage(img, 0, 0, c.canvas.width, c.canvas.height);
    return c.getImageData(0, 0, c.canvas.width, c.canvas.height).data;
  }));
  if (data[0].length !== data[1].length) return 255;
  return data[0].reduce((most, v, i) => Math.max(most, Math.abs(v - data[1][i])), 0);
}
const fonts = ["800 40px 'Archivo Variable'", "400 40px 'Geist Variable'", "600 40px 'Geist Variable'", "400 40px 'Geist Mono Variable'"];
Object.assign(window, { pictures: { ids: ANIMATIONS.map((a) => a.id), answers, answer, sheet, apart, fonts: () => Promise.all(fonts.map((f) => document.fonts.load(f))) } });
