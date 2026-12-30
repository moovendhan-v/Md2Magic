import { animation } from "../kit";
import { both, clamp, ease, heading, lift, mix, panel, since, spring, type Rect } from "@/lib/draw";
import type { DrawnDiagram } from "@/lib/ask";
import type { TimedBeat } from "@/lib/time";

const around = (r: Rect[], pad: number): Rect => {
  const x = Math.min(...r.map((b) => b.x)) - pad;
  const y = Math.min(...r.map((b) => b.y)) - pad;
  return { x, y, w: Math.max(...r.map((b) => b.x + b.w)) + pad - x, h: Math.max(...r.map((b) => b.y + b.h)) + pad - y };
};
const within = (v: number, from: number, to: number) => Math.min(to, Math.max(from, v));
const same = (a: string, b: string) => a.toLowerCase().trim() === b.toLowerCase().trim();

/** What a sentence is about: boxes, and the arrows between them. */
function aboutOf(beat: TimedBeat, first: boolean, d: DrawnDiagram) {
  const wires = beat.step ? d.wires.flatMap((w, i) => (w.step && (w.step === beat.step || w.step.replace(/\D+$/, "") === beat.step) ? [i] : [])) : [];
  let ids = wires.flatMap((i) => [d.wires[i].from, d.wires[i].to]);
  if (beat.show) ids = beat.show.flatMap((n) => d.nodes.filter((x) => same(x.id, n) || same(x.label, n)).map((x) => x.id).concat(d.groups.filter((x) => same(x.id, n) || same(x.label, n)).map((x) => x.id)));
  // The first sentence is about all of it. After that, a box that is named is what to look at.
  else if (!beat.step && !first) ids = d.nodes.filter((n) => n.label.length > 2 && new RegExp(`(?<![\\p{L}\\p{N}])${n.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu").test(beat.text)).map((n) => n.id);
  return { ids: [...new Set(ids)], wires };
}

export default animation({
  id: "diagram",
  about: "An md2arch diagram that builds itself. The camera goes in on what the voice names, follows the arrows of a step, and goes out again. For a block marked `md2arch`.",
  like: "architecture; cloud; aws; workflow; flowchart; process; sequence diagram; database diagram; system design; network",
  needs: { what: "a block marked `md2arch`", has: (s) => s.block?.app === "arch" },
  suits: (s) => (s.block?.app === "arch" ? 9 : 0),
  draw(o) {
    const { c, page: { body, format }, colors, scene, t, drawn: d } = o;
    heading(o);
    const come = spring(since(t, scene.from + 0.25, 0.8));
    if (come <= 0) return;
    const outer = { ...body, y: body.y + (1 - come) * 90 };
    const inner = { x: outer.x + 22, y: outer.y + 22, w: outer.w - 44, h: outer.h - 44 };
    c.save();
    c.globalAlpha = Math.min(1, come * 1.4);
    lift(c, colors.dark, () => panel(c, outer, 34, colors.accent));
    panel(c, inner, 18, d?.app === "arch" ? d.background : colors.card);
    c.beginPath();
    c.roundRect(inner.x, inner.y, inner.w, inner.h, 18);
    c.clip();
    if (d?.app === "arch") {
      const pad = 34;
      const scaleFor = (r: Rect) => Math.min(inner.w / r.w, inner.h / r.h);
      const whole = { x: d.all.x - pad, y: d.all.y - pad, w: d.all.w + pad * 2, h: d.all.h + pad * 2 };
      const least = Math.min(scaleFor(whole), 2.4);
      const cameraFor = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, z: r === whole ? least : Math.min(scaleFor(r), Math.max(2.7, least * 1.7), 3.4) });
      const start = scene.from + 0.65;
      const order = [...d.nodes].sort((a, b) => (format === "tall" ? a.y - b.y : a.x - b.x) || a.y - b.y).map((n) => n.id);
      // It is there before the camera goes to the first part of it.
      const next = scene.beats[1]?.from ?? scene.to;
      const each = Math.min(0.5, Math.max(1.4, Math.min(4.2, next - start - 1.6)) / Math.max(1, order.length));
      // A long one can hardly be read as a whole. So the camera goes along while it is built, and then shows all of it.
      const near = Math.min(2.4, format === "tall" ? inner.w / whole.w : inner.h / whole.h);
      const long = near > least * 1.25;
      const middles = order.map((id) => d.nodes.find((n) => n.id === id)!.box).map((b) => (format === "tall" ? b.y + b.h / 2 : b.x + b.w / 2));
      const opening = () => {
        const all = cameraFor(whole);
        if (!long) return all;
        // The newest box is a little right of the middle. The mean over a short time makes the way smooth.
        const along = (at: number) => {
          const k = within((at - start - 0.3) / each, 0, middles.length - 1);
          return mix(middles[Math.floor(k)], middles[Math.ceil(k)], k % 1);
        };
        const newest = [-3, -2, -1, 0, 1, 2, 3].reduce((sum, k) => sum + along(t + k * 0.13) / 7, 0);
        const out = both((t - start - 0.2 - order.length * each - 0.2) / 1.1);
        const seen = [Math.min(whole.w, inner.w / near) / 2, Math.min(whole.h, inner.h / near) / 2];
        const at = format === "tall" ? { x: all.x, y: within(newest - seen[1] * 0.2, whole.y + seen[1], whole.y + whole.h - seen[1]) } : { x: within(newest - seen[0] * 0.3, whole.x + seen[0], whole.x + whole.w - seen[0]), y: all.y };
        return { x: mix(at.x, all.x, out), y: mix(at.y, all.y, out), z: mix(near, least, out) };
      };
      let camera = opening();
      let look = 0;
      let now: ReturnType<typeof aboutOf> = { ids: [], wires: [] };
      let before = now;
      let from = scene.from;
      scene.beats.forEach((b, i) => {
        if (t < b.from - 0.1) return;
        const about = aboutOf(b, i === 0, d);
        const boxes = about.ids.flatMap((id) => [...d.nodes.filter((n) => n.id === id).map((n) => n.box), ...d.groups.filter((g) => g.id === id)]).concat(about.wires.flatMap((i) => [d.wires[i].box ?? [], d.labels.filter((l) => l.wire === i)].flat()));
        // The beginning has its own way.
        if (!i && !boxes.length) return void ([before, now, from] = [now, about, b.from]);
        const to = cameraFor(boxes.length ? around(boxes, 56) : whole);
        const v = both((t - b.from + 0.1) / 1);
        camera = { x: mix(camera.x, to.x, v), y: mix(camera.y, to.y, v), z: mix(camera.z, to.z, v) };
        look = mix(look, boxes.length ? 1 : 0, v);
        if (about.ids.length || !boxes.length) [before, now, from] = [now, about, b.from];
      });
      c.translate(inner.x + inner.w / 2, inner.y + inner.h / 2);
      c.scale(camera.z, camera.z);
      c.translate(-camera.x, -camera.y);
      const nodeAt = (id: string) => start + 0.3 + Math.max(0, order.indexOf(id)) * each;
      const change = both((t - from + 0.1) / 0.6);
      const inGroup = (a: typeof now, box: Rect) => a.ids.some((id) => d.groups.some((g) => g.id === id && box.x >= g.x && box.y >= g.y && box.x + box.w <= g.x + g.w + 1 && box.y + box.h <= g.y + g.h + 1));
      const lit = (is: (a: typeof now) => boolean) => {
        const of = (a: typeof now) => (!a.ids.length || is(a) ? 1 : 0.24);
        return mix(of(before), of(now), change);
      };
      const base = c.globalAlpha;
      const put = (p: { x: number; y: number; w: number; h: number; image: CanvasImageSource }, alpha: number, size = 1) => {
        if (alpha <= 0) return;
        c.globalAlpha = base * clamp(alpha);
        const [w, h] = [p.w * size, p.h * size];
        c.drawImage(p.image, p.x + (p.w - w) / 2, p.y + (p.h - h) / 2, w, h);
        c.globalAlpha = base;
      };
      const calm = 1 - look * 0.45;
      if (d.rest) put(d.rest, since(t, start, 0.5));
      d.groups.forEach((g, i) => put(g, since(t, start + i * 0.1, 0.5) * calm));
      d.wires.forEach((w, i) => {
        const at = Math.max(nodeAt(w.from), nodeAt(w.to)) + 0.25;
        const v = both(since(t, at, 0.6));
        if (v <= 0) return;
        const on = now.wires.includes(i) ? change : before.wires.includes(i) ? 1 - change : 0;
        const alpha = lit((a) => (a.wires.length ? a.wires.includes(i) : a.ids.includes(w.from) && a.ids.includes(w.to)));
        if (w.image) return put(w.image, v * alpha);
        if (!w.path || !w.shape || !w.long) return;
        c.globalAlpha = base * alpha;
        c.strokeStyle = c.fillStyle = on > 0.5 ? colors.accent : w.color;
        c.lineWidth = w.width * (1 + on * 0.9);
        const long = w.long * v;
        // Dashes stay where they are while the line grows.
        c.setLineDash(w.dashed ? [...Array.from({ length: Math.floor(long / 10) * 2 }, (_, k) => (k % 2 ? 4 : 6)), Math.min(6, long % 10), w.long + 20] : [long, w.long + 20]);
        c.stroke(w.shape);
        c.setLineDash([]);
        const tip = w.path.getPointAtLength(long);
        const back = w.path.getPointAtLength(Math.max(0, long - 3));
        c.save();
        c.translate(tip.x, tip.y);
        c.rotate(Math.atan2(tip.y - back.y, tip.x - back.x));
        c.beginPath();
        const head = 11 * (1 + on * 0.35);
        c.moveTo(1, 0);
        c.lineTo(-head, -head * 0.48);
        c.lineTo(-head, head * 0.48);
        c.closePath();
        c.fill();
        c.restore();
        c.globalAlpha = base;
      });
      d.heads.forEach((g, i) => put(g, since(t, start + 0.2 + i * 0.1, 0.5) * calm));
      for (const n of d.nodes) {
        const v = spring(since(t, nodeAt(n.id), 0.7));
        put(n, Math.min(1, v * 1.5) * lit((a) => a.ids.includes(n.id) || inGroup(a, n.box)), mix(0.7, 1, v));
      }
      d.labels.forEach((l) => {
        const w = d.wires[l.wire];
        put(l, since(t, Math.max(nodeAt(w.from), nodeAt(w.to)) + 0.6, 0.4) * lit((a) => (a.wires.length ? a.wires.includes(l.wire) : a.ids.includes(w.from) && a.ids.includes(w.to))));
      });
      // What travels along the arrows.
      const built = start + 0.3 + order.length * each + 1;
      d.wires.forEach((w, i) => {
        if (!w.path || !w.long || t < built) return;
        const on = now.wires.length ? now.wires.includes(i) : !now.ids.length || (now.ids.includes(w.from) && now.ids.includes(w.to));
        if (!on) return;
        const turn = ((t - built) / 1.5 + (now.wires.length ? 0 : i * 0.17)) % 1;
        const p = w.path.getPointAtLength(w.long * both(turn));
        c.globalAlpha = base * Math.min(1, turn * 6, (1 - turn) * 6) * ease(since(t, built, 0.5));
        c.fillStyle = colors.accent;
        c.beginPath();
        c.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = base;
      });
    }
    c.restore();
  },
});
