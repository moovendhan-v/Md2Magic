import { beforeAll, describe, expect, it } from "vitest";
import { TEMPLATES } from "@/data/templates";
import { applyEdits } from "@/domain/agent/edits";
import { SYNTAX } from "@/domain/agent/syntax";
import { parse } from "@/domain/dsl/parse";
import { write } from "@/domain/dsl/write";
import { complete } from "@/domain/editor/complete";
import { highlightLine } from "@/domain/editor/highlight";
import { nudge, setStyle } from "@/domain/editor/node-edit";
import { setCustomIcons } from "@/domain/icons/custom";
import { layout, layoutNow } from "@/domain/layout";
import { runsThrough } from "@/domain/layout/route";
import type { Scene } from "@/domain/layout/types";
import { LOOK_NAMES } from "@/domain/looks/looks";
import { paletteOf } from "@/domain/looks/palette";
import { draw } from "@/domain/looks/scene";
import { PALETTES } from "@/domain/render/palette";
import { renderSvg } from "@/features/export/render-svg";

const SHOP = `diagram architecture
title Orders
direction right

shop "Shop | in the browser" [icon: users]
group aws "AWS" [icon: cloud, color: #f59e0b] {
  api "Orders API" [icon: aws-lambda]
  db "Orders" [icon: aws-dynamodb, shape: cylinder]
}
group mail "Mail" {
  queue "Jobs" [icon: queue]
  ok "Sent?" [shape: diamond]
}

1. shop -> api : HTTPS
2. api <-> db
3. api --> queue : Paid
queue -> ok
ok -> queue : No
ok -> ok
mail -> aws
`;
const styled = (style: string, source = SHOP) => layout(parse(setStyle(source, style)).diagram);
const texts = (s: Scene) => JSON.stringify(draw(s));

describe("named styles in the text", () => {
  it("are read however they are written", () => {
    for (const line of ["style: dark-glow", "style dark-glow", 'style "Dark Glow"', "  style:dark_glow  # for the talk"]) expect(parse(`${line}\na -> b`)).toMatchObject({ diagram: { style: "dark-glow" }, problems: [] });
    expect(parse("a -> b").diagram).not.toHaveProperty("style");
  });
  it("are reported when there is no such style, or no such diagram", () => {
    expect(parse("a -> b\nstyle: shiny").problems[0]).toMatchObject({ line: 2, message: expect.stringContaining("dark-glow") });
    const erd = parse("style: blueprint\ndiagram erd\nentity a {\n}");
    expect(erd.problems).toHaveLength(1);
    expect(erd.diagram.style).toBeUndefined();
  });
  it("leave a service called style alone", () => {
    const { diagram, problems } = parse('style "Style guide" [icon: web]\nstyle -> api');
    expect(problems).toEqual([]);
    expect(diagram.nodes.map((n) => n.id)).toEqual(["style", "api"]);
  });
  it("are chosen on the canvas and by an agent", () => {
    const dark = setStyle(SHOP, "dark-glow");
    expect(dark).toContain("title Orders\nstyle: dark-glow\n");
    expect(dark).not.toContain("direction right");
    expect(setStyle(dark.replace("title", "direction down\ntitle"), "blueprint")).toMatch(/direction down\n.*\nstyle: blueprint/);
    expect(setStyle(dark, null)).not.toContain("style:");
    expect(applyEdits(SHOP, [{ op: "set_style", style: "mono-line" }])).toContain("style: mono-line");
    expect(() => applyEdits("diagram erd", [{ op: "set_style", style: "mono-line" }])).toThrow("no styles");
    expect(parse(write(parse(dark).diagram)).diagram.style).toBe("dark-glow");
  });
  it("are offered and coloured in the editor, and explained to agents", () => {
    expect(complete("style: da", 9)?.items.map((i) => i.label)).toEqual(["dark-glow"]);
    expect(complete("style: ", 7, true)?.items).toHaveLength(10);
    const line = "style: dark-glow # talk";
    expect(highlightLine(line).map((t) => t.text).join("")).toBe(line);
    expect(highlightLine(line)[0]).toEqual({ type: "keyword", text: "style" });
    for (const name of LOOK_NAMES) expect(SYNTAX).toContain(`\`${name}\``);
  });
});

