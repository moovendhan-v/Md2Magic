import { Moon, Sun } from "lucide-react";
import { useDocStore } from "@/store/useDocStore";

export default function ThemeButton() {
  const dark = useDocStore((s) => s.dark);
  const setDark = useDocStore((s) => s.setDark);
  return (
    <button type="button" aria-label="Toggle dark mode" title={dark ? "Light" : "Dark"} onClick={() => setDark(!dark, true)}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
      {dark ? <Sun className="h-[17px] w-[17px]" /> : <Moon className="h-[17px] w-[17px]" />}
    </button>
  );
}
