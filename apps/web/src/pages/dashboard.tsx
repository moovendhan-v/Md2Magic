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
      <header>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-8">
          <Logo />
          <span className="flex-1" />
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">What do you want to make, {user.name.split(" ")[0]}?</h1>
        <div className="mt-6 mb-12 grid gap-4 md:grid-cols-3">
          {PRODUCTS.map((p) => {
            const status = products.data?.find((s) => s.id === p.id);
            const offline = products.isError || status?.online === false;
            const body = (
              <>
                <p.icon className="size-9" strokeWidth={1.5} aria-hidden />
                <span className="mt-8 flex items-center justify-between font-display text-2xl font-extrabold tracking-tight">
                  {p.name} {!offline && <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />}
                </span>
                <span className="mt-2 leading-relaxed">{p.text}</span>
                {offline && <span role="status" className="mt-4 rounded-md bg-zinc-950 px-3 py-2 text-sm font-medium text-white">Not running right now</span>}
                {status?.accepts === false && (
                  <span role="status" className="mt-4 rounded-md bg-zinc-950 px-3 py-2 text-sm font-medium text-white">
                    Doesn’t accept your login yet. Its Worker needs the same <code className="font-mono text-xs">SESSION_SECRET</code> as md2magic.
                  </span>
                )}
              </>
            );
            const box = `group flex flex-col rounded-xl p-6 ${p.field}`;
            return offline || !status
              ? <div key={p.id} aria-disabled className={`${box} opacity-60`}>{body}</div>
              : <a key={p.id} href={status.startUrl} className={`${box} outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`}>{body}</a>;
          })}
        </div>
        <RepoTable />
      </main>
    </>
  );
}
