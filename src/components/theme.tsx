import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { SmoothToggle } from "@/components/page-buttons";
import { Button } from "@/components/ui/button";

const listeners = new Set<() => void>();
export const useDark = () => useSyncExternalStore((l) => { listeners.add(l); return () => void listeners.delete(l); }, () => document.documentElement.classList.contains("dark"));
export function setDark(dark: boolean, keep = true) {
  document.documentElement.className = dark ? "dark" : "light";
  if (keep) try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* It is only for this visit then. */ }
  listeners.forEach((l) => l());
}
export function ThemeToggle() {
  const dark = useDark();
  return <><SmoothToggle className="text-foreground/80 hover:text-foreground" /><Button variant="ghost" size="icon" aria-label={dark ? "Use the light theme" : "Use the dark theme"} title={dark ? "Light theme" : "Dark theme"} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button></>;
}
