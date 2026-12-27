import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { englishName } from "@/lib/languages";

/** Why there is no video of a tour in another language. */
export function OnlyEnglish({ lang, onClose }: { lang: string; onClose(): void }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
          <Dialog.Title className="font-display text-xl font-bold tracking-tight text-balance">Videos are only in English for now</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">A video needs one of the natural voices, and they only speak English. The {englishName(lang)} voice of a device can't be recorded. You can still take the tour here.</Dialog.Description>
          <div className="mt-5 flex justify-end"><Button onClick={onClose}>OK</Button></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
