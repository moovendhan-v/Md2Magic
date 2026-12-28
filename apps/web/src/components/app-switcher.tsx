import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { productsQuery } from "@/lib/api";
import { PRODUCTS, type ProductInfo, SITES } from "@/lib/products";

const Row = ({ icon: Icon, field, name, makes }: Pick<ProductInfo, "icon" | "field" | "name" | "makes">) => (
  <><span className={`grid size-7 shrink-0 place-items-center rounded-md ${field}`}><Icon className="size-4 text-current!" aria-hidden /></span><span className="min-w-0 flex-1">{name}</span><span className="text-xs text-muted-foreground">{makes}</span></>
);

/** In the top left corner, as in every app (public/_md2magic/switcher.js). */
export function AppSwitcher() {
  const products = useQuery(productsQuery).data;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" aria-label="Switch app" title="Switch app"><LayoutGrid /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuItem asChild className="gap-2.5"><Link to="/dashboard"><Row icon={LayoutGrid} field="bg-zinc-700 text-white" name="Md2Magic" makes="Dashboard" /></Link></DropdownMenuItem>
        {PRODUCTS.map((p) => {
          const status = products?.find((s) => s.id === p.id);
          return <DropdownMenuItem key={p.id} asChild disabled={!status?.online} className="gap-2.5"><a href={status?.startUrl}><Row {...p} makes={`${p.makes}s`} /></a></DropdownMenuItem>;
        })}
        {SITES.map(({ info, href }) => <DropdownMenuItem key={info.id} asChild className="gap-2.5"><a href={href}><Row {...info} makes={`${info.makes}s`} /></a></DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