describe.each(LOOK_NAMES)("%s", (style) => {
  let scene: Scene;
  beforeAll(async () => { scene = await styled(style); });

  it("places and draws everything", () => {
    const { diagram } = parse(SHOP);
    expect(scene.nodes.map((n) => n.id).sort()).toEqual(diagram.nodes.map((n) => n.id).sort());
    expect(scene.edges.map((e) => [e.from, e.to])).toEqual(diagram.edges.map((e) => [e.from, e.to]));
    const inside = (x: number, y: number) => x >= scene.x && x <= scene.x + scene.width && y >= scene.y && y <= scene.y + scene.height;
    for (const e of scene.edges) {
      expect(e.points.length).toBeGreaterThan(1);
      expect(e.points.every((p) => inside(p.x, p.y))).toBe(true);
    }
    for (const n of [...scene.nodes, ...scene.groups]) expect(inside(n.x, n.y) && inside(n.x + n.width, n.y + n.height), n.id).toBe(true);
    scene.nodes.forEach((a, i) => scene.nodes.slice(i + 1).forEach((b) => expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `${a.id} covers ${b.id}`).toBe(false)));
    expect(texts(scene)).not.toMatch(/NaN|undefined/);
  });

  it("keeps groups around what is in them after something is moved", async () => {
    const source = setStyle(SHOP, style);
    const now = layoutNow(parse(nudge(source, "db", 12, 20)).diagram)!;
    const [was, db, aws] = [scene.nodes.find((n) => n.id === "db")!, now.nodes.find((n) => n.id === "db")!, now.groups.find((g) => g.id === "aws")!];
    expect(Math.hypot(db.x - was.x - 96, db.y - was.y - 160)).toBeLessThan(0.01);
    expect(db.x >= aws.x && db.x + db.width <= aws.x + aws.width && db.y + db.height <= aws.y + aws.height).toBe(true);
    for (const e of now.edges) if (e.from !== "db" && e.to !== "db" && e.from !== "mail" && e.from !== e.to) expect(runsThrough(e.points, db), `${e.from} to ${e.to}`).toBe(false);
    expect(texts(now)).not.toMatch(/NaN|undefined/);
  });

  it("draws every template that can have a style", async () => {
    for (const t of TEMPLATES) {
      const { diagram } = parse(t.source);
      if (diagram.kind === "erd" || diagram.kind === "sequence") continue;
      const s = await styled(style, t.source);
      expect(s.nodes, t.id).toHaveLength(diagram.nodes.length);
      expect(s.edges.every((e) => e.points.length > 1), t.id).toBe(true);
    }
  });

  it("lets nothing in a name become markup", async () => {
    const svg = await renderSvg(`style: ${style}\ntitle <img src=x onerror=alert(1)>\ngroup g "<script>1</script>" {\n  a "<b onload=1>|<i>" [icon: "><script>, color: red;}]\n}\na -> b : <svg onload=1>`);
    expect(svg).not.toMatch(/<(script|img|b|i|svg onload)[ >]/);
  });
});

it("writes a name on the side where no other line is", async () => {
  const source = (first: string, second: string) => `diagram architecture\nstyle: mono-line\ngroup g "G" {\n  a "A"\n  b "B"\n  c "C"\n}\n1. a -> b : ${first}\n2. a -> c : ${second}`;
  const { edges, ...rest } = await layout(parse(source("Order placed", "Save")).diagram);
  const names = draw({ ...rest, edges }).labels.map((l) => /text-anchor="end"/.test(l!.name!.__html));
  const [left, right] = edges.map((e) => e.labelAt!);
  expect(left.y).toBe(right.y);
  expect(names).toEqual(left.x < right.x ? [true, false] : [false, true]);
});

it("shows icons that people added", async () => {
  setCustomIcons([{ icon: "custom:logo", svg: "<svg/>" }]);
  for (const style of LOOK_NAMES.filter((l) => !["mono-line", "swim-lanes"].includes(l))) expect(texts(await styled(style, 'a "A" [icon: custom:logo]')), style).toContain("data:image/svg+xml");
  setCustomIcons([]);
});

it("colours what is around a diagram to fit its style", () => {
  expect(paletteOf(undefined, PALETTES.dark)).toBe(PALETTES.dark);
  expect(paletteOf("dark-glow", PALETTES.light)).toMatchObject({ dark: true, background: "#070b16" });
  expect(paletteOf("client-clean", PALETTES.dark)).toMatchObject({ dark: false, background: "#ffffff" });
});
