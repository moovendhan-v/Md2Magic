import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Plus } from "lucide-react";
import { productsQuery } from "@/lib/api";
import { newUrl, PRODUCTS, SITES } from "@/lib/products";

/** To start something new in the repository that is open. */
export function NewTiles({ repo }: { repo: string }) {
  const products = useQuery(productsQuery);
  return (
    <nav aria-label="Start something new" className="grid grid-cols-6 gap-2 sm:gap-3">
      {PRODUCTS.map((p) => {
        const status = products.data?.find((s) => s.id === p.id);
        const offline = products.isError || status?.online === false;
        const refused = status?.accepts === false;
        const body = (
          <>
            <p.icon className="size-6 shrink-0 sm:size-7" strokeWidth={1.75} aria-hidden />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-semibold max-sm:text-sm">New {p.make}</span>
              {(offline || refused) && (
                <span role="status" className="mt-0.5 block text-xs">
                  {offline ? `${p.name} is not running right now` : <>{p.name} needs the same <code className="font-mono">SESSION_SECRET</code></>}
                </span>
              )}
            </span>
          </>
        );
        const box = `relative col-span-2 flex min-h-16 items-center gap-3 rounded-xl px-4 py-3 max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:px-3 ${p.field}`;
        return offline || !status ? (
          <div key={p.id} aria-disabled className={`${box} ${offline ? "opacity-50" : ""}`}>{body}</div>
        ) : (
          <a key={p.id} href={newUrl(status.startUrl, repo)} className={`${box} outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`}>
            {body}
            <Plus className="size-5 shrink-0 max-sm:absolute max-sm:top-3 max-sm:right-3" aria-hidden />
          </a>
        );
      })}
      {SITES.map(({ info, href, start, from }) => (
        <a key={info.id} href={href} className={`col-span-2 flex min-h-14 items-center gap-3 rounded-xl px-4 py-2.5 max-sm:flex-col max-sm:items-start max-sm:gap-2 outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background max-sm:px-3 ${info.field}`}>
          <info.icon className="size-6 shrink-0 sm:size-7" strokeWidth={1.75} aria-hidden />
          <span className="min-w-0 flex-1 leading-tight"><span className="block font-semibold max-sm:text-sm">{start}</span><span className="mt-0.5 block text-xs">{from}</span></span>
          <ArrowUpRight className="size-5 shrink-0 max-sm:hidden" aria-hidden />
        </a>
      ))}
    </nav>
  );
}
