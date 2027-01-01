"use client";
import { useEffect, useState } from "react";
import LandingPage from "../src/components/LandingPage";
import { NeedPage } from "../src/components/front/need-page";
import type { Need } from "../src/components/front/needs";
import { handOver } from "../src/lib/handover";
import { readShareToken } from "../src/lib/share";
import App from "./editor";

declare global {
  interface Window { md2docsStarted?: () => void }
}

/* The front page is ready-made HTML, so it can be read without JavaScript. The app takes over
   when the editor is opened, or when the address is a "#share=…" link. */
export default function Home({ need }: { need?: Need }) {
  const [app, setApp] = useState(false);
  useEffect(() => {
    const check = () => {
      if (/^\/(app|dashboard)\/?$/.test(window.location.pathname) || readShareToken(window.location.hash)) setApp(true);
      // app/layout.tsx hides the front page for anything that looks like a share link
      else {
        delete document.documentElement.dataset.shared;
        window.md2docsStarted?.();
      }
    };
    check();
    window.addEventListener("hashchange", check);
    window.addEventListener("popstate", check);
    return () => {
      window.removeEventListener("hashchange", check);
      window.removeEventListener("popstate", check);
    };
  }, []);
  if (app) return <App />;
  const launch = (text = "") => { handOver(text); window.history.pushState(null, "", "/app"); setApp(true); };
  return <div className="front-page">{need ? <NeedPage need={need} onLaunchEditor={launch} /> : <LandingPage onLaunchEditor={launch} />}</div>;
}
