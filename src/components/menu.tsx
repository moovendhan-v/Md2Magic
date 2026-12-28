import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { program, tell } from "@/lib/host";

export function Menu({ button, items, label }: { button: ReactNode; items: [string, () => void][]; label: string }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{button}</DropdownMenu.Trigger>
      <DropdownMenu.Portal><DropdownMenu.Content aria-label={label} align="end" sideOffset={6} className="z-50 min-w-52 rounded-xl border bg-popover p-1 text-sm shadow-lg">{items.map(([name, run]) => <DropdownMenu.Item key={name} onSelect={run} className="cursor-default rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-muted">{name}</DropdownMenu.Item>)}</DropdownMenu.Content></DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
export function download(data: string | Blob, name: string) {
  if (program()) return void new Response(data).arrayBuffer().then((b) => tell({ type: "save", name, data: new Uint8Array(b) }));
  const url = URL.createObjectURL(typeof data === "string" ? new Blob([data], { type: "text/plain" }) : data);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
