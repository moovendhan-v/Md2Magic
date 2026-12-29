/** The places for which an image is made. */
export interface Size {
  id: string;
  name: string;
  w: number;
  h: number;
  /** For people and for AI. */
  about: string;
  /** What an app covers with its own buttons, in pixels from the top and from the bottom. */
  top?: number;
  bottom?: number;
  /** The largest file that is taken there, in bytes. */
  most?: number;
  /** How many letters the text beside the image may have. */
  letters?: number;
  /** People swipe through several images there, so they get numbers and a PDF. */
  swipe?: boolean;
  /** All parts of the file below each other in one image, which becomes as high as they need. `h` is only about right. */
  long?: boolean;
}
const MB = 1_000_000;
export const SIZES: Size[] = [
  { id: "linkedin", name: "LinkedIn post", w: 1200, h: 1200, about: "A square post, which is large on every screen", letters: 3000, swipe: true },
  { id: "carousel", name: "LinkedIn carousel", w: 1080, h: 1350, about: "Pages to swipe through. Upload the PDF as a document", letters: 3000, swipe: true },
  { id: "instagram", name: "Instagram post", w: 1080, h: 1350, about: "A tall post, also for carousels", most: 8 * MB, letters: 2200, swipe: true },
  { id: "square", name: "Instagram square", w: 1080, h: 1080, about: "A square post, also for Facebook", most: 8 * MB, letters: 2200, swipe: true },
  { id: "story", name: "Story or reel cover", w: 1080, h: 1920, about: "Full screen on a phone. Nothing is written where the app has its buttons", top: 230, bottom: 320, most: 8 * MB },
  { id: "youtube", name: "YouTube thumbnail", w: 1280, h: 720, about: "The picture of a video. Under 2 MB", most: 2 * MB, letters: 5000 },
  { id: "x", name: "X post", w: 1600, h: 900, about: "A wide post on X", most: 5 * MB, letters: 280 },
  { id: "link", name: "Link preview", w: 1200, h: 630, about: "What is shown when somebody shares your page (Open Graph)", most: 5 * MB },
  { id: "github", name: "GitHub preview", w: 1280, h: 640, about: "The social preview of a repository. Under 1 MB", most: 1 * MB },
  { id: "blog", name: "Blog cover", w: 1600, h: 840, about: "The picture above an article" },
  { id: "devto", name: "dev.to cover", w: 1000, h: 420, about: "The cover of an article on dev.to" },
  { id: "banner", name: "LinkedIn banner", w: 1584, h: 396, about: "The picture behind your profile", most: 8 * MB },
  { id: "infographic", name: "Infographic", w: 1080, h: 3240, about: "All of it in one long image, for a blog, Pinterest or a chat", most: 20 * MB, long: true },
  { id: "pinterest", name: "Pinterest pin", w: 1000, h: 1500, about: "A tall pin" },
  { id: "slide", name: "Wide 16:9", w: 1920, h: 1080, about: "For a talk or a screen" },
];
/** How large it is, for people. */
export const pixels = (s: Size) => (s.long ? `${s.w} wide, as long as it needs` : `${s.w} × ${s.h}`);
/** A size by its name, or your own such as `1200x800`. */
export function sizeOf(id: string): Size | undefined {
  const known = SIZES.find((s) => s.id === id.toLowerCase());
  if (known) return known;
  const m = /^(\d{3,4})x(\d{3,4})$/i.exec(id);
  const [w, h] = [Number(m?.[1]), Number(m?.[2])];
  if (!m || Math.min(w, h) < 200 || Math.max(w, h) > 4096 || Math.max(w / h, h / w) > 5) return undefined;
  return { id: `${w}x${h}`, name: `${w} × ${h}`, w, h, about: "Your own size", swipe: true };
}
