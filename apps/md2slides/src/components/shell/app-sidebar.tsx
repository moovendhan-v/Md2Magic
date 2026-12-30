"use client";

import Link from "next/link";
import { useDeck } from "@/app-shell/deck-context";
import { AppLogo } from "@/components/brand/logo";
import { Kbd } from "@/components/common/controls";
import { Icon } from "@/components/common/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFileActions } from "@/hooks/use-file-actions";
import { useSync } from "@/hooks/use-sync";
import { BRAND } from "@/lib/brand";
import { sharedRepo } from "@/lib/shared-repo";
import { cn } from "@/lib/utils";
import { useUi, type View } from "@/stores/ui";
import { AppSwitcher } from "./app-switcher";
import { CommitButton } from "./commit-button";
import { FileTree } from "./file-tree";
import { UserMenu } from "./user-menu";

/** Sidebar row; in the rail only its icon, with the name as a tooltip. */
function NavItem({ label, icon, active, onClick, rail, disabled, spin }: { label: string; icon: string; active?: boolean; onClick: () => void; rail: boolean; disabled?: boolean; spin?: boolean }) {
  const button = (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex shrink-0 items-center rounded-lg transition-colors",
        rail ? "size-10 justify-center" : "h-9 gap-2.5 px-2.5 text-sm",
        active ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon name={icon} className={cn(rail ? "text-xl" : "text-lg", active && rail && "text-blue-400", spin && "animate-spin")} />
      {!rail && <span className="leading-none">{label}</span>}
    </button>
  );
  if (!rail) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

const NAV: [string, string, View][] = [
  ["Decks", "files", "repo"],
  ["Editor", "note-pencil", "editor"],
  ["Templates", "squares-four", "templates"],
  ["Diagram playground", "tree-structure", "playground"],
  ["Template studio", "code-block", "studio"],
];

/** A small button beside something else. */
function Tool({ label, icon, onClick, disabled, spin }: { label: string; icon: string; onClick: () => void; disabled?: boolean; spin?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
      <Icon name={icon} className={cn("text-base", spin && "animate-spin")} />
    </button>
  );
}

/** Md2Magic puts the repository of all apps here. */
const SharedRepo = ({ rail }: { rail?: boolean }) => <div data-md2magic-repo={rail ? "rail" : ""} className="empty:hidden" />;

/**
 * The side column: logo, search, pages, repositories and account, as in md2docs.
 * Beside an open deck, which has a header of its own, it folds to icons; on phones it is a drawer.
 */
export function AppSidebar() {
  const { view, setView, width, sidebarOpen, set, openModal, toggleSidebar } = useUi();
  const { key, repo } = useDeck();
  const { newDeck } = useFileActions();
  const { sync, syncing } = useSync();
  const overlay = width <= 760;
  if (!sidebarOpen && overlay) return null;
  const rail = !sidebarOpen;
  const shared = !!sharedRepo();
  const inDeck = view === "editor" && !!key;
  // Without a header above it, the column begins with the logo.
  const top = !inDeck && !overlay;
  const go = (v: View) => (v === "repo" && repo && view === "editor" ? setView(v, repo) : setView(v));
  const search = () => openModal("palette");
  return (
    <>
      {overlay && <div className="fixed inset-x-0 top-14 bottom-0 z-30 bg-black/60" onClick={() => set({ sidebarOpen: false })} />}
      <aside
        aria-label="Navigation"
        className={cn("flex shrink-0 flex-col border-r border-border bg-background transition-[width] duration-200 ease-out motion-reduce:transition-none", rail ? "w-[57px] items-center" : "w-64", overlay && "fixed top-14 bottom-0 left-0 z-40 w-72 overflow-hidden shadow-2xl")}
      >
        {top && (
          <div className={cn("flex shrink-0 items-center gap-1.5 pt-3", rail ? "flex-col" : "px-3")}>
            <AppSwitcher />
            <Link href="/" title={`${BRAND.name} home`} aria-label={`${BRAND.name} home`} className={cn("rounded-lg", rail && "mt-1")}><AppLogo name={!rail} /></Link>
          </div>
        )}
        {!rail && (
          <div className="px-3 pt-3.5 pb-2.5">
            <button type="button" onClick={search} aria-label="Search files and commands" className="flex h-9 w-full items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 text-sm text-muted-foreground hover:border-zinc-600">
              <Icon name="magnifying-glass" className="text-base" />
              <span className="flex-1 text-left">Search</span>
              <Kbd>⌘K</Kbd>
            </button>
          </div>
        )}
        <nav aria-label="Main" className={cn("flex flex-col", rail ? "gap-1.5 py-3" : "gap-0.5 px-3")}>
          {NAV.map(([label, icon, v]) => (
            <NavItem key={v} label={label} icon={icon} rail={rail} active={view === v} onClick={() => go(v)} />
          ))}
          {rail && <NavItem label="Search (⌘K)" icon="magnifying-glass" rail onClick={search} />}
          {rail && <NavItem label="New deck" icon="plus" rail onClick={newDeck} />}
        </nav>
        {rail ? (
          <div className="flex-1" />
        ) : (
          <>
            <div className="flex items-center justify-between pt-5 pr-3.5 pb-1.5 pl-5.5 text-xs font-medium text-muted-foreground">
              <span>{shared ? "Files" : "Repositories"}</span>
              {!shared && <button type="button" title="Choose repositories" aria-label="Choose repositories" onClick={() => set({ modal: "repos" })} className="grid size-7 place-items-center rounded-md hover:bg-accent hover:text-foreground">
                <Icon name="plus" className="text-base" />
              </button>}
            </div>
            <ScrollArea className="min-h-0 flex-1 px-3">
              <FileTree />
            </ScrollArea>
          </>
        )}
        {top && !rail ? (
          <div className="flex shrink-0 flex-col gap-2 p-3">
            <SharedRepo />
            <CommitButton wide />
            <div className="flex items-center gap-0.5">
              <UserMenu named />
              <Tool label={syncing ? "Syncing…" : "Sync with GitHub"} icon="arrows-clockwise" disabled={syncing} spin={syncing} onClick={() => void sync()} />
              <Tool label="Fold to icons" icon="sidebar-simple" onClick={toggleSidebar} />
            </div>
          </div>
        ) : (
          <div className={cn("flex flex-col", rail ? "items-center gap-1.5 py-3" : "gap-0.5 border-t border-border p-2.5")}>
            <SharedRepo rail={rail} />
            {!inDeck && <NavItem label={syncing ? "Syncing…" : "Sync with GitHub"} icon="arrows-clockwise" rail={rail} disabled={syncing} spin={syncing} onClick={() => void sync()} />}
            {inDeck && <NavItem label="Profile and settings" icon="gear-six" rail={rail} onClick={() => setView("profile")} />}
            {!overlay && <NavItem label={rail ? "Show files" : "Fold to icons"} icon="sidebar-simple" rail={rail} onClick={toggleSidebar} />}
            {top && <span className="mt-1"><UserMenu /></span>}
          </div>
        )}
      </aside>
    </>
  );
}
