import type { InputVideoTrack, WrappedCanvas } from "mediabunny";
import { stillAt } from "./draw.ts";
import type { Film } from "./film.ts";
import { ownFile } from "./own.ts";
import { isOfRepo, nameOfPicture, onForget, openPath } from "./repo.ts";

/** Pictures and videos of your own, ready to be drawn. */
export interface Media {
  src: string;
  w: number;
  h: number;
  /** Seconds, or 0 for a picture. */
  length: number;
  /** The picture, or a few small ones out of the video. */
  stills: { at: number; image: CanvasImageSource }[];
  track?: InputVideoTrack;
  /** What is heard in the video. */
  sound: AudioBuffer | null;
}
/** Larger than a film is, for a camera that goes closer. */
const MOST = 2560;
const reader = () => new OfflineAudioContext(2, 1, 48_000);
const canvasOf = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

async function pictureOf(src: string, file: Blob): Promise<Media> {
  const url = URL.createObjectURL(file);
  try {
    const img = Object.assign(new Image(), { src: url });
    await img.decode().catch(() => { throw new Error(`“${nameOfPicture(src)}” is not a picture or a video that your browser can read.`); });
    // A drawing may not say how large it is.
    const [w, h] = [img.naturalWidth || 1600, img.naturalHeight || 900];
    const scale = Math.min(MOST / Math.max(w, h), /svg/.test(file.type) ? 4 : 1);
    const image = canvasOf(w * scale, h * scale);
    const c = image.getContext("2d")!;
    c.imageSmoothingQuality = "high";
    c.drawImage(img, 0, 0, image.width, image.height);
    return { src, w: image.width, h: image.height, length: 0, stills: [{ at: 0, image }], sound: null };
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function videoOf(src: string, file: Blob): Promise<Media> {
  const { ALL_FORMATS, BlobSource, CanvasSink, Input } = await import("mediabunny");
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  const track = await input.getPrimaryVideoTrack().catch(() => null);
  if (!track) throw new Error(`There is no video in “${src}” that can be read.`);
  if (!(await track.canDecode())) throw new Error(`Your browser can't read the video “${src}”. Save it as an MP4 with H.264, or try Chrome.`);
  const [first, end] = [await track.getFirstTimestamp(), await track.computeDuration()];
  const length = Math.max(0.1, end - Math.max(0, first));
  const count = Math.min(20, Math.max(2, Math.ceil(length)));
  const times = Array.from({ length: count }, (_, i) => Math.max(first, 0) + ((length - 0.05) * i) / (count - 1));
  const stills: Media["stills"] = [];
  const { displayWidth: w, displayHeight: h } = track;
  const small = Math.min(1, 640 / Math.max(w, h));
  let i = 0;
  for await (const got of new CanvasSink(track, { width: Math.round(w * small), height: Math.round(h * small), fit: "fill" }).canvasesAtTimestamps(times)) {
    if (got) stills.push({ at: times[i], image: got.canvas });
    i++;
  }
  if (!stills.length) throw new Error(`No picture of “${src}” can be read.`);
  // A film without sound, or with one that the browser can't read, is silent.
  const sound = file.size < 300_000_000 && (await input.getPrimaryAudioTrack().catch(() => null)) ? await reader().decodeAudioData(await file.arrayBuffer()).catch(() => null) : null;
  return { src, w, h, length, stills, track, sound };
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
    // What begins with a slash is of md2video itself, such as in the examples.
    const file = src.startsWith("/") ? fetch(src).then((r) => r.blob()) : ownFile(src);
    const made = file.then((f) => (/^video\//.test(f.type) || (!/^image\//.test(f.type) && /\.(mp4|webm|mov|m4v)$/i.test(src)) ? videoOf(src, f) : pictureOf(src, /\.svg$/i.test(src) && !f.type ? new Blob([f], { type: "image/svg+xml" }) : f)));
    known.set(src, made);
    void made.then((m) => m.sound && sounds.set(src, m.sound), () => known.delete(src));
    if (known.size > 30) known.delete(known.keys().next().value!);
  }
  return known.get(src)!;
}
const sounds = new Map<string, AudioBuffer>();
/** The sound of a video is only heard where nobody speaks. */
export const clipKey = (src: string) => `\0${src}`;
export const clipSounds = (film: Film) => film.scenes.flatMap((s): [string, AudioBuffer][] => (s.media && !s.beats.some((b) => b.text) && sounds.has(s.media.src) ? [[clipKey(s.media.src), sounds.get(s.media.src)!]] : []));

/** The small version of a picture or a video, to send to another app. */
export function smallOf(m: Media, most = 1600): string {
  const { image } = m.stills[0];
  const scale = Math.min(1, most / Math.max(m.w, m.h));
  const c = canvasOf(m.w * scale, m.h * scale);
  c.getContext("2d")!.drawImage(image, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.9);
}

/**
 * The pictures of videos, moment by moment. `frame` gives what is there and asks for what is missing. The file waits
 * for each with `settle`; the player goes on and draws again once `then` is called.
 */
export class Moving {
  private readonly clips = new Map<string, { m: Media; now?: WrappedCanvas; run?: AsyncGenerator<WrappedCanvas, void, unknown>; want: number; work?: Promise<void> }>();
  constructor(private readonly then?: () => void) {}
  /** `place` keeps apart two scenes with the same video. `t` counts from the beginning of the video, and it begins again at its end. */
  frame(m: Media, place: string, t: number): CanvasImageSource {
    if (!m.track) return m.stills[0].image;
    const at = ((t % m.length) + m.length) % m.length;
    const key = `${place} ${m.src}`;
    const clip = this.clips.get(key) ?? { m, want: at };
    this.clips.set(key, clip);
    clip.want = at;
    const here = clip.now && at >= clip.now.timestamp - 0.001 && at < clip.now.timestamp + Math.max(clip.now.duration, 0.001);
    if (!here) clip.work ??= this.go(clip).catch(() => {}).finally(() => { clip.work = undefined; this.then?.(); });
    return clip.now && Math.abs(clip.now.timestamp - at) < 1 ? clip.now.canvas : stillAt(m, at);
  }
  private async go(clip: { m: Media; now?: WrappedCanvas; run?: AsyncGenerator<WrappedCanvas, void, unknown>; want: number }) {
    const { CanvasSink } = await import("mediabunny");
    for (;;) {
      const { want, now } = clip;
      if (now && want >= now.timestamp - 0.001 && want < now.timestamp + Math.max(now.duration, 0.001)) return;
      if (!clip.run || !now || want < now.timestamp || want > now.timestamp + 2) {
        void clip.run?.return();
        const scale = Math.min(1, 1920 / Math.max(clip.m.w, clip.m.h));
        clip.run = new CanvasSink(clip.m.track!, { width: Math.round(clip.m.w * scale), height: Math.round(clip.m.h * scale), fit: "fill", poolSize: 4 }).canvases(want);
      }
      const next = await clip.run.next();
      if (next.done) {
        // The last picture stays until the video begins again.
        clip.run = undefined;
        if (clip.now) clip.now = { ...clip.now, duration: 1 };
        return;
      }
      // The first picture may begin a little later than the video.
      clip.now = !clip.now || next.value.timestamp > want ? { ...next.value, duration: next.value.duration + Math.max(0, next.value.timestamp - want), timestamp: Math.min(want, next.value.timestamp) } : next.value;
    }
  }
  /** Waits for what was asked. False if there was nothing to wait for. */
  async settle() {
    const open = [...this.clips.values()].flatMap((c) => c.work ?? []);
    await Promise.all(open);
    return open.length > 0;
  }
  stop() {
    this.clips.forEach((c) => void c.run?.return());
    this.clips.clear();
  }
}
