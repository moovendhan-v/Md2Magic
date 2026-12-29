import { Link2, Music, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { local } from "@/lib/local";
import { dropOwn, isLink, ownNames } from "@/lib/own";
import { isMusicFile } from "@/lib/film";
import { addMusic, tryMusic } from "@/lib/sound";

/** Music from the computer or from a link. */
export function OwnMusic({ now, onPick, onClose }: { now: string; onPick: (id: string) => void; onClose: () => void }) {
  const [link, setLink] = useState(isLink(now) ? now : "");
  const [kept, setKept] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const look = () => void ownNames().then((all) => setKept(all.filter(isMusicFile)), () => {});
  useEffect(look, []);
  const run = async (job: () => Promise<string>) => {
    setBusy(true);
    setProblem("");
    try { onPick(await job()); } catch (e) { setProblem(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const take = (file?: File) => file && void run(() => addMusic(file));
  return (
    <Window title="Music of your own" onClose={onClose}>
      <div className="grid gap-6">
        <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }} className={`grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed p-8 text-center focus-within:ring-2 focus-within:ring-ring hover:bg-muted/50 ${over ? "border-video bg-muted/50" : ""}`}>
          <Upload className="mb-1 size-6 text-muted-foreground" />
          <span className="font-semibold">Choose a file, or drop it here</span>
          <span className="text-sm text-muted-foreground">MP3, M4A, OGG, WAV or FLAC. {local ? "It is put beside your film." : "It stays in this browser and is not uploaded."}</span>
          <input type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" className="sr-only" disabled={busy} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await tryMusic(link.trim()); return link.trim(); }); }}>
          <label htmlFor="music-link" className="mb-2 block font-semibold">Or a link to a sound file</label>
          <div className="flex gap-2">
            <span className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><Link2 className="size-4 shrink-0 text-muted-foreground" /><input id="music-link" type="url" required pattern="https://.*" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com/song.mp3" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></span>
            <Button type="submit" size="lg" disabled={busy || !link.trim()}>Use it</Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Not every website lets other pages load its files. Then download it and choose it above.</p>
        </form>
        {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
        {!!kept.length && (
          <div>
            <p className="mb-2 font-semibold">In this browser</p>
            <ul className="grid gap-1">{kept.map((name) => (
              <li key={name} className="flex items-center gap-1 rounded-lg border">
                <button type="button" onClick={() => onPick(name)} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Music className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{name}</span>{name === now && <span className="ml-auto text-xs text-muted-foreground">In this film</span>}</button>
                <Button variant="ghost" size="icon" aria-label={`Remove ${name} from this browser`} title="Remove it from this browser" onClick={() => void dropOwn(name).then(look)}><Trash2 /></Button>
              </li>
            ))}</ul>
          </div>
        )}
        <p className="text-xs text-muted-foreground">Only use music that you may use: your own, or with a licence for your film. It gets as loud as the music that is here already, and quieter while somebody speaks.</p>
      </div>
    </Window>
  );
}
