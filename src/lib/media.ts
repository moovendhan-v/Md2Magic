import { isLink, ownFile } from "./own.ts";
import { isOfRepo, nameOfPicture, onForget, openPath } from "./repo.ts";

/** A picture of your own, ready to be drawn. */
export interface Media { src: string; w: number; h: number; image: HTMLCanvasElement }
/** Larger than an image is. */
const MOST = 3000;
const canvasOf = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

async function pictureOf(src: string, file: Blob): Promise<Media> {
  const url = URL.createObjectURL(file);
  try {
    const img = Object.assign(new Image(), { src: url });
    await img.decode().catch(() => { throw new Error(`“${nameOfPicture(src)}” is not a picture that your browser can read.`); });
    // A drawing may not say how large it is.
    const [w, h] = [img.naturalWidth || 1600, img.naturalHeight || 900];
    const scale = Math.min(MOST / Math.max(w, h), /svg/.test(file.type) ? 4 : 1);
    const image = canvasOf(w * scale, h * scale);
    const c = image.getContext("2d")!;
    c.imageSmoothingQuality = "high";
    c.drawImage(img, 0, 0, image.width, image.height);
    return { src, w: image.width, h: image.height, image };
  } finally { URL.revokeObjectURL(url); }
}
const known = new Map<string, Promise<Media>>();
/** Pictures beside the open file have another meaning in another one, and all of a repository can change. */
let last = openPath();
const fromRepo = new Set<string>();
onForget(() => { for (const src of fromRepo) known.delete(src); fromRepo.clear(); });
export function mediaOf(src: string): Promise<Media> {
  if (openPath() !== last) {
    last = openPath();
    for (const id of known.keys()) if (!/^(\/|https:)/i.test(id)) known.delete(id);
  }
  if (!known.has(src)) {
    if (isOfRepo(src)) fromRepo.add(src);
    // What begins with a slash is of md2image itself, such as in the examples.
    const file = src.startsWith("/") ? fetch(src).then((r) => r.blob()) : ownFile(src);
    const made = file.then((f) => pictureOf(src, /\.svg$/i.test(src) && !/svg/.test(f.type) ? new Blob([f], { type: "image/svg+xml" }) : f));
    known.set(src, made);
    void made.catch(() => known.delete(src));
    if (known.size > 40) known.delete(known.keys().next().value!);
  }
  return known.get(src)!;
}
/** A file that was put back under the same name is read again. */
export const forget = (src: string) => void (isLink(src) || known.delete(src));
/** A small version, to send to another app. */
export function smallOf(m: Media, most = 1600): string {
  const scale = Math.min(1, most / Math.max(m.w, m.h));
  const c = canvasOf(m.w * scale, m.h * scale);
  c.getContext("2d")!.drawImage(m.image, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.9);
}
