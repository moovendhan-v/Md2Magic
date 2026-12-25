import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { GitHubIcon, Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Workbench } from "@/components/workbench";
import { meQuery, productsQuery } from "@/lib/api";
import { PRODUCTS } from "@/lib/products";

export function Landing() {
  const signedIn = !!useQuery(meQuery).data?.user;
  const products = useQuery(productsQuery).data;
  const start = (size: "default" | "lg", className?: string) => (
    <Button size={size} className={className} asChild>
      {signedIn ? <Link to="/dashboard">Open dashboard <ArrowRight /></Link> : <Link to="/login"><GitHubIcon /> Sign in</Link>}
    </Button>
  );

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-5">
          <Logo />
          <span className="flex-1" />
          <ThemeToggle />
          {start("default")}
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24">
          <h1 className="max-w-3xl text-[clamp(2.4rem,6vw,4.25rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
            Docs, decks and diagrams, all from plain text.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Md2Magic brings md2docs, md2slides and md2arch together. Sign in once with GitHub and use all three on your own repositories.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {start("lg", "h-11 px-5")}
            <Button size="lg" variant="outline" className="h-11 px-5" asChild><a href="#apps">See the apps</a></Button>
          </div>
          <div className="mt-14"><Workbench /></div>
        </section>

        <section id="apps" className="scroll-mt-14 border-t">
          <div className="mx-auto max-w-6xl px-5">
            {PRODUCTS.map((p) => {
              const url = products?.find((s) => s.id === p.id)?.url;
              return (
                <article key={p.id} className="grid gap-6 border-b py-12 last:border-b-0 md:grid-cols-[14rem_1fr_16rem] md:gap-10">
                  <h2 className="flex items-center gap-3 self-start text-2xl font-semibold tracking-tight">
                    <span className={`grid size-10 place-items-center rounded-lg ${p.tint} ${p.color}`}><p.icon className="size-5" aria-hidden /></span>
                    {p.name}
                  </h2>
                  <div>
                    <p className="max-w-md text-lg leading-relaxed">{p.text}</p>
                    {url && <Button variant="link" className="mt-3 px-0 text-foreground" asChild><a href={url}>Visit {p.name} <ArrowRight /></a></Button>}
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {p.points.map((t) => <li key={t} className="flex gap-2"><Check className={`mt-0.5 size-4 shrink-0 ${p.color}`} aria-hidden /> {t}</li>)}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-t bg-muted/50">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-2 md:items-center">
            <h2 className="max-w-md text-3xl font-semibold tracking-tight text-balance">Your files stay in your GitHub repositories.</h2>
            <div className="max-w-md">
              <p className="leading-relaxed text-muted-foreground">
                Md2Magic has no database. Your login is kept in an encrypted cookie in your browser, and your work is committed to your own repositories. Signing out in one app signs you out of all of them.
              </p>
              <div className="mt-6">{start("lg")}</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground">
          <Logo />
          <nav aria-label="Apps" className="flex flex-wrap gap-5">
            {products?.map((s) => <a key={s.id} href={s.url} className="hover:text-foreground">{PRODUCTS.find((p) => p.id === s.id)?.name}</a>)}
          </nav>
        </div>
      </footer>
    </>
  );
}
