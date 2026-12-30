import { Link2, MonitorDot, Music, Square, Trash2, Upload, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { carry } from "@/lib/drag";
import { isMusicFile } from "@/lib/film";
import { local } from "@/lib/local";
import { mediaOf } from "@/lib/media";
import { dropOwn, isLink, keepOwn, ownFile, ownNames } from "@/lib/own";
import { addMusic, tryMusic } from "@/lib/sound";

export type Kind = "music" | "media";
const isMedia = (name: string) => /\.(png|jpe?g|webp|gif|avif|svg|mp4|webm|mov|m4v)$/i.test(name);
export const isMediaFile = isMedia;
/** Keeps a picture or a video, if it can be read, and gives back its name. */
export async function addMedia(file: File) {
  if (!isMedia(file.name)) throw new Error("The name of the file has to end with .png, .jpg, .webp, .svg, .mp4, .webm or .mov.");
  const name = await keepOwn(file);
  try { await mediaOf(name); } catch (e) { if (!local) await dropOwn(name); throw e; }
  return name;
}

function Thumb({ name }: { name: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let made = "";
    void ownFile(name).then((f) => setUrl((made = URL.createObjectURL(f))), () => {});
    return () => URL.revokeObjectURL(made);
  }, [name]);
  if (!url) return null;
  return /\.(mp4|webm|mov|m4v)$/i.test(name) ? <video src={`${url}#t=0.5`} muted preload="metadata" className="size-full object-cover" /> : <img src={url} alt="" className="size-full object-cover" />;
}

/** Records a window or the whole screen, until someone stops it. It stays on this computer. */
function useRecorder(done: (f: File) => void, fail: (why: string) => void) {
  const [on, setOn] = useState(false);
  const stream = useRef<MediaStream>(undefined);
  const stop = () => stream.current?.getTracks().forEach((t) => t.stop());
  useEffect(() => stop, []);
  const start = async () => {
    try {
      const s = (stream.current = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true }));
      const type = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
      const tape = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 8_000_000 });
      const parts: Blob[] = [];
      tape.ondataavailable = (e) => parts.push(e.data);
      tape.onstop = () => {
        setOn(false);
        stop();
        const kind = tape.mimeType.split(";")[0];
        const at = new Date();
        const two = (n: number) => String(n).padStart(2, "0");
        done(new File(parts, `Recording ${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}.${two(at.getMinutes())}.${two(at.getSeconds())}.${kind.endsWith("mp4") ? "mp4" : "webm"}`, { type: kind }));
      };
      // The browser has a button of its own for it.
      s.getVideoTracks()[0].addEventListener("ended", () => tape.state !== "inactive" && tape.stop());
      tape.start(1000);
      setOn(true);
      stream.current = Object.assign(s, { tape });
    } catch (e) {
      if ((e as Error).name !== "NotAllowedError") fail("Your browser can't record the screen.");
    }
  };
  return { on, start, stop: () => (stream.current as unknown as { tape?: MediaRecorder })?.tape?.stop() };
}

