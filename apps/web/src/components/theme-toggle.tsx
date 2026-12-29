import { Moon, Mouse, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { setSmooth, useIsSmooth } from "@/lib/smooth";

export function SmoothToggle() {
  const smooth = useIsSmooth();
  return (
    <Button variant="ghost" size="icon" aria-pressed={smooth} aria-label="Smooth scrolling" title={`Smooth scrolling is ${smooth ? "on" : "off"}`} onClick={() => setSmooth(!smooth)} className={`relative hidden md:size-10 md:[&_svg]:size-5 md:pointer-fine:inline-flex ${smooth ? "" : "text-muted-foreground"}`}>
      <Mouse />
      {!smooth && <span aria-hidden className="absolute h-px w-6 -rotate-45 bg-current" />}
    </Button>
  );
}

/** How the site looks and moves. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <>
      <SmoothToggle />
      <Button variant="ghost" size="icon" className="md:size-10 md:[&_svg]:size-5" aria-label={dark ? "Use the light theme" : "Use the dark theme"} title={dark ? "Light theme" : "Dark theme"} onClick={() => setTheme(dark ? "light" : "dark")}>
        {dark ? <Sun /> : <Moon />}
      </Button>
    </>
  );
}
