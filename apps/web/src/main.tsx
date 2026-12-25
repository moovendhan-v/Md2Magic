import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ApiError, meQuery } from "@/lib/api";
import { createAppRouter } from "./router";
import "./index.css";

const client: QueryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: (count, err) => !(err instanceof ApiError && err.status < 500) && count < 2 },
  },
  queryCache: new QueryCache({
    // Signed out elsewhere, or access was revoked on GitHub: ask again who is signed in.
    onError: async (err) => {
      if (!(err instanceof ApiError) || err.status !== 401) return;
      await client.fetchQuery({ ...meQuery, staleTime: 0 });
      await router.invalidate();
    },
  }),
});
const router = createAppRouter(client);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
