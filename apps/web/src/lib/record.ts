/** Records this tab as a video, with its sound. Everything stays on this computer. */

declare global {
  interface MediaTrackSettings { displaySurface?: string }
  interface MediaStreamTrack { cropTo?(target: unknown): Promise<void>; getCaptureHandle?(): { handle: string } | null }
  interface MediaDevices { setCaptureHandleConfig?(config: { handle: string; permittedOrigins: string[] }): void }
  // What only the browsers that can record their own tab have.
  var CropTarget: { fromElement(el: Element): Promise<unknown> } | undefined;
}

const TYPES = ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.640033,opus", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
/** Enough for sharp text in pictures that change little. */
const BITS = 5_000_000;

/** Only browsers that can cut the controls off: Chrome, Edge and others like them, on a computer. */
export const canRecord = () => {
  const policy = (document as { featurePolicy?: { allowsFeature(name: string): boolean } }).featurePolicy;
  return typeof CropTarget !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getDisplayMedia
    && location.protocol.startsWith("http") && policy?.allowsFeature("display-capture") !== false;
};

export class NotThisTab extends Error {}
export class NoSound extends Error {}

export interface Recording {
  begin(): void;
  /** Ends it, and gives what was recorded. Null if nothing was. */
  end(): Promise<Blob | null>;
}

/** Asks for this tab. It has to be called during a click. `compose` makes the picture from what the part of the page shows. `onEnd`: the browser ended it, such as by its own Stop button. */
export async function recordTab(part: Element, onEnd: () => void, compose?: (page: MediaStreamTrack) => Promise<{ track: MediaStreamTrack; stop(): void }>): Promise<Recording> {
  const handle = crypto.randomUUID();
  navigator.mediaDevices.setCaptureHandleConfig?.({ handle, permittedOrigins: [location.origin] });
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: 30, width: { max: compose ? 3840 : 1920 }, height: { max: compose ? 2400 : 1200 }, cursor: "never" },
    audio: { suppressLocalAudioPlayback: false, echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude", systemAudio: "exclude",
  } as DisplayMediaStreamOptions);
  let composed: { track: MediaStreamTrack; stop(): void } | undefined;
  const stop = () => {
    stream.getTracks().forEach((t) => t.stop());
    composed?.track.stop();
    composed?.stop();
  };
  try {
    const [video] = stream.getVideoTracks();
    if (video.getSettings().displaySurface !== "browser" || video.getCaptureHandle?.()?.handle !== handle) throw new NotThisTab();
    if (!stream.getAudioTracks().length) throw new NoSound();
    await video.cropTo!(await CropTarget!.fromElement(part));
    composed = await compose?.(video);
    const recorder = new MediaRecorder(composed ? new MediaStream([composed.track, ...stream.getAudioTracks()]) : stream, { mimeType: TYPES.find((t) => MediaRecorder.isTypeSupported(t)), videoBitsPerSecond: BITS, audioBitsPerSecond: 128_000 });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => void (e.data.size && parts.push(e.data));
    const stopped = new Promise<void>((done) => (recorder.onstop = () => done()));
    recorder.onerror = onEnd;
    video.onended = onEnd;
    let began = false;
    return {
      // Each second is kept, so that little is lost if it breaks.
      begin: () => {
        began = true;
        recorder.start(1000);
      },
      end: async () => {
        video.onended = null;
        if (recorder.state !== "inactive") recorder.stop();
        if (began) await stopped;
        stop();
        return parts.length ? new Blob(parts, { type: recorder.mimeType.split(";")[0] }) : null;
      },
    };
  } catch (err) {
    stop();
    throw err;
  }
}

/** Hands a file over to the browser's downloads. */
export function download(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
/** A title as the name of a file. */
export const fileName = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "page";
