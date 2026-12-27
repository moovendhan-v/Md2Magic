import { linesOf, pieceAt, piecesOf } from "./subtitles";

/** A video for phones and feeds: the page in the middle, the title above it and the spoken words below, drawn as large as the video needs them. */
export type Format = "wide" | "square" | "tall";
interface Layout {
  width: number;
  height: number;
  /** Where the page is: over the whole width. */
  top: number;
  page: number;
  /** The middle of the subtitles, and their size. */
  words: number;
  size: number;
}
export const SHORT: Record<Exclude<Format, "wide">, Layout> = {
  // Apps cover the lowest fifth of a tall video with their own buttons and texts, and a little at the top.
  tall: { width: 1080, height: 1920, top: 330, page: 1000, words: 1470, size: 62 },
  square: { width: 1080, height: 1080, top: 0, page: 810, words: 946, size: 54 },
};
/** Width by height of the part of the page that is in the video. */
export const ratioOf = (format: Exclude<Format, "wide">) => SHORT[format].width / SHORT[format].page;

export interface Scene {
  card: "title" | "end" | null;
  title: string;
  /** Above a tall video: the topic it is at. */
  topic: string;
  /** What is said since when (performance.now), and how long that takes, in milliseconds. */
  said: { text: string; from: number; length: number } | null;
  /** From 0 to 1. */
  progress: number;
  signed: boolean;
}
const [BACK, TEXT, SOFT] = ["#09090b", "#fafafa", "#a1a1aa"];
const COLORS = ["#f5a81c", "#2a5cf0", "#7443e6"];
const DISPLAY = '"Archivo Variable", "Geist Variable", sans-serif';

/** Draws the video while `track` shows the page. `scene` is asked for each picture. */
export async function composeShort(track: MediaStreamTrack, format: Exclude<Format, "wide">, scene: () => Scene) {
  const { width, height, top, page, words, size } = SHORT[format];
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const c = canvas.getContext("2d", { alpha: false })!;
  const font = (px: number, weight = 800) => `${weight} ${px}px ${DISPLAY}`;
  const logo = Object.assign(new Image(), { src: "/logo.svg" });
  // As the headings of the website are.
  c.fontStretch = "semi-expanded";
  await Promise.all([document.fonts.load(font(60)), document.fonts.load(font(40, 600)), logo.decode().catch(() => {})]);
  const video = Object.assign(document.createElement("video"), { muted: true, playsInline: true, srcObject: new MediaStream([track]) });
  await video.play();

  let shade = 1;
  let last = 0;
  let known: { text: string; pieces: string[] } = { text: "", pieces: [] };
  const block = (text: string, px: number, most: number, rows: number) => {
    let lines: string[];
    // A long one gets smaller rather than being cut.
    for (; ; px -= 4) {
      c.font = font(px);
      lines = linesOf(text, most, (s) => c.measureText(s).width);
      if ((lines.length <= rows && lines.every((l) => c.measureText(l).width <= most)) || px <= 28) break;
    }
    return { lines: lines.slice(0, rows + 1), px };
  };
  const centred = (text: string, middle: number, px: number, rows: number, color = TEXT) => {
    const { lines, px: used } = block(text, px, width - 110, rows);
    const step = used * 1.18;
    c.fillStyle = color;
    lines.forEach((l, i) => c.fillText(l, width / 2, middle + (i - (lines.length - 1) / 2) * step));
  };
  const strip = (y: number, h: number, part = 1) => COLORS.forEach((color, i) => {
    const from = (width / 3) * i;
    c.fillStyle = color;
    c.fillRect(from, y, Math.max(0, Math.min(width / 3, width * part - from)), h);
  });

  const draw = (now: number) => {
    const s = scene();
    const passed = Math.min(100, now - last);
    last = now;
    c.globalAlpha = 1;
    c.fillStyle = BACK;
    c.fillRect(0, 0, width, height);
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (video.videoWidth) c.drawImage(video, 0, top, width, page);
    if (format === "tall") centred(s.topic, 205, 64, 2);
    c.fillStyle = "#27272a";
    c.fillRect(0, top + page, width, 10);
    strip(top + page, 10, s.progress);
    if (s.said) {
      const { text, from, length } = s.said;
      if (known.text !== text) known = { text, pieces: piecesOf(text) };
      const part = (now - from) / Math.max(1, length);
      if (part < 1.15) centred(pieceAt(known.pieces, Math.min(0.999, Math.max(0, part))), words, size, 3);
    }
    // The cards before and after it, which fade.
    shade = Math.max(0, Math.min(1, shade + (s.card ? passed : -passed) / 350));
    if (shade > 0) {
      c.globalAlpha = shade;
      c.fillStyle = BACK;
      c.fillRect(0, 0, width, height);
      if (s.card === "end" || (!s.card && s.progress >= 1)) {
        c.font = font(38, 600);
        c.fillStyle = SOFT;
        c.fillText("Made with", width / 2, height / 2 - 130);
        c.drawImage(logo, width / 2 - 60, height / 2 - 80, 120, 120);
        centred("Md2Magic", height / 2 + 110, 96, 1);
        c.font = font(38, 600);
        c.fillStyle = TEXT;
        c.fillText("md2magic.cybertechmind.com", width / 2, height / 2 + 200);
      } else {
        centred(s.title, height / 2, 116, 4);
      }
      strip(height - 14, 14);
      c.globalAlpha = 1;
    } else if (s.signed && format === "tall") {
      c.font = font(32, 600);
      c.fillStyle = SOFT;
      const wide = c.measureText("Md2Magic").width;
      c.drawImage(logo, width / 2 - wide / 2 - 32, 1660, 44, 44);
      c.fillText("Md2Magic", width / 2 + 28, 1683);
    }
  };
  let frame = requestAnimationFrame(function each(now) {
    // Half of a screen's pictures are enough.
    if (now - last > 30) draw(now);
    frame = requestAnimationFrame(each);
  });
  return {
    canvas,
    track: canvas.captureStream(30).getVideoTracks()[0],
    stop: () => {
      cancelAnimationFrame(frame);
      video.pause();
      (video as HTMLVideoElement).srcObject = null;
    },
  };
}
export type Short = Awaited<ReturnType<typeof composeShort>>;
