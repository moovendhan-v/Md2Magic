import { filled } from "./filled.ts";
import { imagesIn, isPicture, lookOf, type Doc, type Settings, type Sheet } from "./doc.ts";
import { iconNames } from "./doc.ts";
import { keysOf, type Ready } from "./compose.ts";
import { iconsFor } from "./icons.ts";
import { mediaOf, smallOf, type Media } from "./media.ts";

/**
 * The other apps of the family draw what they are good at: each is in a hidden frame of its own and is asked with a
 * message. All of it happens in this browser: a frame gets the text from this page and not from a server.
 */
const ARCH = import.meta.env.VITE_ARCH ?? "https://md2arch.cybertechmind.com";
export const SLIDES = import.meta.env.VITE_SLIDES ?? "https://md2slides.cybertechmind.com";

export interface Drawn { image: CanvasImageSource; w: number; h: number; /** The colour behind a diagram. */ ground?: string }

class Frame {
  private ready?: Promise<Window>;
  private hears = new Set<(data: Record<string, unknown>) => void>();
  constructor(private readonly origin: string) {}
  private open() {
    return (this.ready ??= new Promise((done, fail) => {
      const el = Object.assign(document.createElement("iframe"), { src: `${this.origin}/embed`, title: "Draws parts of the images", tabIndex: -1 });
      el.setAttribute("aria-hidden", "true");
      // It has to have a size and be on the screen, or a browser may not draw in it.
      el.style.cssText = "position:fixed;left:0;top:0;width:1280px;height:720px;opacity:0;pointer-events:none;z-index:-1;border:0";
      const timer = setTimeout(() => {
        this.ready = undefined;
        window.removeEventListener("message", hear);
        el.remove();
        fail(new Error(`${new URL(this.origin).hostname} doesn't answer. Are you online?`));
      }, 25_000);
      const hear = (e: MessageEvent) => {
        if (e.source !== el.contentWindow || e.origin !== this.origin) return;
        if (e.data?.type === "md2magic:ready") {
          clearTimeout(timer);
          done(el.contentWindow!);
        }
        this.hears.forEach((h) => h(e.data));
      };
      window.addEventListener("message", hear);
      document.body.append(el);
    }));
  }
  async send(data: object) {
    (await this.open()).postMessage(data, this.origin);
  }
  hear(h: (data: Record<string, unknown>) => void) {
    this.hears.add(h);
    return () => void this.hears.delete(h);
  }
  async ask(md: string, more: object = {}): Promise<Record<string, unknown>> {
    const id = crypto.randomUUID();
    await this.open();
    return new Promise((done, fail) => {
      const timer = setTimeout(() => end(() => fail(new Error("The picture takes too long."))), 25_000);
      const stop = this.hear((d) => {
        if (d.type === "md2magic:picture" && d.id === id) end(() => (d.error ? fail(new Error(String(d.error))) : done(d)));
      });
      const end = (then: () => void) => {
        clearTimeout(timer);
        stop();
        then();
      };
      void this.send({ type: "md2magic:picture", id, md, ...more });
    });
  }
}
export const arch = new Frame(ARCH);
export const slides = new Frame(SLIDES);

const pictures = new Map<string, Promise<string>>();
const asImage = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
/** A diagram in one of the ten styles of md2arch, as a small picture. */
export function lookPicture(block: string, look: string, dark: boolean): Promise<string> {
  const lines = block.split("\n").filter((l) => !/^\s*style\s*:?\s*[\w-]+\s*$/.test(l));
  const at = lines.findIndex((l) => /^\s*diagram\s/.test(l));
  if (look) lines.splice(at + 1, 0, `style: ${look}`);
  const md = `\`\`\`md2arch\n${lines.join("\n")}\n\`\`\`\n`;
  const key = `${dark} ${md}`;
  if (!pictures.has(key)) {
    const made = arch.ask(md, { dark }).then((d) => asImage(String(d.svg)));
    pictures.set(key, made);
    made.catch(() => pictures.delete(key));
    if (pictures.size > 60) pictures.delete(pictures.keys().next().value!);
  }
  return pictures.get(key)!;
}
const iconPictures = new Map<string, string>();
/** The icons of md2arch, cut out of a diagram that has them. */
export async function archIcons(names: string[], dark: boolean): Promise<Map<string, string>> {
  const key = (n: string) => `${dark} ${n}`;
  const open = names.filter((n) => !iconPictures.has(key(n)));
  if (open.length) {
    const d = await arch.ask(`\`\`\`md2arch\ndiagram architecture\n${open.map((n, i) => `n${i} "x" [icon: ${n}]`).join("\n")}\n\`\`\`\n`, { dark });
    const doc = new DOMParser().parseFromString(String(d.svg), "image/svg+xml");
    const defs = [...doc.querySelectorAll("defs")].map((x) => x.outerHTML).join("");
    open.forEach((n, i) => {
      const icon = doc.querySelector(`[data-node="n${i}"] svg`);
      if (!icon) return;
      icon.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      if (!icon.getAttribute("viewBox")) icon.setAttribute("viewBox", `0 0 ${icon.getAttribute("width") ?? 24} ${icon.getAttribute("height") ?? 24}`);
      ["x", "y"].forEach((a) => icon.removeAttribute(a));
      icon.setAttribute("width", "64");
      icon.setAttribute("height", "64");
      if (defs) icon.insertAdjacentHTML("afterbegin", defs);
      iconPictures.set(key(n), asImage(new XMLSerializer().serializeToString(icon)));
    });
  }
  return new Map(names.flatMap((n) => (iconPictures.has(key(n)) ? [[n, iconPictures.get(key(n))!]] : [])));
}

