import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { GitHubIcon, Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { loginUrl, meQuery } from "@/lib/api";
import { PRODUCTS, productInfo } from "@/lib/products";

const route = getRouteApi("/login");

export function Login() {
  const { next, error } = route.useSearch();
  const { configured } = useSuspenseQuery(meQuery).data;
  const product = productInfo(next);
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <Logo />
      <h1 className="mt-8 text-2xl font-semibold tracking-tight">{product ? `Sign in to open ${product.name}` : "Sign in to Md2Magic"}</h1>
      <p className="mt-2 text-muted-foreground">One GitHub login for all three apps.</p>

      {error && configured && <p role="alert" className="mt-6 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      {configured ? (
        <Button size="lg" className="mt-6 h-11" asChild><a href={loginUrl(product?.id)}><GitHubIcon /> Continue with GitHub</a></Button>
      ) : (
        <div role="alert" className="mt-6 rounded-lg border bg-card px-4 py-3 text-sm">
          <p className="font-medium">GitHub sign-in is not set up yet</p>
          <p className="mt-1 text-muted-foreground">
            Add <code className="font-mono">GITHUB_CLIENT_ID</code>, <code className="font-mono">GITHUB_CLIENT_SECRET</code> and <code className="font-mono">SESSION_SECRET</code> to <code className="font-mono">.env</code>, then restart. The apps also work without signing in.
          </p>
        </div>
      )}

      <ul className="mt-8 space-y-3 border-t pt-6 text-sm">
        {PRODUCTS.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <p.icon className={`size-4 ${p.color}`} aria-hidden /> <span className="font-medium">{p.name}</span> <span className="text-muted-foreground">{p.makes}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">GitHub will ask for access to your repositories, so the apps can open your files and commit your changes.</p>
    </main>
  );
}
