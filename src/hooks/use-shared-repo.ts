"use client";

import { useCallback, useEffect, useRef } from "react";
import { onSharedRepo, sharedRepo, shownRepos } from "@/lib/shared-repo";
import { useSession } from "@/stores/session";
import { useUi } from "@/stores/ui";
import { selectChanged, splitKey, useWorkspace } from "@/stores/workspace";
import { useMeQuery } from "./use-queries";

/** In Md2Magic: the list only shows the repository of all apps, and any where work is not committed yet. */
export function useSharedRepo() {
  const login = useMeQuery().data?.user?.login ?? "";
  const loaded = useWorkspace((s) => s.repos.length > 0);
  const share = useCallback((name: string) => {
    const s = useWorkspace.getState();
    if (!login || !s.repos.some((r) => r.id === name)) return;
    const busy = [s.activeKey, ...selectChanged(s)].filter(Boolean).map((k) => splitKey(k).repo);
    useSession.getState().selectRepos(login, shownRepos(name, busy));
    useUi.getState().set({ repoView: name });
    s.toggleExpanded(name, true);
  }, [login]);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !login || !loaded) return;
    done.current = true;
    share(sharedRepo());
  }, [login, loaded, share]);
  useEffect(() => onSharedRepo(share), [share]);
}
