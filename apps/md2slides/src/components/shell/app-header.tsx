"use client";

import Link from "next/link";
import { useDeck } from "@/app-shell/deck-context";
import { AppLogo } from "@/components/brand/logo";
import { Icon } from "@/components/common/icon";
import { Button } from "@/components/ui/button";
import { PaneSwitch } from "@/features/editor/editor-toolbar";
import { useDeckActions } from "@/hooks/use-deck-actions";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { useDrafts } from "@/stores/drafts";
import { useUi } from "@/stores/ui";
import { useWorkspace } from "@/stores/workspace";
import { AppSwitcher } from "./app-switcher";
import { CommitButton } from "./commit-button";
import { UserMenu } from "./user-menu";

/** Above an open deck: where you are on the left; export, share, commit and present on the right. On phones it is on every page. */
export function AppHeader() {
  const { key, repo: activeRepo, path } = useDeck();
  const { view, setView, toggleSidebar, openModal } = useUi();
  const edited = useWorkspace((s) => !!s.activeKey && s.files[s.activeKey] !== s.orig[s.activeKey]);
  const draft = useDrafts((s) => s.status);
  const actions = useDeckActions();
  const inDeck = view === "editor" && !!key;
  return (
    <header className="relative flex h-14 shrink-0 items-center gap-1.5 border-b border-border bg-background px-3">
      <AppSwitcher />
      <Link href="/" title={`${BRAND.name} home`} aria-label={`${BRAND.name} home`} className={cn("shrink-0 items-center rounded-lg", inDeck ? "hidden sm:flex" : "flex")}>
        <AppLogo name={!inDeck} />
      </Link>
      <Button variant="ghost" size="icon" className="text-muted-foreground min-[761px]:hidden" onClick={toggleSidebar} aria-label="Toggle sidebar" title="Toggle sidebar">
        <Icon name="sidebar-simple" className="text-lg" />
      </Button>
      {inDeck && (
        <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <button type="button" onClick={() => setView("repo", activeRepo)} title={`Back to all decks in ${activeRepo}`} className="hidden h-8 shrink-0 items-center rounded-md px-2 text-muted-foreground hover:bg-accent hover:text-foreground md:flex">
            {activeRepo.split("/")[1]}
          </button>
          <span aria-hidden className="hidden text-muted-foreground/60 md:inline">/</span>
          <span className="truncate font-medium" title={path}>{path.split("/").pop()}</span>
          <span
            role="status"
            className={cn("hidden shrink-0 items-center gap-1.5 pl-1.5 text-xs lg:flex", edited && draft === "failed" ? "text-amber-400" : "text-muted-foreground")}
            title={edited ? "Uncommitted edits are kept in this browser until you push them" : "Nothing to commit"}
          >
            {edited && draft === "failed" ? <><Icon name="warning" /> Draft not saved</> : edited && draft === "saving" ? "Saving…" : <><Icon name="check" /> {edited ? "Draft saved" : "Saved"}</>}
          </span>
        </div>
      )}
      <div className="flex-1" />
      {inDeck && (
        // In the middle of the window where there is room, else in the row.
        <div className="shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          <PaneSwitch />
        </div>
      )}
      {inDeck && (
        <>
          <Button variant="ghost" className="hidden h-9 gap-1.5 px-2.5 text-[13px] md:inline-flex" aria-label="Export" title="Export as HTML presentation, PDF, PowerPoint or Markdown" onClick={() => openModal("export")}>
            <Icon name="export" /> <span className="hidden xl:inline">Export</span>
          </Button>
          <Button variant="ghost" className="h-9 gap-1.5 px-2.5 text-[13px]" title="Share a view-only link" aria-label="Share" onClick={() => openModal("share")}>
            <Icon name="share-network" /> <span className="hidden xl:inline">Share</span>
          </Button>
        </>
      )}
      <CommitButton />
      {inDeck && (
        <Button className="h-9 gap-1.5 px-3.5 text-[13px] font-semibold" title="Present from this slide (⌘↵)" aria-label="Present" onClick={() => actions.present()}>
          <Icon name="play" /> <span className="hidden sm:inline">Present</span>
        </Button>
      )}
      {!inDeck && (
        <span className="ml-1 flex">
          <UserMenu />
        </span>
      )}
    </header>
  );
}
