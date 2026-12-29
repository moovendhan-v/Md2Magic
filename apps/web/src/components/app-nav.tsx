import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { productsQuery } from "@/lib/api";
import { PRODUCTS, SITES } from "@/lib/products";

const item = "flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50";

/** On wide windows: the dashboard and the apps in a row, in the order and colours of the switcher inside the apps (public/switcher.js). */
export function AppNav() {
  const products = useQuery(productsQuery).data;
  return (
    <nav aria-label="Apps" className="flex items-center gap-0.5 max-lg:hidden">
      <Link to="/dashboard" aria-current="page" className={`${item} bg-accent`}><LayoutGrid className="size-4" aria-hidden /> Dashboard</Link>
      {PRODUCTS.map((p) => {
        const status = products?.find((s) => s.id === p.id);
        const body = <><span className={`grid size-6 place-items-center rounded-md ${p.field}`}><p.icon className="size-3.5" aria-hidden /></span><span className="max-[1400px]:sr-only">{p.name}</span></>;
        return status?.online
          ? <a key={p.id} href={status.startUrl} title={p.name} className={`${item} text-muted-foreground hover:bg-accent hover:text-foreground`}>{body}</a>
          : <span key={p.id} aria-disabled title={status && `${p.name} is not running right now`} className={`${item} text-muted-foreground opacity-50`}>{body}</span>;
      })}
      {SITES.map(({ info, href }) => (
        <a key={info.id} href={href} title={info.name} className={`${item} text-muted-foreground hover:bg-accent hover:text-foreground`}><span className={`grid size-6 place-items-center rounded-md ${info.field}`}><info.icon className="size-3.5" aria-hidden /></span><span className="max-[1400px]:sr-only">{info.name}</span></a>
      ))}
    </nav>
  );
}
