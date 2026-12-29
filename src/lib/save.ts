import { type Doc, lookOf, nameOf, type Sheet, shotsOf } from "./doc.ts";
import { fontsReady, paint, realSize, type Ready } from "./compose.ts";
import { pdf, sourceIn, withSource, zip } from "./pack.ts";
import type { Size } from "./sizes.ts";

/** Something that the person can put right. */
export class CantSave extends Error {}
export type Kind = "png" | "jpg" | "webp";
const TYPE = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" } as const;
export const slug = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "image";

/** Browsers have a limit for how high a picture may be, and phones one for all of its pixels. */
const most = (s: Size, scale: number) => Math.min(scale, 16_000 / s.h, Math.sqrt(60_000_000 / (s.w * s.h)));
const canvasOf = (ready: Ready, sheet: Sheet, asked: Size, want: number) => {
  const size = realSize(ready, asked);
  const scale = size.long ? most(size, want) : want;
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(size.w * scale), height: Math.round(size.h * scale) });
  const c = canvas.getContext("2d", { alpha: false })!;
  c.scale(scale, scale);
  paint(c, ready, sheet, size);
  return canvas;
};
const blobOf = (canvas: HTMLCanvasElement, kind: Kind, quality?: number) => new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b && b.type === TYPE[kind] ? done(b) : fail(new CantSave(`Your browser can't write ${kind.toUpperCase()} files.`))), TYPE[kind], quality));

/** One image as a file. If a website only takes smaller files, it becomes a JPG that is small enough. */
export async function fileOf(ready: Ready, sheet: Sheet, size: Size, { kind = "png" as Kind, scale = 1, md = "" } = {}): Promise<{ blob: Blob; kind: Kind }> {
  await fontsReady();
  const canvas = canvasOf(ready, sheet, size, scale);
  if (kind === "png") {
    let data = new Uint8Array(await (await blobOf(canvas, "png")).arrayBuffer());
    if (md && lookOf(ready.doc, sheet).source) data = withSource(data, md);
    if (!size.most || data.length <= size.most) return { blob: new Blob([data], { type: TYPE.png }), kind };
    kind = "jpg";
  }
  let blob = await blobOf(canvas, kind, 0.94);
  for (let q = 0.88; size.most && blob.size > size.most && q > 0.4; q -= 0.08) blob = await blobOf(canvas, kind, q);
  return { blob, kind };
}
/** `my-post-2-story.png`: the title, the number of the image if there are several, and the size. */
export function nameFor(doc: Doc, sheet: Sheet, size: Size, kind: Kind) {
  const many = shotsOf(doc).filter((s) => s.size.id === size.id).length > 1;
  return `${slug(doc.title)}${many ? `-${String(sheet.id + 1).padStart(doc.sheets.length > 9 ? 2 : 1, "0")}` : ""}-${size.id}.${kind}`;
}
const data = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
/** All images, the text beside them and the file itself. */
export async function packOf(ready: Ready, md: string, how: { kind?: Kind; scale?: number }, said?: (part: number) => void): Promise<Blob> {
  const { doc } = ready;
  const shots = shotsOf(doc);
  const files: { name: string; data: Uint8Array }[] = [];
  for (const [i, { sheet, size }] of shots.entries()) {
    said?.(i / shots.length);
    const { blob, kind } = await fileOf(ready, sheet, size, { ...how, md });
    files.push({ name: `${size.id}/${nameFor(doc, sheet, size, kind)}`, data: await data(blob) });
  }
  const text = new TextEncoder();
  if (doc.caption) files.push({ name: "caption.txt", data: text.encode(doc.caption) });
  files.push({ name: `${slug(doc.title)}.md`, data: text.encode(md) });
  return new Blob([zip(files)], { type: "application/zip" });
}
/** The images of one size as the pages of a PDF, which LinkedIn shows as a carousel. */
export async function pdfOf(ready: Ready, size: Size): Promise<Blob> {
  await fontsReady();
  const pages = [];
  for (const { sheet } of shotsOf(ready.doc).filter((s) => s.size.id === size.id)) pages.push({ jpg: await data(await blobOf(canvasOf(ready, sheet, size, 2), "jpg", 0.92)), w: size.w * 2, h: size.h * 2 });
  return new Blob([pdf(pages, ready.doc.title)], { type: "application/pdf" });
}
export function download(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
/** The text of a Markdown file, or what a PNG was made from. */
export async function textOf(file: File): Promise<string> {
  if (!/^image\/|\.png$/i.test(file.type || file.name)) return file.text();
  const md = sourceIn(await data(file));
  if (md === null) throw new CantSave("This picture doesn't have its text inside. Only a PNG from md2image does, and most websites take the text out.");
  return md;
}
export { nameOf };
