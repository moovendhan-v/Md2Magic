import { activeOf, animation, numberOf } from "../kit";
import { ease, fit, font, heading, mix, panel, since, wide } from "@/lib/draw";
import { reveals } from "@/lib/time";

export default animation({
  id: "bars",
  about: "Numbers as bars that grow and count up, and the one the voice speaks of lights up. For a table with a name and a number in each row, two to eight rows. Take only real numbers.",
  like: "bar chart; compare numbers; benchmark results; statistics; ranking; which is faster",
  needs: { what: "a table with two columns, the second with numbers", has: (s) => (s.table?.length ?? 0) > 1 && s.table!.slice(1).every((r) => numberOf(r[1])) },
  suits: (s) => ((s.table?.length ?? 0) > 2 && s.table![0].length === 2 && s.table!.slice(1).every((r) => numberOf(r[1])) ? 8 : 0),
  draw(d) {
    const { c, page: { body, format }, colors, scene, t } = d;
    heading(d);
    const rows = (scene.table ?? []).slice(1, 9).map((r) => ({ name: r[0], ...(numberOf(r[1]) ?? { value: 0, write: () => r[1] ?? "" }) }));
    if (!rows.length) return;
    const most = Math.max(...rows.map((r) => Math.abs(r.value)), 1e-9);
    const at = reveals(scene, rows.map((r) => r.name));
    const active = scene.beats.length ? activeOf(at, t) : rows.findIndex((r) => Math.abs(r.value) === most);
    const each = Math.min(body.h / rows.length, 150);
    const top = body.y + (body.h - each * rows.length) / 2;
    const flat = format === "wide";
    const names = flat ? Math.min(460, Math.max(...rows.map((r) => (font(c, 38, "sans", 600), wide(c, r.name)))) + 40) : 0;
    font(c, 44, "display");
    const room = body.w - names - Math.max(...rows.map((r) => wide(c, r.write(r.value)))) - 28;
    rows.forEach((r, i) => {
      const v = ease(since(t, at[i], 1.1));
      const y = top + each * i;
      const high = flat ? Math.min(76, each * 0.62) : Math.min(58, each * 0.42);
      const by = flat ? y + (each - high) / 2 : y + each - high - 10;
      c.globalAlpha = ease(since(t, at[i], 0.4));
      const name = fit(c, r.name, flat ? names - 40 : body.w, 1, 38, 22, (p) => font(c, p, "sans", 600));
      font(c, name.px, "sans", 600);
      c.fillStyle = colors.text;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillText(name.lines[0] ?? "", body.x, flat ? y + each / 2 : by - 28);
      const long = Math.max(10, (room * Math.abs(r.value) * v) / most);
      const on = i === active ? ease(since(t, at[i], 0.4)) : 0;
      panel(c, { x: body.x + names, y: by, w: long, h: high }, 14, colors.line);
      const old = c.globalAlpha;
      c.globalAlpha = old * mix(0.35, 1, on);
      panel(c, { x: body.x + names, y: by, w: long, h: high }, 14, colors.accent);
      c.globalAlpha = old;
      font(c, 44, "display");
      c.fillStyle = colors.text;
      c.fillText(r.write(r.value * v), body.x + names + long + 24, by + high / 2 + 2);
      c.globalAlpha = 1;
    });
  },
});
