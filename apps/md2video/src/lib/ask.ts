import { imagesIn, mediaIn, type Film, type Scene } from "./film.ts";
import { mediaOf, smallOf, type Media } from "./media.ts";
import type { Rect } from "./draw.ts";

/**
 * The other apps of the family draw what they are good at: each is in a hidden frame of its own and is asked with a
 * message. All of it happens in this browser: a frame gets the text from this page and not from a server.
 */
const ARCH = import.meta.env.VITE_ARCH ?? "https://md2arch.cybertechmind.com";
export const SLIDES = import.meta.env.VITE_SLIDES ?? "https://md2slides.cybertechmind.com";

export interface Part extends Rect { id: string; label: string; image: HTMLCanvasElement }
export interface Wire { from: string; to: string; step?: string; color: string; width: number; dashed: boolean; path?: SVGPathElement; shape?: Path2D; long: number; box?: Rect; image?: Part }
export interface DrawnDiagram { app: "arch"; background: string; all: Rect; rest: Part | null; groups: Part[]; heads: Part[]; nodes: (Part & { box: Rect })[]; wires: Wire[]; labels: (Part & { wire: number })[] }
export interface DrawnSlide { app: "slides"; full: ImageBitmap; empty: ImageBitmap; width: number; height: number; blocks: Rect[]; /** Where videos of your own play. */ clips?: (Rect & { src: string; at: number; radius: number; block: number })[] }
export type Drawn = DrawnDiagram | DrawnSlide;