/** One slide in the look of the image. What it says about itself, between `---` at its top, comes first. */
function slideText(md: string, s: Settings) {
  const own = /^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*\n/.exec(md);
  const said = new Set((own?.[1] ?? "").split("\n").map((l) => l.split(":")[0].trim()));
  const ours = Object.entries({ mode: s.theme, accent: `"${s.accent}"`, nums: "false", animate: "none", titleScale: 1.3, bodyScale: 1.35 });
  const front = [own?.[1], ...ours.filter(([k]) => !said.has(k)).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join("\n");
  return `---\n${front}\n---\n\n${md.slice(own?.[0].length ?? 0).trim()}\n`;
}
/** A drawing keeps its sharp edges in every size, so it is made large. */
async function diagramOf(md: string, dark: boolean): Promise<Drawn> {
  const d = await arch.ask(md, { dark });
  const [w, h] = [Number(d.width), Number(d.height)];
  if (!(w > 0 && h > 0)) throw new Error("There is nothing to draw in this diagram. Look at its text again.");
  const doc = new DOMParser().parseFromString(String(d.svg), "image/svg+xml");
  const root = doc.documentElement;
  if (doc.querySelector("parsererror")) throw new Error("The diagram can't be read.");
  const scale = Math.min(4, 3600 / Math.max(w, h));
  root.setAttribute("viewBox", `${Number(d.x)} ${Number(d.y)} ${w} ${h}`);
  root.setAttribute("width", String(w * scale));
  root.setAttribute("height", String(h * scale));
  const img = Object.assign(new Image(), { src: asImage(new XMLSerializer().serializeToString(root)) });
  await img.decode();
  const image = Object.assign(document.createElement("canvas"), { width: Math.round(w * scale), height: Math.round(h * scale) });
  image.getContext("2d")!.drawImage(img, 0, 0, image.width, image.height);
  return { image, w, h, ground: String(d.background ?? "") };
}

const known = new Map<string, Promise<Drawn>>();
function drawnFor(sheet: Sheet, look: Settings, tall: boolean, media: Map<string, Media>): Promise<Drawn> {
  const { app, md } = sheet.block!;
  const dark = look.theme === "dark";
  let text = app === "slides" ? slideText(md, look) : tall ? md.replace(/^(\s*direction[ \t]+)right\b/m, "$1down") : md;
  // Pictures of your own go along under short names.
  const files: Record<string, string> = {};
  if (app === "slides") for (const i of imagesIn(text).reverse()) {
    const m = media.get(i.src);
    if (!m) continue;
    const name = `own-${Object.keys(files).length + 1}.webp`;
    files[name] = smallOf(m);
    text = text.slice(0, i.from) + name + text.slice(i.to);
  }
  const key = `${app} ${dark} ${text} ${Object.values(files).map((f) => f.length)}`;
  if (!known.has(key)) {
    const made = app === "arch" ? diagramOf(text, dark)
      : slides.ask(text, Object.keys(files).length ? { files } : {}).then(async (d): Promise<Drawn> => ({ image: await createImageBitmap(d.full as Blob), w: d.width as number, h: d.height as number }));
    known.set(key, made);
    // A mistake in a text, or a lost connection, is asked again the next time.
    made.catch(() => known.delete(key));
    if (known.size > 40) known.delete(known.keys().next().value!);
  }
  return known.get(key)!;
}

/** All that a file needs to be drawn, and what is missing, by the number of the image. */
export async function readyOf(plain: Doc): Promise<{ ready: Ready; problems: Map<number, string> }> {
  const { doc, problems } = await filled(plain);
  const why = (e: unknown) => (e instanceof Error ? e.message : String(e));
  const ready: Ready = { doc, icons: {}, media: new Map(), drawn: new Map() };
  const load = (id: number, src: string, tell = true) => mediaOf(src).then((m) => void ready.media.set(src, m), (e) => { if (tell) problems.set(id, why(e)); });
  await Promise.all([
    iconsFor(iconNames(doc)).then((v) => (ready.icons = v), () => {}),
    ...doc.sheets.flatMap((s) => {
      const look = lookOf(doc, s);
      const inside = s.block?.app === "slides" ? imagesIn(s.block.md).map((i) => i.src).filter(isPicture) : [];
      return [
        ...(s.media ? [load(s.id, s.media.src)] : []), ...(isPicture(look.background) ? [load(s.id, look.background)] : []), ...(look.logo ? [load(s.id, look.logo)] : []),
        ...(s.extras ?? []).flatMap((e) => (e.kind === "picture" ? [load(s.id, e.what)] : [])),
        // An address in a slide is loaded by md2slides if this page may not.
        ...inside.map((src) => load(s.id, src, !/^https:/i.test(src))),
      ];
    }),
  ]);
  await Promise.all(doc.sheets.filter((s) => s.block).flatMap((s) => {
    const look = lookOf(doc, s);
    return [...new Set(look.sizes.flatMap((z) => keysOf(s, z)))].map((key) => drawnFor(s, look, key.endsWith("tall"), ready.media).then((d) => void ready.drawn.set(key, d), (e) => void problems.set(s.id, why(e))));
  }));
  return { ready, problems };
}
