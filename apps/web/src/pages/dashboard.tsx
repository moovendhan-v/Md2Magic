import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand";
import { RepoTable } from "@/components/repo-table";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { meQuery, productsQuery } from "@/lib/api";
import { PRODUCTS } from "@/lib/products";

export function Dashboard() {
  const { user } = useSuspenseQuery(meQuery).data;
  const products = useQuery(productsQuery);
  if (!user) return null;
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-5">
          <Logo />
          <span className="flex-1" />
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">What do you want to make, {user.name.split(" ")[0]}?</h1>
        <div className="mt-6 mb-12 grid gap-4 md:grid-cols-3">
          {PRODUCTS.map((p) => {
            const status = products.data?.find((s) => s.id === p.id);
            const offline = products.isError || status?.online === false;
            const body = (
              <>
                <span className={`grid size-10 place-items-center rounded-lg ${p.tint} ${p.color}`}><p.icon className="size-5" aria-hidden /></span>
                <span className="mt-5 flex items-center justify-between text-lg font-semibold tracking-tight">
                  {p.name} {!offline && <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />}
                </span>
                <span className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.text}</span>
                {offline && <span role="status" className="mt-3 text-sm font-medium text-destructive">Not running right now</span>}
                {status?.accepts === false && (
                  <span role="status" className="mt-3 text-sm font-medium text-destructive">
                    Doesn’t accept your login yet. Its Worker needs the same <code className="font-mono text-xs">SESSION_SECRET</code> as md2magic.
                  </span>
                )}
              </>
            );
            const box = "group flex flex-col rounded-xl border bg-card p-5";
            return offline || !status
              ? <div key={p.id} aria-disabled className={`${box} opacity-70`}>{body}</div>
              : <a key={p.id} href={status.startUrl} className={`${box} transition-colors outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50`}>{body}</a>;
          })}
        </div>
        <RepoTable />
      </main>
    </>
  );
}
