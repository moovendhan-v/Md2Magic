import { useMemo } from "react";
import { addressOf, useHref } from "@/lib/address";
import { ApiPage } from "@/pages/api";
import { Docs } from "@/pages/docs";
import { Embed } from "@/pages/embed";
import { Home } from "@/pages/home";
import { keyOf } from "@/lib/use-api";

export function App() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, location.origin); return addressOf(u.search, u.hash); }, [href]);
  if (location.pathname === "/embed") return <Embed />;
  if (new URL(href, location.origin).pathname === "/docs") return <Docs />;
  return address.place ? <ApiPage key={keyOf(address.place)} address={address} place={address.place} /> : <Home wrong={address.wrong} />;
}