/** Music, or pictures and videos, from the computer or from a link. */
export function OwnFiles({ kind, now = "", onPick, onTop }: { kind: Kind; now?: string; onPick: (id: string) => void; /** Puts a picture on top of the chosen scene. */ onTop?: (id: string) => void }) {
  const music = kind === "music";
  const [link, setLink] = useState(isLink(now) ? now : "");
  const [kept, setKept] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const look = () => void ownNames().then((all) => setKept(all.filter(music ? isMusicFile : isMedia)), () => {});
  useEffect(look, [music]);
  const run = async (job: () => Promise<string>) => {
    setBusy(true);
    setProblem("");
    try { onPick(await job()); look(); } catch (e) { setProblem(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const take = (file?: File) => file && void run(() => (music ? addMusic(file) : addMedia(file)));
  const takeAll = (files: FileList | null) => void (async () => { for (const f of [...(files ?? [])].slice(0, onTop ? 20 : 1)) await run(() => (music ? addMusic(f) : addMedia(f))); })();
  const recorder = useRecorder(take, setProblem);
  return (
    <div className="grid gap-5">
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); takeAll(e.dataTransfer.files); }} className={`grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed p-7 text-center focus-within:ring-2 focus-within:ring-ring hover:bg-muted/50 ${over ? "border-video bg-muted/50" : ""} ${busy ? "opacity-60" : ""}`}>
        <Upload className="mb-1 size-6 text-muted-foreground" />
        <span className="font-semibold">{busy ? "One moment…" : onTop ? "Upload, or drop files here" : "Choose a file, or drop it here"}</span>
        <span className="text-sm text-muted-foreground">{music ? "MP3, M4A, OGG, WAV or FLAC." : "A picture or a video: PNG, JPG, WebP, SVG, MP4, WebM or MOV."} {local ? "It is put beside your film." : "It stays in this browser and is not uploaded."}</span>
        <input type="file" accept={music ? "audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" : "image/*,video/*,.svg,.mov"} multiple={!!onTop} className="sr-only" disabled={busy} onChange={(e) => { takeAll(e.target.files); e.target.value = ""; }} />
      </label>
      {!music && "mediaDevices" in navigator && "getDisplayMedia" in navigator.mediaDevices && (
        <Button variant="outline" size="lg" disabled={busy} onClick={() => (recorder.on ? recorder.stop() : void recorder.start())} aria-pressed={recorder.on}>{recorder.on ? <><Square className="fill-video text-video" /> Stop the recording</> : <><MonitorDot /> Record your screen</>}</Button>
      )}
      <form onSubmit={(e) => { e.preventDefault(); const id = link.trim(); void run(async () => { await (music ? tryMusic(id) : mediaOf(id)); return id; }); }}>
        <label htmlFor={`${kind}-link`} className="mb-2 block font-semibold">Or a link to {music ? "a sound file" : "a picture or a video file"}</label>
        <div className="flex gap-2">
          <span className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><Link2 className="size-4 shrink-0 text-muted-foreground" /><input id={`${kind}-link`} type="url" required pattern="https://.*" value={link} onChange={(e) => setLink(e.target.value)} placeholder={music ? "https://example.com/song.mp3" : "https://example.com/photo.jpg"} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></span>
          <Button type="submit" size="lg" disabled={busy || !link.trim()}>Use it</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Not every website lets other pages load its files. Then download it and choose it above.</p>
      </form>
      {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
      {!!kept.length && (
        <div>
          <p className="mb-2 font-semibold">In this browser</p>
          <ul className={music ? "grid gap-1" : "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2"}>{kept.map((name) => (
            <li key={name} className={`overflow-hidden rounded-lg border ${music ? "flex items-center gap-1" : ""}`}>
              <button type="button" draggable={!!onTop} onDragStart={(e) => carry(e, "own", name)} onClick={() => onPick(name)} title={onTop ? `${name}. Click to add it as a scene, or drag it to the timeline` : name} className={`min-w-0 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${music ? "flex flex-1 items-center gap-2.5 rounded-lg px-3 py-2" : "block w-full"}`}>
                {music ? <Music className="size-4 shrink-0 text-muted-foreground" /> : <span className="block aspect-video bg-muted"><Thumb name={name} /></span>}
                <span className={`truncate ${music ? "" : "block px-2 pt-1.5"}`}>{!music && /\.(mp4|webm|mov|m4v)$/i.test(name) && <Video className="mr-1.5 inline size-3.5 text-muted-foreground" />}{name}</span>{music && name === now && <span className="ml-auto text-xs text-muted-foreground">In this film</span>}
              </button>
              {onTop && <Button variant="ghost" size="xs" className="ml-1" title="Put it on top of the chosen scene" onClick={() => onTop(name)}>On top</Button>}
              <Button variant="ghost" size={music ? "icon" : "icon-xs"} aria-label={`Remove ${name} from this browser`} title="Remove it from this browser" onClick={() => void dropOwn(name).then(look)}><Trash2 /></Button>
            </li>
          ))}</ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{music ? "Only use music that you may use: your own, or with a licence for your film. It gets as loud as the music that is here already, and quieter while somebody speaks." : "A video is heard in scenes in which nobody speaks. Only use pictures and videos that you may use."}</p>
    </div>
  );
}
