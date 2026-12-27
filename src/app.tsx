import { useMemo } from "react";
import { addressOf, useHref } from "@/lib/address";
import { Docs } from "@/pages/docs";
import { Embed } from "@/pages/embed";
import { Database } from "@/pages/database";
import { Home } from "@/pages/home";

export function App() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, location.origin); return addressOf(u.search, u.hash); }, [href]);
  const path = new URL(href, location.origin).pathname;
  if (path === "/docs") return <Docs />;
  if (path === "/embed") return <Embed />;
  return address.place ? <Database address={address} place={address.place} /> : <Home wrong={address.wrong} />;
}
