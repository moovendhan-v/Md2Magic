"use client";

import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PALETTES } from "@/domain/render/palette";
import { parseBook } from "@/domain/workspace/markdown";
import { tourLinesOf } from "@/domain/present/moments";
import { Drawing } from "@/features/document/paper";
import { PageRow } from "@/features/present/page-row";
import { Stage } from "@/features/present/stage";
import { useAhead, useEarlyVoice, type Voice } from "@/features/present/use-speech";
import { useUi } from "@/stores/ui";
import { Edit } from "./edit";
import { foreign, hearHost, tell, useHost } from "./host";
import { Marks } from "./marks";
import { pictureFor } from "./picture";
import { makeFor } from "./voices";

/**
 * Diagrams inside another page, such as Md2Magic's. That page sends the Markdown with
 * `{ type: "md2magic:show", md, mode: "view" | "present" | "live" | "failure" | "edit", dark }` once it has heard `md2magic:ready`, and hears
 * `{ type: "md2magic:size", height }`, `md2magic:shown` when the presenter is on the screen,
 * and `md2magic:close`.
 *
 * With `{ type: "md2magic:voice", voice, play?, brief?, film?, lang? }` that page makes the voices: it hears `md2magic:say` with
 * `{ id, text, voice }`, and answers `{ type: "md2magic:said", id, audio }`. With `play`, the diagram is part of a tour:
 * it plays by itself, and says `md2magic:played` at the end. `film`, "plain" or "captioned", leaves the buttons out for a video. An empty frame makes voices for the page (voices.ts).
 * `lang` is the language of the text, if it is not English: a voice of the device reads it, whatever `voice` says.
 * `{ type: "md2magic:lines", id, md, brief, lang? }` asks what a tour would say, and is answered with `{ type: "md2magic:lines", id, lines }`.
 * With `{ type: "md2magic:picture", id, md, dark }` it gives the first diagram as a picture, with the place of each part (picture.ts).
 * With the mode `edit` its first diagram can be changed, and each change is told with `{ type: "md2magic:edited", source, svg }`.
 * With `{ type: "md2magic:marks", names }` the boxes with these names, or ids, can be clicked in the mode `view`, and it hears
 * `{ type: "md2magic:picked", names }` with those that mean the box. Such a mark is only on this page, never in a picture or a video.
 * Another `md` or `turn` starts again from what was sent. The page around it keeps its own copy: nothing is saved here.
 * Nothing here reads an account or a repository.
 */
interface Show {
  md: string;
  mode: "view" | "present" | "live" | "failure" | "edit";
  dark: boolean;
  turn: number;
  /** Without the name and the button to close it, for a frame that stays on its page. */
  bare: boolean;
}

export function Embed() {
  const [show, setShow] = useState<Show | null>(null);
  const [marks, setMarks] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void useUi.persist.rehydrate();
    const hear = (e: MessageEvent) => {
      if (e.source !== window.parent || hearHost(e.data) || makeFor(e.data) || pictureFor(e.data)) return;
      if (e.data?.type === "md2magic:lines" && typeof e.data.md === "string") {
        const { id, md, brief, lang } = e.data;
        return tell("lines", { id, lines: parseBook(md).pages.flatMap((p) => tourLinesOf(p.name, p.source, `${p.before}\n${p.after}`, brief === true, foreign(lang))).filter(Boolean) });
      }
      if (e.data?.type === "md2magic:marks" && Array.isArray(e.data.names)) return setMarks(e.data.names.filter((n: unknown) => typeof n === "string"));
      if (e.data?.type !== "md2magic:show" || typeof e.data.md !== "string") return;
      const { md, mode, dark, turn, bare } = e.data;
      // Only here: it is not the theme someone chose for md2arch.
      document.documentElement.classList.toggle("dark", !!dark);
      // Scroll bars and fields of the browser follow this one.
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      setShow({ md, mode: mode === "present" || mode === "live" || mode === "failure" || mode === "edit" ? mode : "view", dark: !!dark, turn: Number(turn) || 0, bare: bare === true });
    };
    // The voice is chosen in the presenter, which Md2Magic opens in a frame of its own.
    const changed = (e: StorageEvent) => e.key === useUi.persist.getOptions().name && void useUi.persist.rehydrate();
    window.addEventListener("message", hear);
    window.addEventListener("storage", changed);
    tell("ready");
    return () => {
      window.removeEventListener("message", hear);
      window.removeEventListener("storage", changed);
    };
  }, []);

  const full = !!show && show.mode !== "view";
  const editing = show?.mode === "edit";
  useEffect(() => {
    const el = root.current;
    if (!el || full) return;
    const watch = new ResizeObserver(() => tell("size", { height: Math.ceil(el.getBoundingClientRect().height) }));
    watch.observe(el);
    return () => watch.disconnect();
  }, [full, show === null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!full) return;
    // While something is edited, Escape only lets go of it.
    const close = (e: KeyboardEvent) => !editing && e.key === "Escape" && !e.defaultPrevented && tell("close");
    window.addEventListener("keydown", close);
    // The frame after the next one: by then this one is painted.
    let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => tell("shown"))));
    return () => {
      window.removeEventListener("keydown", close);
      cancelAnimationFrame(frame);
    };
  }, [full, editing]);

  const pages = useMemo(() => (show ? parseBook(show.md).pages : []), [show]);
  const own = useUi((s) => s.speaker);
  const tour = useHost((s) => s.play !== undefined);
  const { voice: given, brief, film, lang } = useHost();
  const voice = tour ? (lang ? "device" : (given as Voice)) : lang && own !== "off" ? "device" : own;
  useAhead(pages, voice, tour ? (brief ? "brief" : "full") : undefined);
  useEarlyVoice(!show?.bare && show?.mode !== "edit" && pages.length > 0 && voice === "off");
  if (!show) return null;
  const palette = PALETTES[show.dark ? "dark" : "light"];
  const page = pages[Math.min(at, pages.length - 1)];
  if (!page) return <div ref={root} className="p-6 text-sm text-muted-foreground">There is no diagram here.</div>;
  if (show.mode === "edit") return <Edit key={`${show.turn} ${show.md}`} source={page.source} palette={palette} />;
  if (full) {
    return (
      <div data-full="" className="flex h-dvh flex-col bg-background">
        {!film && !show.bare && <header className="flex h-12 shrink-0 items-center gap-3 border-b px-3 sm:px-5">
          <h1 className="min-w-0 truncate text-sm font-semibold">{page.name}</h1>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => tell("close")}><X /> Close</Button>
        </header>}
        {!film && <PageRow pages={pages} at={at} onPick={setAt} />}
        <Stage key={`${at} ${show.mode}`} name={page.name} source={page.source} notes={`${page.before}\n${page.after}`} palette={palette} start={show.mode === "live" || show.mode === "failure" ? show.mode : "steps"} onNext={at + 1 < pages.length ? () => setAt(at + 1) : undefined} onPrevious={at > 0 ? () => setAt(at - 1) : undefined} />
      </div>
    );
  }
  return (
    <div ref={root} className="flow-root px-4 sm:px-6" style={{ background: palette.background }}>
      {pages.map((p, i) => <Drawing key={i} page={p} palette={palette} over={marks.length ? (scene) => <Marks scene={scene} names={marks} palette={palette} /> : undefined} />)}
    </div>
  );
}
