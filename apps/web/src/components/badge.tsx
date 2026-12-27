import { BadgeCheck, Check, Copy, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { badgeOf, type OnGitHub } from "@/lib/on-github";

/** The picture itself, and what to paste to get it. */
export function Badge({ at }: { at: OnGitHub }) {
  const [state, setState] = useState<"" | "Copied" | "Not copied">("");
  const code = badgeOf(at);
  const copy = async () => {
    setState(await navigator.clipboard.writeText(code).then(() => "Copied" as const, () => "Not copied" as const));
    setTimeout(() => setState(""), 2000);
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Paste this into the README on GitHub. Who clicks the badge gets this file as a page, with its tour. It always shows the newest text of the main branch.</p>
      <img src="/_md2magic/badge.svg" alt="Take a tour" width={136} height={28} />
      <div className="flex gap-2">
        <textarea readOnly aria-label="Markdown of the badge" rows={3} value={code} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 resize-none rounded-lg border border-input bg-background px-2.5 py-2 font-mono text-xs break-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
        <Button size="lg" variant="outline" className="w-28 shrink-0" onClick={() => void copy()}>{state === "Copied" ? <Check /> : <Copy />} <span aria-live="polite">{state || "Copy"}</span></Button>
      </div>
    </div>
  );
}

export function BadgeButton({ at }: { at: OnGitHub }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild><Button size="lg" variant="outline" className="px-4"><BadgeCheck /> Badge</Button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
          <div className="mb-2 flex items-start justify-between gap-4">
            <Dialog.Title className="font-display text-xl font-bold tracking-tight">A badge for your README</Dialog.Title>
            <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close" className="-mt-0.5 -mr-1.5"><X /></Button></Dialog.Close>
          </div>
          <Badge at={at} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