class Frame {
  private ready?: Promise<Window>;
  private hears = new Set<(data: Record<string, unknown>) => void>();
  constructor(private readonly origin: string) {}
  private open() {
    return (this.ready ??= new Promise((done, fail) => {
      const el = Object.assign(document.createElement("iframe"), { src: `${this.origin}/embed`, title: "Draws parts of the video", tabIndex: -1 });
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

const NS = "http://www.w3.org/2000/svg";
/** Sharp when the camera is close, and not larger than a browser can hold. */
const SHARP = 3;

async function drawnDiagram(d: Record<string, unknown>): Promise<DrawnDiagram> {
  const { svg, background, x, y, width, height, nodes, edges } = d as { svg: string; background: string; x: number; y: number; width: number; height: number; nodes: { id: string; label: string; x: number; y: number; width: number; height: number }[]; edges: { id: number; from: string; to: string; step?: string }[] };
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  if (doc.querySelector("parsererror")) throw new Error("The diagram can't be read.");
  // It is put into this page to be measured, so nothing in it may do anything.
  doc.querySelectorAll("script, foreignObject, iframe, a, animate, set").forEach((n) => n.remove());
  doc.querySelectorAll("*").forEach((el) => [...el.attributes].forEach((a) => /^on/i.test(a.name) && el.removeAttribute(a.name)));
  const root = document.importNode(doc.documentElement, true) as unknown as SVGSVGElement;
  root.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none";
  document.body.append(root);
  try {
    const main = root.querySelector("g")!;
    const look = [...main.attributes].map((a) => `${a.name}="${a.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`).join(" ");
    const defs = [...root.querySelectorAll("defs")].map((n) => n.outerHTML).join("");
    const write = new XMLSerializer();
    const partOf = async (els: Element[], id: string, label = ""): Promise<Part | null> => {
      const boxes = els.map((e) => (e as SVGGraphicsElement).getBBox()).filter((b) => b.width || b.height);
      if (!boxes.length) return null;
      const pad = 8;
      const left = Math.min(...boxes.map((b) => b.x)) - pad;
      const top = Math.min(...boxes.map((b) => b.y)) - pad;
      const w = Math.max(...boxes.map((b) => b.x + b.width)) + pad - left;
      const h = Math.max(...boxes.map((b) => b.y + b.height)) + pad - top;
      const scale = Math.min(SHARP, 4096 / Math.max(w, h));
      const image = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * scale), height: Math.ceil(h * scale) });
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${NS}" width="${w * scale}" height="${h * scale}" viewBox="${left} ${top} ${w} ${h}">${defs}<g ${look}>${els.map((e) => write.serializeToString(e)).join("")}</g></svg>`)}`;
      await img.decode();
      image.getContext("2d")!.drawImage(img, 0, 0, image.width, image.height);
      return { id, label, x: left, y: top, w, h, image };
    };
    const of = (name: string, id: string | number, extra = "") => [...main.querySelectorAll(`[data-${name}="${CSS.escape(String(id))}"]${extra}`)].filter((e) => !e.parentElement?.closest(`[data-${name}]`));
    const groupIds = [...new Set([...main.querySelectorAll("[data-group]")].map((e) => e.getAttribute("data-group")!))];
    const some = async <T extends object>(list: Promise<T | null>[]) => (await Promise.all(list)).filter((v): v is Awaited<T> & T => !!v);
    const wires: Wire[] = [];
    const labels: Promise<(Part & { wire: number }) | null>[] = [];
    for (const e of edges) {
      const parts = of("edge", e.id);
      const line = parts.find((p): p is SVGPathElement => p instanceof SVGPathElement && p.getAttribute("stroke") !== "none" && !!p.getAttribute("d"));
      const wire: Wire = { from: e.from, to: e.to, step: e.step, color: line?.getAttribute("stroke") ?? "#71717a", width: Number(line?.getAttribute("stroke-width") ?? 1.8), dashed: !!line?.getAttribute("stroke-dasharray"), long: 0 };
      if (line) {
        const b = line.getBBox();
        wire.box = { x: b.x, y: b.y, w: b.width, h: b.height };
      }
      if (line) Object.assign(wire, { path: line.cloneNode() as SVGPathElement, shape: new Path2D(line.getAttribute("d")!), long: line.getTotalLength() });
      else wire.image = (await partOf(parts.filter((p) => p.getAttribute("stroke") !== "none"), `edge ${e.id}`)) ?? undefined;
      const rest = line ? parts.filter((p) => p !== line) : [];
      if (rest.length) labels.push(partOf(rest, `label ${e.id}`).then((p) => p && { ...p, wire: e.id }));
      wires.push(wire);
    }
    const rest = [...main.children].filter((e) => e.tagName !== "defs" && !e.matches("[data-node], [data-group], [data-edge]") && !e.querySelector("[data-node], [data-group], [data-edge]"));
    if (!nodes.length && !edges.length && !rest.length) throw new Error("There is nothing to draw in this diagram. Look at its text again.");
    return {
      app: "arch", background, all: { x, y, w: width, h: height }, wires,
      rest: await partOf(rest, "rest"),
      groups: await some(groupIds.map((id) => partOf(of("group", id, ":not([data-header])"), id, of("group", id, "[data-header]")[0]?.textContent ?? ""))),
      heads: await some(groupIds.map((id) => partOf(of("group", id, "[data-header]"), id))),
      nodes: await some(nodes.map((n) => partOf(of("node", n.id), n.id, n.label).then((p) => p && { ...p, box: { x: n.x, y: n.y, w: n.width, h: n.height } }))),
      labels: await some(labels),
    };
  } finally {
    root.remove();
  }
}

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

/** One slide in the look of the film. What it says about itself, between `---` at its top, comes first. */
function slideText(md: string, { settings: s }: Film) {
  const own = /^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*\n/.exec(md);
  const said = new Set((own?.[1] ?? "").split("\n").map((l) => l.split(":")[0].trim()));
  const ours = Object.entries({ mode: s.theme, accent: `"${s.accent}"`, nums: "false", animate: "none", titleScale: 1.3, bodyScale: 1.35 });
  const front = [own?.[1], ...ours.filter(([k]) => !said.has(k)).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join("\n");
  return `---\n${front}\n---\n\n${md.slice(own?.[0].length ?? 0).trim()}\n`;
}

const known = new Map<string, Promise<Drawn>>();
/** An address with `#t=5` begins at the fifth second. */
const refOf = (src: string) => mediaIn(`![](${src || " "})`) ?? { src, at: 0 };
function drawnFor(scene: Scene, film: Film, media: Map<string, Media>): Promise<Drawn> {
  const { app, md } = scene.block!;
  const { theme, format } = film.settings;
  // A diagram that goes to the right is small in a tall video.
  const text = app === "slides" ? slideText(md, film) : format === "tall" ? md.replace(/^(\s*direction[ \t]+)right\b/m, "$1down") : md;
  // Pictures of your own go along under short names.
  const files: Record<string, string> = {};
  const names = new Map<string, { src: string; at: number }>();
  let md2 = text;
  if (app === "slides") for (const i of imagesIn(text).reverse()) {
    const ref = refOf(i.src);
    const m = media.get(ref.src);
    if (!m) continue;
    const name = `own-${names.size + 1}.webp`;
    names.set(name, ref);
    files[name] = smallOf(m);
    md2 = md2.slice(0, i.from) + name + md2.slice(i.to);
  }
  const own: [string, object?] = names.size ? [md2, { files }] : [text];
  const clipsOf = (d: Record<string, unknown>) => ((d.images ?? []) as { name: string; x: number; y: number; width: number; height: number; radius: number; block: number }[]).flatMap((i) => {
    const ref = names.get(i.name);
    return ref && media.get(ref.src)?.length ? [{ ...ref, x: i.x, y: i.y, w: i.width, h: i.height, radius: i.radius, block: i.block }] : [];
  });
  const key = `${app} ${theme} ${text} ${Object.values(files).map((f) => f.length)}`;
  if (!known.has(key)) {
    const made = app === "arch"
      ? arch.ask(text, { dark: theme === "dark" }).then(drawnDiagram)
      : slides.ask(...own).then(async (d): Promise<Drawn> => ({ clips: clipsOf(d), app: "slides", full: await createImageBitmap(d.full as Blob), empty: await createImageBitmap(d.empty as Blob), width: d.width as number, height: d.height as number, blocks: (d.blocks as { x: number; y: number; width: number; height: number }[]).map((b) => ({ x: b.x, y: b.y, w: b.width, h: b.height })) }));
    known.set(key, made);
    // A mistake in a text, or a lost connection, is asked again the next time.
    made.catch(() => known.delete(key));
    if (known.size > 90) known.delete(known.keys().next().value!);
  }
  return known.get(key)!;
}

export interface Pictures { drawn: Map<number, Drawn>; media: Map<string, Media>; problems: Map<number, string> }
export async function picturesOf(film: Film): Promise<Pictures> {
  const out: Pictures = { drawn: new Map(), problems: new Map(), media: new Map() };
  await Promise.all(film.scenes.map(async (s) => {
    // An address in a slide is loaded by md2slides if this page may not.
    const inside = s.block?.app === "slides" ? imagesIn(s.block.md).map((i) => refOf(i.src).src).filter((src) => /^https:|\.\w{3,4}$/i.test(src)) : [];
    for (const src of [...(s.media ? [s.media.src] : []), ...(s.extras?.flatMap((e) => (e.kind === "picture" ? [e.what] : [])) ?? []), ...inside]) try {
      out.media.set(src, await mediaOf(src));
    } catch (e) {
      if (s.media || !/^https:/i.test(src)) out.problems.set(s.id, e instanceof Error ? e.message : String(e));
    }
  }));
  await Promise.all(film.scenes.filter((s) => s.block).map(async (s) => {
    try {
      out.drawn.set(s.id, await drawnFor(s, film, out.media));
    } catch (e) {
      out.problems.set(s.id, e instanceof Error ? e.message : String(e));
    }
  }));
  return out;
}
