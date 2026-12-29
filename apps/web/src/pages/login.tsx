import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { GitHubIcon, Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { loginUrl, meQuery } from "@/lib/api";
import { SUITE, productInfo, IMAGE, VIDEO } from "@/lib/products";

const route = getRouteApi("/login");

export function Login() {
  const { next, error } = route.useSearch();
  const { configured } = useSuspenseQuery(meQuery).data;
  const product = productInfo(next);
  return (
    <div className="grid min-h-dvh max-lg:grid-rows-[auto_1fr] lg:grid-cols-2">
      <aside aria-label="Apps" className="grid grid-cols-7 lg:grid-cols-1">
        {[...SUITE, VIDEO, IMAGE].map((p) => (
          <div key={p.id} className={`flex flex-col justify-end min-w-0 gap-1 p-3 sm:p-4 lg:px-12 lg:py-3 ${p.field}`}>
            <p.icon className="mb-2 size-7 lg:mb-1 lg:size-6" strokeWidth={1.5} aria-hidden />
            <span className="font-display font-extrabold tracking-tight max-sm:text-xs max-[430px]:sr-only lg:text-xl">{p.name}</span>
            <span className="max-w-md max-lg:hidden [@media(max-height:940px)]:hidden">{p.text}</span>
          </div>
        ))}
      </aside>
      <main className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-10">
      <Logo />
      <h1 className="mt-8 font-display text-3xl font-extrabold tracking-tight">{product ? `Sign in to open ${product.name}` : "Sign in to Md2Magic"}</h1>
      <p className="mt-2 text-muted-foreground">One GitHub login for all apps. md2db, md2api, md2video and md2image also open without one.</p>

      {error && configured && <p role="alert" className="mt-6 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      {configured ? (
        <Button size="lg" className="mt-6 h-12 text-base" asChild><a href={loginUrl(product?.id)}><GitHubIcon /> Continue with GitHub</a></Button>
      ) : (
        <div role="alert" className="mt-6 rounded-lg border bg-card px-4 py-3 text-sm">
          <p className="font-medium">GitHub sign-in is not set up yet</p>
          <p className="mt-1 text-muted-foreground">
            Add <code className="font-mono">GITHUB_CLIENT_ID</code>, <code className="font-mono">GITHUB_CLIENT_SECRET</code> and <code className="font-mono">SESSION_SECRET</code> to the md2magic Worker (see the README). The apps also work without signing in.
          </p>
        </div>
      )}

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">GitHub will ask for access to your repositories, so the apps can open your files and commit your changes.</p>
      </main>
    </div>
  );
}
