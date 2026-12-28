"use client";

import { useEffect, useState } from "react";
import { DiagramScene } from "@/components/diagram/diagram-scene";
import { parse } from "@/domain/dsl/parse";
import { layout } from "@/domain/layout";
import { viewBox, type Scene } from "@/domain/layout/types";
import { paletteOf } from "@/domain/looks/palette";
import { PALETTES } from "@/domain/render/palette";

/** A finished drawing, to look at. */
export default function Still({ source, dark = false }: { source: string; dark?: boolean }) {
  const [scene, setScene] = useState<Scene>();
  useEffect(() => {
    let on = true;
    layout(parse(source).diagram).then((s) => on && setScene({ ...s, title: undefined }));
    return () => { on = false; };
  }, [source]);
  return scene && <svg aria-hidden className="size-full motion-safe:animate-in motion-safe:fade-in-0" viewBox={viewBox(scene)}><DiagramScene scene={scene} palette={paletteOf(scene.style, PALETTES[dark ? "dark" : "light"])} /></svg>;
}
