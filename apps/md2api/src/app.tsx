import { useMemo } from "react";
import { addressOf, useHref } from "@/lib/address";
import { useSmooth } from "@md2magic/core/smooth";
import { About } from "@/pages/about";
import { ApiPage } from "@/pages/api";
import { Docs } from "@/pages/docs";
import { Embed } from "@/pages/embed";
import { Home } from "@/pages/home";
import { NEED } from "@/lib/need";
import { NeedPage } from "@/pages/need";
import { keyOf } from "@/lib/use-api";

export function App() {
  const href = useHref();
  const address = useMemo(() => { const u = new URL(href, location.origin); return addressOf(u.search, u.hash); }, [href]);
  // In an API, what follows the # is not always a place on the page.
  useSmooth(location.pathname !== "/embed", !address.place);
  if (location.pathname === "/embed") return <Embed />;
  if (new URL(href, location.origin).pathname === "/about") return <About />;
  if (new URL(href, location.origin).pathname === "/docs") return <Docs />;
  if (new URL(href, location.origin).pathname === NEED.path) return <NeedPage />;
  return address.place ? <ApiPage key={keyOf(address.place)} address={address} place={address.place} /> : <Home wrong={address.wrong} />;
}
