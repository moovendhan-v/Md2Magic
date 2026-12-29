import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { AppNav } from "@/components/app-nav";
import { AppSwitcher } from "@/components/app-switcher";
import { Logo } from "@/components/brand";
import { FileList } from "@/components/file-list";
import { Finder } from "@/components/finder";
import { NewTiles } from "@/components/new-tiles";
import { RecentFiles } from "@/components/recent-files";
import { RepoList } from "@/components/repo-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { chooseRepo, useChosenRepo } from "@/lib/chosen";
import { meQuery, reposQuery } from "@/lib/api";

export function Dashboard() {
  const { user } = useSuspenseQuery(meQuery).data;
  const { repo, show } = useSearch({ from: "/dashboard" });
  const repos = useQuery(reposQuery);
  const chosen = useChosenRepo();
  // What is open here is what the other apps open with.
  useEffect(() => { if (repo) chooseRepo(repo); }, [repo]);
  if (!user) return null;
  // Wide windows show both sides, so the chosen repository is open from the start, or the last pushed one.
  const current = repo ?? (chosen && repos.data?.some((r) => r.id === chosen) ? chosen : repos.data?.[0]?.id);
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex h-14 shrink-0 items-center gap-1.5 border-b px-3">
        <AppSwitcher />
        <Logo short />
        <span className="mx-1.5 h-5 w-px bg-border max-lg:hidden" aria-hidden />
        <AppNav />
        <span className="flex-1" />
        <Finder user={user.login} repo={current} />
        <ThemeToggle />
        <UserMenu user={user} />
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[17rem_minmax(0,1fr)] lg:content-stretch">
        <aside className={`min-h-0 p-4 lg:border-r lg:p-3 ${repo ? "max-lg:hidden" : ""}`}>
          <div className="mb-6 empty:hidden lg:hidden"><RecentFiles user={user.login} /></div>
          <RepoList current={current} />
        </aside>
        <main className={`min-h-0 lg:overflow-y-auto ${repo ? "" : "max-lg:hidden"}`}>
          {current && (
            <div className="mx-auto max-w-6xl space-y-7 p-4 pb-12 sm:p-6 lg:px-8">
              <div className="empty:hidden max-lg:hidden"><RecentFiles user={user.login} /></div>
              <FileList key={current} user={user.login} repo={current} show={show}><NewTiles repo={current} /></FileList>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
