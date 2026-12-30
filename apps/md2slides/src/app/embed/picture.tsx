"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useDeck } from "@/app-shell/deck-context";
import { SlideView } from "@/components/slide/slide-view";
import { logosSettled } from "@/components/slide/arch-logos";
import { slideCanvas } from "@/features/export/slide-capture";
import { tell } from "@/features/present/voice/host";

export interface PictureAsk {
  id: unknown;
  brief?: undefined;
  md: string;
  /** Images as data URLs, by the names that the slide has for them. */
  files: Record<string, string>;
  n: number;
}
const WIDTH = 1280;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const png = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("The slide can't become a picture."))), "image/png"));

/**
 * `{ type: "md2magic:picture", id, md }` asks for the first slide as a picture, such as for a video. The answer is
 * `{ type: "md2magic:picture", id, full, empty, width, height, blocks, images }`: the slide with and without its blocks, and
 * where they are. `files` are images of its own as data URLs, and `images` says where they are, for a video that plays there.
 */
export function Picture({ ask, onDone }: { ask: PictureAsk; onDone(): void }) {
  const { deck, look, src } = useDeck();
  const root = useRef<HTMLDivElement>(null);
  const done = useEffectEvent(onDone);
  const slide = deck.slides[0];
  useEffect(() => {
    // The one before is open until this one is.
    if (src !== ask.md) return;
    let gone = false;
    void (async () => {
      // Fonts, logos and pictures, and the size that fits them.
      await wait(150);
      await Promise.race([Promise.all([document.fonts.ready, logosSettled()]), wait(4000)]);
      const frames = [...(root.current?.querySelectorAll("iframe") ?? [])];
      if (frames.length) {
        // A layout of its own is a page of its own, and gets its style once it is there.
        await Promise.race([Promise.all(frames.map((f) => new Promise((r) => f.addEventListener("load", r, { once: true })))), wait(1500)]);
        await wait(400);
      }
      await Promise.race([Promise.all([...(root.current?.querySelectorAll("img") ?? [])].map((i) => i.decode().catch(() => {}))), wait(6000)]);
      await wait(150);
      const el = root.current?.querySelector<HTMLElement>("[data-slide-frame]");
      if (gone) return;
      if (!el) throw new Error("There is no slide here.");
      const at = el.getBoundingClientRect();
      const parts = [...el.querySelectorAll<HTMLElement>("[data-nth]")];
      const blocks = parts.map((p) => p.getBoundingClientRect()).map((r) => ({ x: r.left - at.left, y: r.top - at.top, width: r.width, height: r.height }));
      const names = Object.keys(ask.files);
      const images = [...el.querySelectorAll("img")].flatMap((img) => {
        const name = names.find((n) => ask.files[n] === img.src);
        // What cuts it off is around it.
        const box = img.parentElement!;
        const r = box.getBoundingClientRect();
        return name ? [{ name, x: r.left - at.left, y: r.top - at.top, width: r.width, height: r.height, radius: parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0, block: parts.findIndex((p) => p.contains(img)) }] : [];
      });
      const full = await png(await slideCanvas(el));
      parts.forEach((p) => (p.style.visibility = "hidden"));
      const empty = await png(await slideCanvas(el));
      if (!gone) tell("picture", { id: ask.id, full, empty, width: at.width, height: at.height, blocks, images });
    })()
      .catch((e: unknown) => gone || tell("picture", { id: ask.id, error: e instanceof Error ? e.message : String(e) }))
      .finally(() => gone || done());
    return () => void (gone = true);
  }, [ask, src]);
  return <div ref={root} style={{ position: "fixed", left: 0, top: 0, width: WIDTH }}>{slide && <SlideView slide={slide} index={0} total={1} look={look} />}</div>;
}
