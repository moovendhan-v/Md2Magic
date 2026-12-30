"use client";

/* eslint-disable @next/next/no-img-element -- GitHub avatar URL */
import { Icon } from "@/components/common/icon";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useMeQuery } from "@/hooks/use-queries";
import { useSignOut } from "@/hooks/use-sign-out";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";
import { AppItems } from "./app-switcher";

export function Avatar({ size = 28 }: { size?: number }) {
  const me = useMeQuery().data?.user;
  if (me?.avatar) return <img src={me.avatar} alt={me.login} width={size} height={size} className="rounded-full" style={{ width: size, height: size }} />;
  return (
    <span className="grid place-items-center rounded-full bg-slides-field text-[11px] font-bold text-white" style={{ width: size, height: size }}>
      {(me?.login ?? "?").slice(0, 2).toUpperCase()}
    </span>
  );
}

/** `named` shows the name beside the picture. */
export function UserMenu({ named }: { named?: boolean }) {
  const setView = useUi((s) => s.setView);
  const openModal = useUi((s) => s.openModal);
  const me = useMeQuery().data?.user;
  const signOut = useSignOut();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("outline-none focus-visible:ring-2 focus-visible:ring-ring", named ? "flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 text-sm hover:bg-muted aria-expanded:bg-muted" : "rounded-full")} aria-label="Account menu">
        <Avatar />
        {named && <span className="min-w-0 truncate">{me?.login}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal text-zinc-400">@{me?.login}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setView("profile")}>
          <Icon name="user-circle" /> Profile & GitHub
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setView("templates")}>
          <Icon name="squares-four" /> Templates
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => openModal("shortcuts")}>
          <Icon name="keyboard" /> Keyboard shortcuts
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Switch app</DropdownMenuLabel>
        <AppItems />
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="text-red-400 focus:text-red-400">
          <Icon name="sign-out" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
