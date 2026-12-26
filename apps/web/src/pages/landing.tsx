import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { GitHubIcon, Logo } from "@/components/brand";
import { Playground } from "@/components/playground";
import { Together } from "@/components/together";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { meQuery, productsQuery } from "@/lib/api";
import { PRODUCTS, type ProductId } from "@/lib/products";

const PROMISES = [
  ["Sign in once", "One GitHub login opens all three apps, and a switcher in each takes you to the others."],
  ["Find it at a glance", "The dashboard shows a repository's documents, decks and diagrams as they look."],
  ["Keep your files", "Your work is committed to your own GitHub repositories, as text you can read without us."],
  ["Keep your token safe", "Your GitHub access stays encrypted on the server. It never reaches your browser."],
];

export function Landing() {
  const signedIn = !!useQuery(meQuery).data?.user;
  const products = useQuery(productsQuery).data;
  const linkTo = (id: ProductId) => {
    const p = products?.find((s) => s.id === id);
    return signedIn ? p?.startUrl : p?.url;
  };
  const start = (className?: string) => (
    <Button size="lg" className={className} asChild>
      {signedIn ? <Link to="/dashboard">Open dashboard <ArrowRight /></Link> : <Link to="/login"><GitHubIcon /> Sign in with GitHub</Link>}
    </Button>
  );

  return (
    <>
      <header className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-8">
        <Logo />
        <nav aria-label="Page" className="ml-6 flex gap-6 text-sm text-muted-foreground max-sm:hidden">
          <a href="#together" className="hover:text-foreground">How it works together</a>
          <a href="#apps" className="hover:text-foreground">Apps</a>
          <Link to="/docs" className="hover:text-foreground">Documentation</Link>
        </nav>
        <span className="flex-1" />
        <ThemeToggle />
        <Button variant="outline" className="h-10 px-4" asChild>{signedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}</Button>
      </header>

      <main>
        <section>
          <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-8 pb-9 sm:px-8 sm:pt-12 sm:pb-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-12">
            <h1 className="font-display text-[clamp(2.25rem,5.2vw,4rem)] leading-[1.03] font-extrabold tracking-[-0.02em] text-balance">
              Write plain text. Get a document, a deck or a diagram.
            </h1>
            <div>
              <p className="text-lg leading-relaxed text-muted-foreground">Three apps that work from the files in your GitHub repositories, behind one login.</p>
              {start("mt-5 h-12 px-6 text-base")}
            </div>
          </div>
          <Playground linkTo={linkTo} />
        </section>

        <section id="together" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Draw it once, show it everywhere</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">A diagram you put into a deck or a document stays linked. Change it here, and watch both follow.</p>
          </div>
          <Together />
        </section>

        <section id="apps" className="scroll-mt-4">
          <h2 className="mx-auto max-w-7xl px-4 pt-20 pb-10 font-display text-3xl font-extrabold tracking-tight text-balance sm:px-8 sm:pt-28 sm:text-5xl">Pick the app that fits the job</h2>
          <div className="grid lg:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article key={p.id} className={`flex flex-col px-4 py-10 sm:px-8 sm:py-14 xl:px-12 ${p.field}`}>
                <p.icon className="size-12" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-8 font-display text-3xl font-extrabold tracking-tight">{p.name}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed">{p.text}</p>
                <ul className="mt-7 mb-9 max-w-md divide-y divide-current/25 border-y border-current/25">
                  {p.points.map((t) => <li key={t} className="py-3">{t}</li>)}
                </ul>
                {linkTo(p.id) && (
                  <a href={linkTo(p.id)} className="mt-auto flex h-12 items-center gap-2 self-start rounded-lg bg-zinc-950 px-5 font-medium text-white outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-current">
                    Open {p.name} <ArrowRight className="size-4" aria-hidden />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map(([title, text]) => (
              <div key={title}>
                <dt className="text-xl font-semibold tracking-tight">{title}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-20 flex flex-wrap items-center justify-between gap-6 sm:mt-28">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Start with a file you already have</h2>
            {start("h-12 px-6 text-base")}
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-8">
          <div className="space-y-2">
            <Logo />
            <p>Built by <a href="https://profile.cybertechmind.com" className="text-foreground underline underline-offset-4">Moovendhan V</a></p>
          </div>
          <nav aria-label="Apps" className="flex flex-wrap gap-6">
            <Link to="/docs" className="py-2 hover:text-foreground">Documentation</Link>
            {PRODUCTS.map((p) => linkTo(p.id) && <a key={p.id} href={linkTo(p.id)} className="py-2 hover:text-foreground">{p.name}</a>)}
          </nav>
        </div>
      </footer>
    </>
  );
}
