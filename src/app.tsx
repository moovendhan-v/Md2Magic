import { useMemo } from "react";
import { addressOf, useHref } from "@/lib/address";
import { Database } from "@/pages/database";
import { Home } from "@/pages/home";

export function App() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, location.origin); return addressOf(u.search, u.hash); }, [href]);
  return address.place ? <Database address={address} place={address.place} /> : <Home wrong={address.wrong} />;
}
