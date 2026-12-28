"use client";

import { Icon } from "@/components/common/icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";
import { selectChanged, useWorkspace } from "@/stores/workspace";

/** Sends the edited files to GitHub. `wide` fills the side column, and is there only when there is something to send. */
export function CommitButton({ wide }: { wide?: boolean }) {
  const changes = useWorkspace((s) => selectChanged(s).length);
  const openModal = useUi((s) => s.openModal);
  if (wide && !changes) return null;
  return (
    <Button
      variant="outline"
      className={cn("h-9 gap-1.5 border-input bg-transparent px-3 text-[13px]", wide && "w-full", !changes && "text-muted-foreground")}
      onClick={() => openModal("commit")}
      title={changes ? `${changes} edited file${changes === 1 ? "" : "s"} to commit (⌘S)` : "No changes to commit"}
      aria-label={changes ? `Commit ${changes} change${changes === 1 ? "" : "s"}` : "Commit"}
    >
      <Icon name="git-commit" />
      <span className={wide ? undefined : "hidden sm:inline"}>Commit</span>
      {changes > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-black">{changes}</span>}
    </Button>
  );
}
