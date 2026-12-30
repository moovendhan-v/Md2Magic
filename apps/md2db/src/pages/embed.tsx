import { useEffect, useRef, useState } from "react";
import { Still } from "@/components/diagram";
import { setDark } from "@/components/theme";
import type { Address } from "@/lib/address";
import { useHref, addressOf } from "@/lib/address";
import { listen, say } from "@/lib/hub";
import type { Read } from "@/lib/schema";
import { kindOf, kindOfText, read } from "@/lib/source";
import { Database } from "@/pages/database";

interface Shown { name: string; md: string; mode: string; whole: boolean }

/** What Md2Magic shows of a database: its diagram in a page, or all of it over the window. */
export function Embed() {
  const [show, setShow] = useState<Shown>();
  const [got, setGot] = useState<Read>();
  const box = useRef<HTMLDivElement>(null);
  const href = useHref();
  useEffect(() => listen((m) => {
    if (m.type !== "md2magic:show" || typeof m.md !== "string" || typeof m.name !== "string") return;
    setDark(!!m.dark, false);
    setShow({ name: m.name, md: m.md, mode: String(m.mode), whole: !!m.whole });
  }), []);
  const drawn = show && !show.whole ? show.md : undefined;
  useEffect(() => {
    if (drawn === undefined) return;
    let old = false;
    void read(drawn, /\.(dbml|sql|md)$/i.test(show!.name) ? kindOf(show!.name) : kindOfText(drawn)).then((r) => !old && setGot(r));
    return () => { old = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn]);
  useEffect(() => {
    if (show?.whole) return say({ type: "md2magic:shown" });
    if (!got || !box.current) return;
    const watch = new ResizeObserver(() => say({ type: "md2magic:size", height: Math.ceil(box.current!.getBoundingClientRect().height) }));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [got, show?.whole]);
  if (show?.whole) {
    const u = new URL(href, location.origin);
    const address: Address = { ...addressOf(u.search, ""), place: { from: "hub", name: show.name } };
    return <Database address={address} place={address.place!} />;
  }
  if (!got) return null;
  return <div ref={box}>{got.schema ? <Still schema={got.schema} /> : <p className="p-5 text-sm"><span className="font-medium">Line {got.problems[0].line}.</span> {got.problems[0].message}</p>}</div>;
}
