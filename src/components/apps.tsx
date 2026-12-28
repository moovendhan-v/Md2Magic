import { Database, FileText, LayoutGrid, type LucideIcon, Network, Presentation, Webhook } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Button } from "@/components/ui/button";

/* The apps that belong together, in the same menu as in the others. md2db and md2api have the same file. */
const APPS: [name: string, makes: string, url: string, icon: LucideIcon, tile: string][] = [
  ["Md2Magic", "Dashboard", "https://md2magic.cybertechmind.com/dashboard", LayoutGrid, "bg-zinc-700 text-white"],
  ["md2docs", "Documents", "https://md2docs.cybertechmind.com/app", FileText, "bg-amber-500 text-zinc-950"],
  ["md2slides", "Decks", "https://md2slides.cybertechmind.com/app", Presentation, "bg-blue-600 text-white"],
  ["md2arch", "Diagrams", "https://md2arch.cybertechmind.com/app", Network, "bg-violet-600 text-white"],
  ["md2db", "Databases", "https://md2db.cybertechmind.com", Database, "bg-emerald-700 text-white"],
  ["md2api", "APIs", "https://md2api.cybertechmind.com", Webhook, "bg-cyan-700 text-white"],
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
