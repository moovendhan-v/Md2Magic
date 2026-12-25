import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/api";
import { openUrl, productInfo } from "@/lib/products";
import { remember, useRecent } from "@/lib/recent";

/** The last files opened from here, of any repository. */
export function RecentFiles({ user }: { user: string }) {
  const recent = useRecent(user).slice(0, 4);
  const products = useQuery(productsQuery).data;
  if (!recent.length) return null;
  return (
    <section aria-labelledby="recent">
      <h2 id="recent" className="mb-2 text-sm font-medium text-muted-foreground">Continue where you left off</h2>
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 sm:grid sm:grid-cols-2 xl:grid-cols-4">
        {recent.map((r) => {
          const app = productInfo(r.app)!;
          const start = products?.find((p) => p.id === r.app && p.online)?.startUrl;
          return (
            <li key={`${r.repo}/${r.path}`} className="w-56 shrink-0 sm:w-auto sm:min-w-0">
              <a href={start && openUrl(start, r.repo, r.path)} onClick={() => remember(user, r)} title={`${r.repo}/${r.path}`}
                className="flex items-center gap-3 rounded-xl border bg-card p-2.5 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${app.field}`}><app.icon className="size-4.5" aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{r.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.repo.split("/")[1]}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
