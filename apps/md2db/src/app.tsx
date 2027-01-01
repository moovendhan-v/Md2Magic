import { useMemo } from "react";
import { addressOf, useHref } from "@/lib/address";
import { useSmooth } from "@md2magic/core/smooth";
import { About } from "@/pages/about";
import { Docs } from "@/pages/docs";
import { Embed } from "@/pages/embed";
import { Database } from "@/pages/database";
import { Home } from "@/pages/home";
import { NEED } from "@/lib/need";
import { NeedPage } from "@/pages/need";

export function App() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, location.origin); return addressOf(u.search, u.hash); }, [href]);
  const path = new URL(href, location.origin).pathname;
  // In a database, what follows the # is not always a place on the page.
  useSmooth(path !== "/embed", !address.place);
  if (path === "/about") return <About />;
  if (path === "/docs") return <Docs />;
  if (path === NEED.path) return <NeedPage />;
  if (path === "/embed") return <Embed />;
  return address.place ? <Database address={address} place={address.place} /> : <Home wrong={address.wrong} />;
}
