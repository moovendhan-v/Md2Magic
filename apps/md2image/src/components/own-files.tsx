import { Link2, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { carry } from "@/lib/drag";
import { isPictureFile } from "@/lib/doc";
import { local } from "@/lib/local";
import { mediaOf } from "@/lib/media";
import { dropOwn, isLink, keepOwn, ownFile, ownNames } from "@/lib/own";

/** Keeps a picture, if it can be read, and gives back its name. */
export async function addPicture(file: File) {
  const named = isPictureFile(file.name) ? file : new File([file], `${file.name.replace(/\.\w+$/, "") || "picture"}.${/svg/.test(file.type) ? "svg" : file.type.split("/")[1] ?? "png"}`, { type: file.type });
  if (!isPictureFile(named.name)) throw new Error("The name of the file has to end with .png, .jpg, .webp, .gif, .avif or .svg.");
  const name = await keepOwn(named);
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
  return url ? <img src={url} alt="" className="size-full object-cover" /> : null;
}

/** Pictures from the computer or from a link. */
export function OwnFiles({ now = "", drag, onPick }: { now?: string; /** They can be dragged to the image. */ drag?: boolean; onPick: (id: string) => void }) {
  const [link, setLink] = useState(isLink(now) ? now : "");
  const [kept, setKept] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const look = () => void ownNames().then((all) => setKept(all.filter(isPictureFile)), () => {});
  useEffect(look, []);
  const run = async (job: () => Promise<string>) => {
    setBusy(true);
    setProblem("");
    try { onPick(await job()); look(); } catch (e) { setProblem(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const take = (file?: File) => file && void run(() => addPicture(file));
  return (
    <div className="grid gap-5">
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setOver(false); take(e.dataTransfer.files[0]); }} className={`grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed p-7 text-center focus-within:ring-2 focus-within:ring-ring hover:bg-muted/50 ${over ? "border-brand bg-muted/50" : ""} ${busy ? "opacity-60" : ""}`}>
        <Upload className="mb-1 size-6 text-muted-foreground" />
        <span className="font-semibold">{busy ? "One moment…" : "Choose a picture, or drop it here"}</span>
        <span className="text-sm text-muted-foreground">PNG, JPG, WebP or SVG. {local ? "It is put beside your file." : "It stays in this browser and is not uploaded."}</span>
        <input type="file" accept="image/*,.svg" aria-label="Choose a picture" className="sr-only" disabled={busy} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <form onSubmit={(e) => { e.preventDefault(); const id = link.trim(); void run(async () => { await mediaOf(id); return id; }); }}>
        <label htmlFor="picture-link" className="mb-2 block font-semibold">Or a link to a picture</label>
        <div className="flex gap-2">
          <span className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><Link2 className="size-4 shrink-0 text-muted-foreground" /><input id="picture-link" type="url" required pattern="https://.*" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com/photo.jpg" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></span>
          <Button type="submit" size="lg" disabled={busy || !link.trim()}>Use it</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Not every website lets other pages load its pictures. Then download it and choose it above.</p>
      </form>
      {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
      {!!kept.length && (
        <div>
          <p className="mb-2 font-semibold">In this browser</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">{kept.map((name) => (
            <li key={name} className="overflow-hidden rounded-lg border">
              <button type="button" draggable={drag} onDragStart={(e) => carry(e, "own", name)} onClick={() => onPick(name)} title={name} className="block w-full min-w-0 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                <span className="block aspect-video bg-muted"><Thumb name={name} /></span><span className="block truncate px-2 pt-1.5">{name}</span>
              </button>
              <Button variant="ghost" size="icon-xs" aria-label={`Remove ${name} from this browser`} title="Remove it from this browser" onClick={() => void dropOwn(name).then(look)}><Trash2 /></Button>
            </li>
          ))}</ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Only use pictures that you may use.</p>
    </div>
  );
}
