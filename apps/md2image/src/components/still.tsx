import { useEffect, useMemo, useRef, useState } from "react";
import { readyOf } from "@/lib/ask";
import { fontsReady, paint, realSize, type Ready } from "@/lib/compose";
import type { Mark } from "@/lib/draw";
import { nameOf, readDoc, type Doc, type Settings, type Sheet } from "@/lib/doc";
import { quoted, setSetting } from "@/lib/setting";
import { type Size, sizeOf } from "@/lib/sizes";

/** All that a file needs to be drawn. Until diagrams and pictures are there, the last ones stay. */
export function useReady(doc: Doc): { ready: Ready; problems: Map<number, string>; busy: boolean } {
  const [got, setGot] = useState<{ ready: Ready; problems: Map<number, string> }>();
  const [fonts, setFonts] = useState(false);
  useEffect(() => void fontsReady().finally(() => setFonts(true)), []);
  useEffect(() => {
    let gone = false;
    void readyOf(doc).then((v) => gone || setGot({ ...v, ready: { ...v.ready, doc } }), () => {});
    return () => void (gone = true);
  }, [doc]);
  return useMemo(() => {
    const now = got?.ready.doc === doc;
    return { ready: { icons: got?.ready.icons ?? {}, media: got?.ready.media ?? new Map(), drawn: got?.ready.drawn ?? new Map(), doc }, problems: now ? got.problems : new Map(), busy: !now || !fonts };
  }, [got, doc, fonts]);
}
/** One image, as sharp as the screen shows it. */
export function Still({ ready, sheet, size: asked, className = "", onDrawn }: { ready: Ready; sheet?: Sheet; size: Size; className?: string; /** Where the words are, and how large the image really is. */ onDrawn?: (marks: Mark[], size: Size) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  // The width is there after the first look, and by then the letters can be measured.
  const size = useMemo(() => (width ? realSize(ready, asked) : asked), [ready, asked, width]);
  const one = sheet ?? ready.doc.sheets[0];
  useEffect(() => {
    const el = canvas.current!;
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    const el = canvas.current!;
    if (!width || !one) return;
    const scale = Math.min(1.5, 16_000 / size.h, (width * Math.min(3, devicePixelRatio || 1)) / size.w);
    el.width = Math.round(size.w * scale);
    el.height = Math.round(size.h * scale);
    const c = el.getContext("2d", { alpha: false })!;
    c.scale(el.width / size.w, el.height / size.h);
    const marks: Mark[] | undefined = onDrawn && [];
    paint(c, ready, one, size, marks);
    onDrawn?.(marks!, size);
  }, [ready, one, size, width]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={canvas} width={size.w} height={size.h} role="img" aria-label={one && nameOf(one)} className={`block h-auto w-full object-contain ${className}`} />;
}
/** An example as a small picture. */
export function Preview({ example, use, settings, square }: { example: string; use?: string; settings: Settings; /** Whatever sizes the example has. */ square?: boolean }) {
  const doc = useMemo(() => {
    let md = example;
    for (const [k, v] of [["theme", settings.theme], ["accent", quoted(settings.accent)], ["font", settings.font], ["background", settings.background.includes(".") ? "plain" : settings.background]]) md = setSetting(md, k, v);
    const doc = readDoc(md);
    if (doc.sheets[0]) doc.sheets[0].use ??= use;
    return doc;
  }, [example, use, settings.theme, settings.accent, settings.font, settings.background]);
  const { ready } = useReady(doc);
  return <Still ready={ready} size={square ? sizeOf("square")! : doc.settings.sizes[0]} />;
}
