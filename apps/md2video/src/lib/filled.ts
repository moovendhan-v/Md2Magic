import { useEffect, useMemo, useState } from "react";
import { readFilm, type Film } from "./film.ts";
import { fillRefs } from "./refs.ts";
import { forgetFiles, partsAt, pictureAt } from "./repo.ts";

/** The film with what it takes from other files. */
export async function filled(film: Film): Promise<{ film: Film; problems: Map<number, string> }> {
  if (!film.scenes.some((s) => s.ref && !s.ref.got)) return { film, problems: new Map() };
  const { scenes, problems } = await fillRefs(film.scenes, partsAt, (text) => readFilm(text).scenes[0], pictureAt);
  return { film: { ...film, scenes }, problems };
}
/** The same for the page. Until the other files are read, their scenes have only their headings. */
export function useFilled(plain: Film): { film: Film; problems: Map<number, string>; waits: boolean } {
  const [got, setGot] = useState<{ of: Film; film: Film; problems: Map<number, string> }>();
  const links = plain.scenes.some((s) => s.ref);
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
      if (!gone) setGot((was) => (was && was.of === plain && JSON.stringify([was.film, [...was.problems]]) === JSON.stringify([v.film, [...v.problems]]) ? was : { of: plain, ...v }));
    });
    return () => void (gone = true);
  }, [plain, links, turn]);
  return useMemo(() => (!links ? { film: plain, problems: new Map(), waits: false } : got?.of === plain ? { film: got.film, problems: got.problems, waits: false } : { film: { ...plain, scenes: plain.scenes.map((s, i) => (got && s.ref && got.film.scenes[i]?.ref?.got && got.film.scenes[i].ref!.path === s.ref.path && got.film.scenes[i].ref!.part === s.ref.part ? { ...got.film.scenes[i], ...s, items: got.film.scenes[i].items, ordered: got.film.scenes[i].ordered, ref: got.film.scenes[i].ref } : s)) }, problems: new Map(), waits: true }), [plain, links, got]);
}
