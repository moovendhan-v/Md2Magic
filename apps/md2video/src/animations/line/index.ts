import { animation, numberOf } from "../kit";
import { both, clamp, ease, font, heading, lift, mix, panel, since, spring, wide } from "@/lib/draw";

const TIME = /^(?:year|quarter|month|week|day|date|hour|time|version|release|sprint)s?$/i;
export default animation({
  id: "line",
  about: "How a number changed over time, as a line that is drawn from left to right. For a table with a time and a number in each row, three to sixteen rows. Take only real numbers.",
  like: "line chart; growth; trend; over time; history of a number; latency graph",
  needs: { what: "a table with two columns, the second with numbers, and three rows or more", has: (s) => (s.table?.length ?? 0) > 3 && s.table!.slice(1).every((r) => numberOf(r[1])) },
  suits: (s) => ((s.table?.length ?? 0) > 3 && s.table![0].length === 2 && TIME.test(s.table![0][0]) && s.table!.slice(1).every((r) => numberOf(r[1])) ? 9 : 0),
  draw(d) {
    const { c, page: { body }, colors, scene, t } = d;
    heading(d);
    const rows = (scene.table ?? []).slice(1, 17).flatMap((r) => (numberOf(r[1]) ? [{ name: r[0], ...numberOf(r[1])! }] : []));
    if (rows.length < 2) return;
    const come = spring(since(t, scene.from + 0.25, 0.8));
    if (come <= 0) return;
    const card = { ...body, y: body.y + (1 - come) * 90 };
    c.globalAlpha = Math.min(1, come * 1.4);
    lift(c, colors.dark, () => panel(c, card, 32, colors.card));
    const plot = { x: card.x + 80, y: card.y + 130, w: card.w - 160, h: card.h - 230 };
    const most = Math.max(...rows.map((r) => r.value));
    const least = Math.min(0, ...rows.map((r) => r.value));
    const spot = (i: number) => ({ x: plot.x + (plot.w * i) / (rows.length - 1), y: plot.y + plot.h * (1 - (rows[i].value - least) / (most - least || 1)) });
    c.strokeStyle = colors.line;
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(plot.x, plot.y + (plot.h * i) / 3);
      c.lineTo(plot.x + plot.w, plot.y + (plot.h * i) / 3);
      c.stroke();
    }
    // As long as the voice speaks, or a few seconds.
    const from = scene.from + 0.9;
    const v = both(since(t, from, Math.min(6, Math.max(1.8, (scene.to - scene.from) * 0.55)))) * (rows.length - 1);
    const i = Math.min(rows.length - 2, Math.floor(v));
    const tip = { x: mix(spot(i).x, spot(i + 1).x, v - i), y: mix(spot(i).y, spot(i + 1).y, v - i) };
    const path = () => {
      c.beginPath();
      c.moveTo(spot(0).x, spot(0).y);
      for (let k = 1; k <= i; k++) c.lineTo(spot(k).x, spot(k).y);
      c.lineTo(tip.x, tip.y);
    };
    if (t > from) {
      path();
      c.lineTo(tip.x, plot.y + plot.h);
      c.lineTo(plot.x, plot.y + plot.h);
      c.closePath();
      c.globalAlpha = 0.14;
      c.fillStyle = colors.accent;
      c.fill();
      c.globalAlpha = 1;
      path();
      c.strokeStyle = colors.accent;
      c.lineWidth = 9;
      c.lineJoin = c.lineCap = "round";
      c.stroke();
      panel(c, { x: tip.x - 14, y: tip.y - 14, w: 28, h: 28 }, 14, colors.accent);
      panel(c, { x: tip.x - 6, y: tip.y - 6, w: 12, h: 12 }, 6, colors.on);
      font(c, 54, "display");
      const said = rows[0].write(mix(rows[i].value, rows[i + 1].value, v - i));
      const w = wide(c, said);
      c.fillStyle = colors.text;
      // Above all of the line that is below the words.
      const left = Math.min(plot.x + plot.w - w, tip.x - w / 2) - 20;
      const near = rows.flatMap((_, k) => (k <= i && spot(k).x > left - plot.w / (rows.length - 1) ? [mix(spot(k).y, spot(k + 1).y, clamp((left - spot(k).x) / (spot(k + 1).x - spot(k).x)))] : []));
      const high = Math.min(tip.y, ...near) - 36;
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      c.fillText(said, Math.min(plot.x + plot.w - w, Math.max(plot.x, tip.x - w / 2)), high);
    }
    c.textAlign = "center";
    c.textBaseline = "top";
    font(c, 28, "sans", 600);
    const every = Math.ceil((Math.max(...rows.map((r) => wide(c, r.name))) + 24) / (plot.w / (rows.length - 1)));
    c.fillStyle = colors.soft;
    rows.forEach((r, k) => {
      if (k % every) return;
      c.globalAlpha = ease(clamp(v - k + 1));
      c.fillText(r.name, spot(k).x, plot.y + plot.h + 26);
    });
    c.globalAlpha = 1;
  },
});
