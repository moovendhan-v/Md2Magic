import { Check, ChevronDown, Clapperboard, Copy, Download, FileDown, FileText, FolderGit2, Loader2, MessageSquareText } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { Few } from "@/components/controls";
import { Button } from "@/components/ui/button";
import type { Kind } from "@/lib/save";
import { pixels, type Size } from "@/lib/sizes";

/** Everything that leaves the app: which images, as what, and where to. */
export function Export({ count, size, kind, onKind, scale, onScale, work, onOne, onAll, onCopy, onPdf, onVideo, onText, onGitHub, caption }: {
  onGitHub?: () => void;
  count: number; size: Size; kind: Kind; onKind: (k: Kind) => void; scale: number; onScale: (n: number) => void; /** How much is done, from 0 to 1. */ work: number | null;
  onOne: () => void; onAll: () => void; onCopy: () => Promise<void>; /** Only where several pages are one post. */ onPdf?: () => void; onVideo: () => void; onText: () => void; caption: string;
}) {
  const [what, setWhat] = useState<"all" | "one">("all");
  const [done, setDone] = useState("");
  const said = (id: string, job: Promise<unknown>) => void job.then(() => { setDone(id); setTimeout(() => setDone(""), 1800); }, () => {});
  const all = count > 1 && what === "all";
  const row = "flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";
  return (
    <Popover.Root>
      <Popover.Trigger asChild><Button disabled={!count} className="bg-field text-white hover:bg-field/85">{work !== null ? <Loader2 className="animate-spin" /> : <Download />} {work ? `${Math.round(work * 100)}%` : "Export"} <ChevronDown /></Button></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={8} aria-label="Export" className="z-50 max-h-(--radix-popover-content-available-height) w-80 max-w-[94vw] overflow-y-auto rounded-xl border bg-popover p-3 text-popover-foreground shadow-xl outline-none">
          <div className="grid gap-2.5">
            {count > 1 && <Few label="Which images" value={what} of={[["all", `All ${count} files`], ["one", "Only this one"]]} onPick={setWhat} />}
            <Few label="Kind of file" value={kind} of={[["png", "PNG"], ["jpg", "JPG"], ["webp", "WebP"]]} onPick={onKind} />
            <Few label="How many pixels" value={String(scale)} of={[["1", "Usual size"], ["2", "Twice as sharp"]]} onPick={(v) => onScale(Number(v))} />
            <p className="px-1 text-xs text-muted-foreground">{all ? "One ZIP with a folder for each size." : `${size.name}, ${pixels({ ...size, w: size.w * scale, h: size.h * scale })}.`} {kind === "png" ? "PNG is the sharpest, and can be opened here again." : kind === "jpg" ? "JPG is small, and good for photos." : "WebP is the smallest, for websites."}</p>
            <Button size="lg" disabled={work !== null} onClick={all ? onAll : onOne} className="bg-field text-white hover:bg-field/85">{work !== null ? <Loader2 className="animate-spin" /> : <Download />} Download</Button>
          </div>
          <div className="mt-3 border-t pt-2">
            <button type="button" className={row} onClick={() => said("image", onCopy())}>{done === "image" ? <Check /> : <Copy />} {done === "image" ? "Copied" : "Copy this image"}</button>
            {onPdf && <button type="button" className={row} disabled={work !== null} onClick={onPdf}><FileText /> PDF for a LinkedIn carousel</button>}
            {caption && <button type="button" className={row} onClick={() => said("text", navigator.clipboard.writeText(caption))}>{done === "text" ? <Check /> : <MessageSquareText />} {done === "text" ? "Copied" : "Copy the text of the post"}</button>}
            <button type="button" className={row} onClick={onVideo}><Clapperboard /> Make a video of it</button>
            {onGitHub && <Popover.Close asChild><button type="button" className={row} onClick={onGitHub}><FolderGit2 /> Save to GitHub</button></Popover.Close>}
            <button type="button" className={row} onClick={onText}><FileDown /> Save the Markdown</button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
