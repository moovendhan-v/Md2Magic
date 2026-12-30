import { renderToStaticMarkup } from "react-dom/server";
import { DiagramScene } from "@/components/diagram/diagram-scene";
import { viewBox } from "@/domain/layout/types";
import { parse } from "@/domain/dsl/parse";
import { layout } from "@/domain/layout";
import { paletteOf } from "@/domain/looks/palette";
import { PALETTES } from "@/domain/render/palette";

/** The drawing as an SVG document, with where everything is in it. Independent of what is on screen. */
export async function pictureOf(source: string, dark = false) {
  const scene = await layout(parse(source).diagram);
  const palette = paletteOf(scene.style, PALETTES[dark ? "dark" : "light"]);
  const svg =
    renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" width={scene.width} height={scene.height} viewBox={viewBox(scene)}>
        <rect x={scene.x} y={scene.y} width="100%" height="100%" fill={palette.background} />
        <DiagramScene scene={scene} palette={palette} />
      </svg>,
    ) + "\n";
  return { svg, scene, background: palette.background };
}

/** A light-theme SVG of the source. */
export const renderSvg = async (source: string) => (await pictureOf(source)).svg;
