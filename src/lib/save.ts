import { PAGES } from "./draw.ts";
import { Moving } from "./media.ts";
import { paint, type Ready } from "./paint.ts";
import { asComment } from "./source.ts";
import { arrange, type Sounds } from "./sound.ts";

const FPS = 30;
export class CantSave extends Error {}

/** Makes the MP4 in this browser, picture by picture, as fast as the computer can. Nothing is uploaded. */
export async function saveFilm(ready: Ready, sounds: Sounds, music: AudioBuffer | null, tell: (part: number) => void, signal: AbortSignal, subtitles = true, md = "", disk?: FileSystemWritableFileStream): Promise<Blob | null> {
  if (typeof VideoEncoder === "undefined") throw new CantSave("This browser can't make videos. Use Chrome or Edge, or Safari 26 or newer.");
  const { AudioBufferSource, BufferTarget, canEncodeAudio, CanvasSource, getFirstEncodableVideoCodec, Mp4OutputFormat, Output, StreamTarget } = await import("mediabunny");
  const moving = new Moving();
  ready = { ...ready, moving };
  const { timed } = ready;
  const { w, h } = PAGES[timed.film.settings.format];
  const bitrate = 6_000_000;
  // H.264 plays everywhere. The others are for browsers without it.
  const codec = await getFirstEncodableVideoCodec(["avc", "vp9", "av1"], { width: w, height: h, bitrate });
  if (!codec) throw new CantSave("This browser can't make a video of this size. Try Chrome or Edge.");
  const silent = !sounds.size && !music;
  // Not every browser can make the sound of an MP4. For the others there is one in WebAssembly.
  if (!silent && !(await canEncodeAudio("aac"))) (await import("@mediabunny/aac-encoder")).registerAacEncoder();
  const canvas = new OffscreenCanvas(w, h);
  const c = canvas.getContext("2d", { alpha: false })!;
  // A long film goes to the disk piece by piece. Its table of contents gets room at the beginning, as every player wants it.
  const count = Math.ceil(timed.length * FPS);
  const target = disk ? new StreamTarget(disk, { chunked: true }) : new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: disk ? "reserve" : "in-memory" }), target });
  if (md && timed.film.settings.source) output.setMetadataTags({ title: timed.film.title, comment: asComment(md, timed.film.settings.version) });
  const video = new CanvasSource(canvas, { codec, bitrate, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: FPS, maximumPacketCount: count + 8 });
  const audio = silent ? null : new AudioBufferSource({ codec: "aac", bitrate: 160_000 });
  if (audio) output.addAudioTrack(audio, { maximumPacketCount: Math.ceil((timed.length * 48_000) / 1024) + 64 });
  try {
    await output.start();
    if (audio) {
      const ctx = new OfflineAudioContext(2, Math.ceil(timed.length * 48_000), 48_000);
      arrange(ctx, ctx.destination, timed, sounds, music);
      await audio.add(await ctx.startRendering());
      audio.close();
    }
    let last = performance.now();
    for (let i = 0; i < count; i++) {
      signal.throwIfAborted();
      // Again with the right picture of each video, if one was not there yet.
      for (let tries = 0; tries < 4; tries++) {
        paint(c, ready, i / FPS, subtitles);
        if (!(await moving.settle())) break;
      }
      await video.add(i / FPS, 1 / FPS);
      // The page can still be used meanwhile.
      if (performance.now() - last > 60) {
        tell(i / count);
        await new Promise((r) => setTimeout(r));
        last = performance.now();
      }
    }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  } finally {
    moving.stop();
  }
  tell(1);
  return target instanceof BufferTarget ? new Blob([target.buffer!], { type: "video/mp4" }) : null;
}

export function download(file: Blob, name: string) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
export const fileName = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80) || "video";

/** From here on, a film is written to the disk while it is made, instead of being kept in memory. */
const LONG = 150;
type Picker = (o: object) => Promise<FileSystemFileHandle>;
/** Asks where a long film should go. Undefined for a short one, and in browsers that can't do it. */
export async function placeFor(name: string, length: number): Promise<FileSystemWritableFileStream | undefined> {
  const pick = (window as unknown as { showSaveFilePicker?: Picker }).showSaveFilePicker;
  if (length < LONG || !pick) return;
  const file = await pick({ suggestedName: name, types: [{ description: "Video", accept: { "video/mp4": [".mp4"] } }] });
  return file.createWritable();
}
