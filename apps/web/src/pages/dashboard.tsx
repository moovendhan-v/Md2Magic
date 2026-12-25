import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { AppBar } from "@/components/app-bar";
import { Logo } from "@/components/brand";
import { FileList } from "@/components/file-list";
import { RepoList } from "@/components/repo-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { meQuery, reposQuery } from "@/lib/api";

export function Dashboard() {
  const { user } = useSuspenseQuery(meQuery).data;
  const { repo, show } = useSearch({ from: "/dashboard" });
  const repos = useQuery(reposQuery);
  if (!user) return null;
  // Wide windows show both lists, so the last pushed repository is open from the start.
  const current = repo ?? repos.data?.[0]?.id;
  return (
    <div className="mx-auto flex min-h-dvh max-w-7xl flex-col px-4 sm:px-8 lg:h-dvh">
      <header className="flex h-16 shrink-0 items-center gap-2">
        <Logo />
        <span className="flex-1" />
        <ThemeToggle />
        <UserMenu user={user} />
      </header>
      <div className={`shrink-0 pt-2 pb-6 ${repo ? "max-lg:hidden" : ""}`}><AppBar repo={current} /></div>
      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-8 pb-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:content-stretch lg:pb-0">
        <div className={`min-h-0 lg:pb-6 ${repo ? "max-lg:hidden" : ""}`}><RepoList current={current} /></div>
        <div className={`min-h-0 lg:-mx-1 lg:overflow-y-auto lg:px-1 lg:pb-6 ${repo ? "" : "max-lg:hidden"}`}>{current && <FileList key={current} repo={current} show={show} />}</div>
      </main>
    </div>
  );
}
