import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { productsQuery } from "@/lib/api";
import { newUrl, PRODUCTS } from "@/lib/products";

/** The three apps, to start something new in the repository that is open. */
export function AppBar({ repo }: { repo?: string }) {
  const products = useQuery(productsQuery);
  return (
    <nav aria-label="Apps" className="grid gap-2 sm:grid-cols-3 sm:gap-3">
      {PRODUCTS.map((p) => {
        const status = products.data?.find((s) => s.id === p.id);
        const offline = products.isError || status?.online === false;
        const refused = status?.accepts === false;
        const body = (
          <>
            <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${p.field}`}><p.icon className="size-5" aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">New {p.make}</span>
              <span className="block truncate text-sm text-muted-foreground" role={offline || refused ? "status" : undefined}>
                {offline ? `${p.name} is not running right now` : refused ? <>{p.name} needs the same <code className="font-mono text-xs">SESSION_SECRET</code></> : repo ? `in ${repo.split("/")[1]}` : `in ${p.name}`}
              </span>
            </span>
          </>
        );
        const box = "group flex items-center gap-3 rounded-xl border bg-card p-3";
        return offline || !status ? (
          <div key={p.id} aria-disabled className={`${box} ${offline ? "opacity-60" : ""}`}>{body}</div>
        ) : (
          <a key={p.id} href={repo ? newUrl(status.startUrl, repo) : status.startUrl} className={`${box} outline-none transition-colors hover:border-foreground/30 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50`}>
            {body}
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
          </a>
        );
      })}
    </nav>
  );
}
