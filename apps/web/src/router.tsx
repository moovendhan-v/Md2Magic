import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, createRoute, createRouter, lazyRouteComponent, Link, Outlet, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { meQuery } from "@/lib/api";
import { codeOf } from "@/lib/languages";
import { productInfo, type ProductId } from "@/lib/products";
import { useSmooth } from "@/lib/smooth";
import { Dashboard } from "@/pages/dashboard";
import { Landing } from "@/pages/landing";
import { Login } from "@/pages/login";

const text = (v: unknown) => (typeof v === "string" && v ? v : undefined);

const Message = ({ title, action }: { title: string; action: React.ReactNode }) => (
  <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-start justify-center gap-4 px-5">
    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
    {action}
  </main>
);

function App() {
  useSmooth();
  return <Outlet />;
}

const root = createRootRouteWithContext<{ client: QueryClient }>()({
  component: App,
  notFoundComponent: () => <Message title="This page does not exist" action={<Button asChild><Link to="/">Go to the start page</Link></Button>} />,
  errorComponent: () => <Message title="The server could not be reached" action={<Button onClick={() => location.reload()}>Try again</Button>} />,
});

const landing = createRoute({ getParentRoute: () => root, path: "/", component: Landing });

const login = createRoute({
  getParentRoute: () => root,
  path: "/login",
  validateSearch: (s: Record<string, unknown>): { next?: string; error?: string } => ({ next: text(s.next), error: text(s.error) }),
  beforeLoad: async ({ context, search }) => {
    const me = await context.client.ensureQueryData(meQuery);
    if (me.user && !search.error) throw redirect({ to: "/dashboard" });
  },
  component: Login,
});

const dashboard = createRoute({
  getParentRoute: () => root,
  path: "/dashboard",
  validateSearch: (s: Record<string, unknown>): { repo?: string; show?: ProductId } => ({ repo: /^[\w.-]+\/[\w.-]+$/.test(String(s.repo)) ? String(s.repo) : undefined, show: productInfo(s.show)?.id }),
  beforeLoad: async ({ context }) => {
    const me = await context.client.ensureQueryData(meQuery);
    if (!me.user) throw redirect({ to: "/login" });
  },
  component: Dashboard,
});

const file = createRoute({
  getParentRoute: () => root,
  path: "/file",
  validateSearch: (s: Record<string, unknown>): { repo: string; file: string; version?: string; lang?: string } => ({
    repo: /^[\w.-]+\/[\w.-]+$/.test(String(s.repo)) ? String(s.repo) : "",
    file: text(s.file) ?? "",
    // Only digits would arrive as a number, and a commit is never that short.
    version: /^[0-9a-f]{40,64}$/.test(String(s.version)) ? String(s.version) : undefined,
    lang: codeOf(s.lang),
  }),
  beforeLoad: async ({ context, search }) => {
    const me = await context.client.ensureQueryData(meQuery);
    if (!me.user) throw redirect({ to: "/login" });
    if (!search.repo || !search.file) throw redirect({ to: "/dashboard" });
  },
  component: lazyRouteComponent(() => import("@/pages/file"), "FilePage"),
});

/** A file that someone shared, for people without a login. */
const shared = createRoute({ getParentRoute: () => root, path: "/s/$id", component: lazyRouteComponent(() => import("@/pages/shared"), "SharedPage") });

const DocsPage = lazyRouteComponent(() => import("@/pages/docs"), "DocsPage");
const docs = createRoute({ getParentRoute: () => root, path: "/docs", component: DocsPage });
const about = createRoute({ getParentRoute: () => root, path: "/about", component: lazyRouteComponent(() => import("@/pages/about"), "AboutPage") });
const doc = createRoute({ getParentRoute: () => root, path: "/docs/$page", component: DocsPage });

export const createAppRouter = (client: QueryClient) =>
  createRouter({ routeTree: root.addChildren([landing, login, dashboard, file, shared, docs, doc, about]), context: { client }, scrollRestoration: true });

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
