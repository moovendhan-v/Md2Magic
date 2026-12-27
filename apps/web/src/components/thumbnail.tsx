import { DocumentPreview } from "@/components/preview-document";
import { SlidePreview, slidesOf } from "@/components/preview-slide";
import type { FileEntry } from "@/lib/api";
import { productInfo } from "@/lib/products";

export const pictureUrl = (repo: string, sha: string) => `/api/repos/${repo}/pictures/${sha}`;

/** What the small previews can't draw is left out: comments, HTML, pictures, where links go, the answers of a quiz, and decisions. */
const clean = (text: string) =>
  text.replace(/^ {0,3}(`{3,}|~{3,})[ \t]*(?:quiz|decision)\b[\s\S]*?(?:^ {0,3}\1[ \t]*$|(?![\s\S]))/gim, "").replace(/<!--[\s\S]*?(-->|$)/g, "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<\/?[a-z][^>]*>/gi, "").replace(/^\s*(```|~~~).*$/gm, "").trim();

/** How a file looks, on its app's colour: the first page, the first slide, or the diagram. */
export function Thumbnail({ repo, file, picture = file.pictures?.[0] }: { repo: string; file: FileEntry; picture?: { sha: string } }) {
  const app = productInfo(file.app)!;
  const text = clean(file.excerpt ?? "");
  const look = picture ? (
    <img src={pictureUrl(repo, picture.sha)} alt="" loading="lazy" className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-md bg-white object-contain p-2" />
  ) : text && file.app === "docs" ? (
    // Twice as wide at half the size, so a real page fits.
    <div className="absolute top-4 left-[12%] w-[152%] origin-top-left scale-50"><DocumentPreview text={text} /></div>
  ) : text && file.app === "slides" ? (
    <div className="absolute inset-0 grid place-items-center p-3"><div className="w-full max-w-60"><SlidePreview text={slidesOf(text).find((s) => s.trim()) ?? ""} /></div></div>
  ) : (
    <div className="absolute inset-0 grid place-items-center"><app.icon className="size-12" strokeWidth={1.25} /></div>
  );
  return <div inert className={`relative h-40 overflow-hidden ${app.field}`}>{look}</div>;
}
