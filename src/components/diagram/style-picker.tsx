"use client";

import { Palette as PaletteIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { parse } from "@/domain/dsl/parse";
import { layout } from "@/domain/layout";
import { viewBox } from "@/domain/layout/types";
import { LOOKS } from "@/domain/looks/looks";
import { PALETTES } from "@/domain/render/palette";
import { DiagramScene } from "./diagram-scene";
import { paletteOf } from "@/domain/looks/palette";

const SAMPLE = `group app "App" {
  web "Website" [icon: browser]
  api "Orders" [icon: server]
}
group data "Data" {
  db "Database" [icon: database]
}
web -> api
api -> db
`;
const STYLES: [id: string, name: string, about: string][] = [["", "Plain", "The usual look, light or dark like the page"], ...Object.entries(LOOKS).map(([id, l]): [string, string, string] => [id, l.name, l.about])];

function Sample({ style }: { style: string }) {
  const source = style ? `style: ${style}\n${SAMPLE}` : SAMPLE;
  const { data: scene } = useQuery({ queryKey: ["scene", source], queryFn: () => layout(parse(source).diagram), staleTime: Infinity, gcTime: Infinity });
  const { resolvedTheme } = useTheme();
  const palette = paletteOf(style, PALETTES[resolvedTheme === "dark" ? "dark" : "light"]);
  return (
    <span aria-hidden className="block h-20 w-full overflow-hidden rounded-md border p-1" style={{ background: palette.background }}>
      {scene && <svg className="size-full" viewBox={viewBox(scene)}><DiagramScene scene={scene} palette={palette} /></svg>}
    </span>
  );
}

/** How the diagram looks. Each choice shows itself. */
export function StylePicker({ style = "", onStyle }: { style?: string; onStyle(style: string): void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Style" title="Style: how the diagram looks" className={style ? "text-primary" : ""}><PaletteIcon /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="max-h-(--radix-dropdown-menu-content-available-height) w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto p-2">
        <DropdownMenuRadioGroup value={style} onValueChange={onStyle} className="grid grid-cols-2 gap-1 sm:grid-cols-3">
          {STYLES.map(([id, name, about]) => (
            <DropdownMenuRadioItem key={id} value={id} className="flex-col items-stretch gap-1.5 rounded-lg p-2 pr-2 data-[state=checked]:bg-accent data-[state=checked]:ring-2 data-[state=checked]:ring-primary [&>span:first-child:not([aria-hidden])]:hidden">
              <Sample style={id} />
              <span>
                <span className="block text-sm font-medium">{name}</span>
                <span className="block text-xs leading-snug text-muted-foreground">{about}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
