import { useEffect, useMemo, useState } from "react";
import { readDoc, type Doc } from "./doc.ts";
import { fillRefs } from "./refs.ts";
import { forgetFiles, partsAt, pictureAt } from "./repo.ts";

/** The file with what it takes from other files. */
export async function filled(doc: Doc): Promise<{ doc: Doc; problems: Map<number, string> }> {
  if (!doc.sheets.some((s) => s.ref && !s.ref.got)) return { doc, problems: new Map() };
  const { sheets, problems } = await fillRefs(doc.sheets, partsAt, (text) => readDoc(text).sheets[0], pictureAt);
  return { doc: { ...doc, sheets }, problems };
}
/** The same for the page. Until the other files are read, their sheets have only their headings. */
export function useFilled(plain: Doc): { doc: Doc; problems: Map<number, string>; waits: boolean } {
  const [got, setGot] = useState<{ of: Doc; doc: Doc; problems: Map<number, string> }>();
  const links = plain.sheets.some((s) => s.ref);
  const [turn, setTurn] = useState(0);
  // Another repository, or a slide that was changed in another tab.
  useEffect(() => {
    if (!links) return;
    const again = () => { forgetFiles(); setTurn((n) => n + 1); };
    window.addEventListener("focus", again);
    window.addEventListener("md2magic:repo", again);
    return () => { window.removeEventListener("focus", again); window.removeEventListener("md2magic:repo", again); };
  }, [links]);
  useEffect(() => {
    if (!links) return;
    let gone = false;
    void filled(plain).then((v) => {
      // The same again draws nothing again.
      if (!gone) setGot((was) => (was && was.of === plain && JSON.stringify([was.doc, [...was.problems]]) === JSON.stringify([v.doc, [...v.problems]]) ? was : { of: plain, ...v }));
    });
    return () => void (gone = true);
  }, [plain, links, turn]);
  return useMemo(() => (!links ? { doc: plain, problems: new Map(), waits: false } : got?.of === plain ? { doc: got.doc, problems: got.problems, waits: false } : { doc: { ...plain, sheets: plain.sheets.map((s, i) => (got && s.ref && got.doc.sheets[i]?.ref?.got && got.doc.sheets[i].ref!.path === s.ref.path && got.doc.sheets[i].ref!.part === s.ref.part ? { ...got.doc.sheets[i], ...s, items: got.doc.sheets[i].items, ordered: got.doc.sheets[i].ordered, ref: got.doc.sheets[i].ref } : s)) }, problems: new Map(), waits: true }), [plain, links, got]);
}
