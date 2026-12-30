import { Clapperboard, Database, FileText, Image, LayoutGrid, type LucideIcon, Network, Presentation, Webhook } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Button } from "@/components/ui/button";

const HUB = "md2magic.cybertechmind.com";
/** Whoever came from Md2Magic stays under its address, where one sign-in is enough for all apps. */
const at = (id: string) => `https://${location.hostname.endsWith(`.${HUB}`) ? `${id}.${HUB}` : `md2${id}.cybertechmind.com`}`;

/* The apps that belong together, in the same menu as in the others. md2db and md2api have the same file. */
const APPS: [name: string, makes: string, url: string, icon: LucideIcon, tile: string][] = [
  ["Md2Magic", "Dashboard", `https://${HUB}/dashboard`, LayoutGrid, "bg-zinc-700 text-white"],
  ["md2docs", "Documents", `${at("docs")}/app`, FileText, "bg-amber-500 text-zinc-950"],
  ["md2slides", "Decks", `${at("slides")}/app`, Presentation, "bg-blue-600 text-white"],
  ["md2arch", "Diagrams", `${at("arch")}/app`, Network, "bg-violet-600 text-white"],
  ["md2db", "Databases", at("db"), Database, "bg-emerald-700 text-white"],
  ["md2api", "APIs", at("api"), Webhook, "bg-cyan-700 text-white"],
  ["md2video", "Videos", `${at("video")}/app`, Clapperboard, "bg-rose-600 text-white"],
  ["md2image", "Images", `${at("image")}/app`, Image, "bg-fuchsia-600 text-white"],
];

export function AppSwitcher({ here }: { here: "md2db" | "md2api" }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild><Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground" aria-label="Switch app" title="Switch app"><LayoutGrid /></Button></DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content aria-label="Switch app" align="start" sideOffset={6} className="z-50 w-64 max-w-[90vw] rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg">
          {APPS.map(([name, makes, url, Icon, tile]) => (
            <DropdownMenu.Item key={name} asChild>
              <a href={url} aria-current={name === here ? "true" : undefined} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 outline-none data-highlighted:bg-muted">
                <span className={`grid size-7 shrink-0 place-items-center rounded-md ${tile}`}><Icon className="size-4" /></span>
                <span className="min-w-0 flex-1">{name}</span>
                <span className="text-xs text-muted-foreground">{name === here ? "You are here" : makes}</span>
              </a>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
