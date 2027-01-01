import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { local } from "@/lib/local";
import "./index.css";

/** The command opens the app at once. On the website it is behind the front page. */
const Page = local || location.pathname.startsWith("/app") ? lazy(() => import("@/app").then((m) => ({ default: m.App }))) : /^\/about\/?$/.test(location.pathname) ? lazy(() => import("@/pages/about").then((m) => ({ default: m.About }))) : lazy(() => import("@/pages/home").then((m) => ({ default: m.Home })));
createRoot(document.getElementById("root")!).render(<StrictMode><Suspense><Page /></Suspense></StrictMode>);
