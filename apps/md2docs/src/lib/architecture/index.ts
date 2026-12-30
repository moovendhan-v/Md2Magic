/* Draws the blocks for the preview and the exports. The icons are large, so all of it loads on first use. */
import { LOOKS, lookOf } from "./looks";
import { learnLetters } from "./text";

export interface Drawn { svg: string; width: number; height: number }

/* `room.card` puts the drawing on a white card, for dark pages. */
/* The most of a page's height that a diagram may take, so that its heading fits above it. */
const TALLEST = 0.78;

export async function drawArchitecture(source: string, room: { width: number; height: number; card?: boolean }, lenient = false): Promise<Drawn> {
  const style = LOOKS[lookOf(source)];
  const [{ renderArchitecture }] = await Promise.all([
    import("./render"),
    style?.font && import("./fonts.generated.json").then((m) => learnLetters(m.default)),
  ]);
  const picture = renderArchitecture(source, room.width, lenient);
  if (room.card && !style?.ground) {
    const edge = 14;
    picture.svg = picture.svg.replace(/viewBox="([^"]*)"([^>]*>)/, (_, box, rest) => {
      const [x, y, w, h] = box.split(" ").map(Number);
      const at = [x - edge, y - edge, w + edge * 2, h + edge * 2];
      return `viewBox="${at.join(" ")}"${rest}<rect x="${at[0]}" y="${at[1]}" width="${at[2]}" height="${at[3]}" rx="8" fill="#fff"/>`;
    });
    picture.width += edge * 2;
    picture.height += edge * 2;
  }
  const scale = Math.min(1, room.width / picture.width, (room.height * TALLEST) / picture.height);
  const [width, height] = [Math.round(picture.width * scale), Math.round(picture.height * scale)];
  return { svg: picture.svg.replace(/ width="[^"]*" height="[^"]*"/, ` width="${width}" height="${height}"`), width, height };
}
