import { useQuery } from "@tanstack/react-query";
import { GitBranch, Globe, Upload } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { voiceHomeQuery, type VoicePlace } from "@/lib/api";
import { nameOf } from "@/lib/voices";

/** Asks before anything is written to someone's repository. `fresh`: how many lines are new since the voice was saved. */
export function SaveVoice({ repo, file, voice, lines, fresh, bytes, onSave, onClose }: { repo: string; file: string; voice: string; lines: number; fresh?: number; bytes: number; onSave(to: VoicePlace): void; onClose(): void }) {
  const home = useQuery(voiceHomeQuery(repo, file)).data;
  const [chosen, setTo] = useState<VoicePlace>("main");
  // One beside the file is what everyone gets, so it is replaced there.
  const to = home?.beside ? "main" : chosen;
  const branch = home?.branch ?? "main";
  const places: [VoicePlace, string, string][] = [
    ["main", `${branch}, beside the file`, `Adds one commit with ${file.split("/").pop()}.voice. If ${branch} is deployed by itself, that may start a deployment.`],
    ["branch", "md2magic-voice, a branch of its own", `${branch} and its history stay as they are.`],
  ];
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
          <Dialog.Title className="font-display text-xl font-bold tracking-tight text-balance">{fresh ? "The text has changed. Update its voice?" : "Upload the voice to GitHub?"}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            {fresh
              ? `${fresh} of ${lines} sentences ${fresh === 1 ? "is" : "are"} new since the voice was saved. Only ${fresh === 1 ? "that one is" : "those are"} made again. Then the saved voice is replaced, so that everyone hears the new text.`
              : "Everyone who can open this file then hears it at once, without making it again."}
          </Dialog.Description>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-muted/50 p-3 text-sm">
            <dt className="text-muted-foreground">Repository</dt><dd className="min-w-0 break-words">{repo}</dd>
            <dt className="text-muted-foreground">File</dt><dd className="min-w-0 break-words">{file}</dd>
            <dt className="text-muted-foreground">Voice</dt><dd>{nameOf(voice)}, {lines} sentences{fresh ? "" : `, about ${(bytes / 1e6).toFixed(1)} MB`}</dd>
          </dl>
          {home?.beside ? <p className="mt-4 text-sm">It replaces the voice beside the file, on <b>{branch}</b>.</p> : (
            <fieldset className="mt-4">
              <legend className="text-sm font-medium">Where to save it</legend>
              <div className="mt-2 grid gap-2">
                {places.map(([id, name, about]) => (
                  <label key={id} className="flex cursor-pointer gap-3 rounded-xl border p-3 text-sm has-checked:border-blue-500 has-checked:bg-blue-500/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                    <input type="radio" name="place" className="mt-0.5 size-4 shrink-0 accent-blue-500 outline-none" checked={to === id} onChange={() => setTo(id)} />
                    <span className="min-w-0"><span className="flex items-center gap-1.5 font-medium"><GitBranch className="size-3.5 shrink-0" aria-hidden /> {name}</span><span className="mt-0.5 block text-muted-foreground">{about}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {home?.public && <p className="mt-3 flex gap-2 text-sm text-muted-foreground"><Globe className="mt-0.5 size-4 shrink-0" aria-hidden /> This repository is public, so anyone can download the voice.</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={onClose}>{fresh ? "Not now" : "Cancel"}</Button>
            <Button onClick={() => onSave(to)}><Upload /> {fresh ? "Update and upload" : "Upload to GitHub"}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
