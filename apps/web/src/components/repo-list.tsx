import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { FolderGit2, Lock, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reposQuery } from "@/lib/api";
import { ago } from "@/lib/time";

/** Every repository, the last pushed first. */
export function RepoList({ current }: { current?: string }) {
  const repos = useQuery(reposQuery);
  const [query, setQuery] = useState("");
  const shown = repos.data?.filter((r) => `${r.id} ${r.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section aria-labelledby="repos" className="flex min-h-0 flex-col lg:h-full">
      <h2 id="repos" className="px-1 pt-1 pb-2 text-sm font-medium text-muted-foreground">Repositories</h2>
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
        <Input type="search" aria-label="Filter repositories" placeholder="Filter" className="h-9 pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {repos.isPending && Array.from({ length: 6 }, (_, i) => <div key={i} className="mb-1 h-13 animate-pulse rounded-lg bg-muted/60 motion-reduce:animate-none" />)}
      {repos.isError && (
        <div className="flex flex-col items-start gap-3 px-1 py-4 text-sm">
          <p>Your repositories could not be loaded: {repos.error.message}</p>
          <Button variant="outline" onClick={() => void repos.refetch()}>Try again</Button>
        </div>
      )}
      {shown && !shown.length && <p className="px-1 py-4 text-sm text-muted-foreground">{repos.data?.length ? "No repository matches." : "There are no repositories on this GitHub account yet."}</p>}
      {!!shown?.length && (
        <ul className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1">
          {shown.map((r) => {
            const [owner, name] = r.id.split("/");
            const on = r.id === current;
            return (
              <li key={r.id}>
                <Link
                  to="/dashboard"
                  search={{ repo: r.id }}
                  resetScroll={false}
                  aria-current={on || undefined}
                  title={r.description || r.id}
                  className={`flex items-center gap-3 rounded-lg px-3 py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${on ? "lg:bg-accent" : "text-foreground/85 hover:bg-accent/60 hover:text-foreground"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium">{name}</span>
                      {r.private && <Lock className="size-3 shrink-0 text-muted-foreground" aria-label="Private" />}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">{owner} · <time dateTime={r.pushedAt}>{ago(r.pushedAt)}</time></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {current && repos.data && (
        <div className="mt-2 flex items-center gap-2.5 rounded-xl border bg-card px-3 py-2.5 max-lg:order-first max-lg:mt-0 max-lg:mb-3">
          <FolderGit2 className="size-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden />
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">Open in every app<span className="block truncate text-sm font-medium text-foreground" title={current}>{current.split("/")[1]}</span></p>
        </div>
      )}
    </section>
  );
}
