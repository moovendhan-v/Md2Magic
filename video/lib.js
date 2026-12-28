// Movement, text and the parts that several scenes use.
export const C = { docs: "#f5a81c", slides: "#2a5cf0", arch: "#7443e6", db: "#047857", api: "#0e7490", task: "#f97316" };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
/** A spring from 0 to 1 that starts at t = 0. f: how quick, z: how calm (1 does not go past its end). */
export const sp = (t, f = 1.5, z = 0.86) => {
  if (t <= 0) return 0;
  const w = f * 6.283;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
};
export const io = (x) => { x = cl(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; }, inn = (x) => cl(x) ** 3, out = (x) => 1 - (1 - cl(x)) ** 4;
/** A press: from 0 to 1 and back. */
export const tap = (t, a, d = 0.28) => Math.sin(cl((t - a) / d) * Math.PI);
export const typed = (t, a, s, v = 34) => s.slice(0, Math.floor(cl((t - a) * v, 0, s.length)));

export const el = (parent, cls = "a", html = "", css = "") => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; e.style.cssText = css; parent.append(e); return e; };
/** Puts the middle of an element at x, y. */
export const put = (e, x, y, s = 1, o = 1, r = 0, blur = 0) => {
  const on = o > 0.003; e.style.display = on ? "" : "none"; if (!on) return;
  e.style.opacity = o > 0.997 ? 1 : o;
  e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(-50%,-50%) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
  e.style.filter = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : "";
};
/** Comes in at a from dx, dy, and goes out at b. */
export const pop = (e, t, a, x, y, { b = 999, s = 1, dx = 0, dy = 90, r = 0, from = 0.7, f = 1.35, z = 0.8, float = 0 } = {}) => {
  const k = sp(t - a, f, z), q = inn((t - b) / 0.35);
  put(e, x + (1 - k) * dx, y + (1 - k) * dy - q * 60 + Math.sin(t * 1.5 + x) * float, mix(from, s, k) * (1 - 0.1 * q), cl(k * 2.4) * (1 - q), (1 - k) * r, q * 10);
};

const icons = {};
await Promise.all("file-text presentation network database braces smartphone server list-ordered users mail folder folder-git-2 key-round play zap check terminal triangle-alert git-commit-horizontal file-type square-kanban".split(" ").map(async (n) => { icons[n] = (await (await fetch(`node_modules/lucide-static/icons/${n}.svg`)).text()).replace(/<!--.*?-->/s, ""); }));
await Promise.all(["800 40px Archivo", "500 40px Geist", "600 40px Geist", "500 40px Mono"].map((f) => document.fonts.load(f)));
export const svg = (n) => icons[n];
export const icon = (n, size, bg, fg = "#fff", r = 0.27) => `<div class="ic" style="width:${size}px;height:${size}px;border-radius:${size * r}px;background:${bg};color:${fg}">${icons[n]}</div>`;

/** A headline whose words rise one after another. */
export function text(parent, s, { x = 140, y = 158, size = 104, align = "left", css = "" } = {}) {
  const e = el(parent, "t", "", `left:${x}px;top:${y}px;font-size:${size}px;${css}`);
  const words = s.split(" ").map((w) => { const o = document.createElement("span"); o.textContent = w; e.append(o, " "); return o; });
  return (t, a, b = 999, step = 0.05) => {
    const on = t > a && t < b + 0.5; e.style.display = on ? "" : "none"; if (!on) return;
    e.style.transform = `translate(${align === "center" ? -50 : 0}%,-50%)`;
    words.forEach((w, i) => {
      const k = sp(t - a - i * step, 1.5, 0.95), q = inn((t - b - i * 0.015) / 0.3), f = (1 - cl(k)) * 12 + q * 12;
      w.style.opacity = cl(k * 1.5) * (1 - q); w.style.transform = `translateY(${((1 - k) * size * 0.7 - q * size * 0.55).toFixed(2)}px)`; w.style.filter = f > 0.2 ? `blur(${f.toFixed(1)}px)` : "";
    });
  };
}

/** A diagram. nodes: [icon, name, x, y]; each node i > 0 is joined to the one before it. */
export function diagram(parent, nodes, color, scale = 1) {
  const s = el(parent, "a", '<svg width="1920" height="1080" style="position:absolute;left:0;top:0;overflow:visible"></svg>').firstChild;
  const N = nodes.map(([ic, name, x, y]) => ({ x, y, e: el(parent, "a node", icon(ic, 86, color) + `<span>${name}</span>`) }));
  const L = N.slice(1).map(() => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = `<line stroke="${color}" stroke-width="7" stroke-linecap="round"/>` + `<circle r="12" fill="${color}"/>`.repeat(3); s.append(g); return g; });
  // starts: when each node comes. speed: of the dots. at(i): where node i is and how large, if it moves.
  return { N, draw(t, starts, { speed = 1.1, at = (i) => [N[i].x, N[i].y, scale], gone = 0, dots = 2 } = {}) {
    const P = N.map((n, i) => { const [x, y, z] = at(i), k = sp(t - starts[i], 1.6, 0.74); put(n.e, x, y + (1 - k) * 40, mix(0.4, z, k), cl(k * 2.2) * (1 - gone), 0, gone * 12); return [x, y, z]; });
    L.forEach((g, i) => {
      const [x1, y1, z] = P[i], [x2, y2] = P[i + 1], a = starts[i + 1] + 0.12, k = out((t - a) / 0.45), up = Math.abs(y2 - y1) > Math.abs(x2 - x1), sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1);
      const A = up ? [x1, y1 + sy * 108 * z] : [x1 + sx * 114 * z, y1], B = up ? [x2, y2 - sy * 108 * z] : [x2 - sx * 114 * z, y2], [l, ...c] = g.children;
      g.style.opacity = t > a ? 1 - gone : 0;
      for (const [n, v] of [["x1", A[0]], ["y1", A[1]], ["x2", mix(A[0], B[0], k)], ["y2", mix(A[1], B[1], k)]]) l.setAttribute(n, v);
      c.forEach((o, j) => { const f = (((t * speed + j / dots - i * 0.2) % 1) + 1) % 1; o.setAttribute("cx", mix(A[0], B[0], f)); o.setAttribute("cy", mix(A[1], B[1], f)); o.style.opacity = j < dots && k > 0.98 ? Math.sin(f * Math.PI) : 0; });
    });
  } };
}

/** The pointer. path: [time, x, y] ..., it is on its way for the time before each. clicks: times. */
export function pointer(parent) {
  const e = el(parent, "a", '<svg width="84" height="84" viewBox="0 0 24 24" style="filter:drop-shadow(0 8px 10px #0006)"><path d="M5 2.6 19.6 11c.8.5.7 1.7-.2 1.9l-5.900 1.500-3 5.400c-.5.900-1.800.700-2-.3L4 3.700c-.1-.8.400-1.300 1-1.100z" fill="#09090b" stroke="#fff" stroke-width="1.500"/></svg>', "z-index:50");
  return (t, from, path, clicks, b = 999) => {
    let [x, y] = path[0].slice(1); const s = path[0];
    x = s[1] + 420; y = s[2] + 420;
    for (const [a, X, Y] of path) { const k = io((t - (a - 0.75)) / 0.75); x = mix(x, X, k); y = mix(y, Y, k) - Math.sin(k * Math.PI) * 34; }
    const p = Math.max(0, ...clicks.map((c) => tap(t, c - 0.1)));
    put(e, x + 24, y + 30, 1 - 0.18 * p, cl((t - from) * 6) * (1 - cl((t - b) * 5)));
  };
}

// ---------- recordings of the real apps ----------
const marks = await (await fetch("clips/marks.json")).json(), look = () => document.documentElement.dataset.theme, shown = [], all = [];
const place = (n) => (marks.both[n] ? n : `${look()}/${n}`), exact = new URLSearchParams(location.search).has("record");
/** Call it after a change of the theme: each recording is there in light and in dark. */
export const onTheme = () => all.forEach((f) => f());
/** Where the camera is at t. path: [time, x, y, zoom] ..., in the 1280 x 720 of the recording. It moves for the second before each. */
const lens = (t, path) => {
  let [x, y, z] = [640, 360, 1];
  for (const [a, X, Y, Z] of path) { const k = io((t - a + 0.5) / 1.1); x = mix(x, X, k); y = mix(y, Y, k); z = mix(z, Z, k); }
  return `scale(${z}) translate(${(-cl(x, 640 / z, 1280 - 640 / z) + 640 / z).toFixed(2)}px,${(-cl(y, 360 / z, 720 - 360 / z) + 360 / z).toFixed(2)}px)`;
};
/** For the exact film, record.mjs has unpacked each recording into its pictures. The name of a picture is its time, in sixtieths of a second. */
const frames = (name, view) => {
  const img = document.createElement("img"), list = fetch(`work/frames/${place(name)}/list.json`).then((r) => r.json()); let now = -1; img.alt = ""; img.style.cssText = "left:0;top:0;width:1280px;height:720px;z-index:1"; view.append(img);
  return async (at) => { const L = await list, k = at * 60 + 0.01; let a = 0, b = L.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (L[m] <= k) a = m; else b = m - 1; } if (now === L[a]) return; now = L[a]; img.src = `work/frames/${place(name)}/${now}.jpg`; await img.decode(); };
};
/** A window with a recording. draw(t, map, cam): map gives [time in the film, time in the recording] ..., from the marks of the recording. */
export function demo(parent, name, { w = 1536, html = "" } = {}) {
  const e = el(parent, "a shot", `<div class="view">${html || "<video muted playsinline preload='auto'></video>"}</div>`, `width:${w}px;height:${(w * 9) / 16}px`), view = e.firstChild, v = view.querySelector("video");
  view.style.zoom = w / 1280;
  if (v) { const load = () => { v.src = `clips/${place(name)}.webm`; }; if (exact) load.frames = frames(name, view); load.v = v; if (!exact) { all.push(load); load(); } v.frames = load.frames; }
  return { e, view, draw(t, map, cam = []) {
    view.style.transform = lens(t, cam); if (!v) return;
    const P = map(marks.both[name] ?? marks[look()][name]); let i = P.length - 1; while (i > 0 && P[i][0] > t) i--;
    const [a, x] = P[i], [b, y] = P[i + 1] ?? [a + 1, x], rate = b > a ? (y - x) / (b - a) : 0;
    shown.push({ v, at: Math.max(0, x + cl(t - a, 0, b - a) * rate), rate });
  } };
}
/** A picture that is there in light and in dark. */
export const still = (parent, name, css = "") => { const i = document.createElement("img"), load = () => { i.src = `clips/${place(name)}.webp`; }; i.alt = ""; i.style.cssText = css; parent.append(i); all.push(load); load(); return i; };
/** Brings the recordings to the moment that was drawn. how: "record" waits for each picture, "play" lets them run. */
export async function ready(how) {
  const now = shown.splice(0);
  for (const f of all) if (f.v && !now.some((s) => s.v === f.v)) f.v.pause();
  await Promise.all(now.map(async ({ v, at, rate }) => {
    if (how === "record") return v.frames(at);
    if (how === "play" && rate > 0.05) { v.playbackRate = cl(rate, 0.1, 8); if (v.paused) v.play().catch(() => {}); if (Math.abs(v.currentTime - at) > 0.18 && !v.seeking) v.currentTime = at; }
    else { v.pause(); if (Math.abs(v.currentTime - at) > 0.03 && !v.seeking) v.currentTime = at; }
  }));
}

const scenes = [];
/** A scene lies over the one before it. It opens as a circle from a point, as on the website. */
export function scene(start, { bg = "var(--bg)", fg = "var(--ink)", from = [960, 540] }, build) {
  const box = el(document.getElementById("stage"), "scene", "", `background:${bg};color:${fg}`), cam = el(box, "cam");
  scenes.push({ start, from, box, cam, draw: build(cam) });
}
export function run(t) {
  scenes.forEach((s, i) => {
    const end = scenes[i + 1]?.start ?? 1e9, on = t >= s.start && t < end + 0.85; s.box.style.display = on ? "block" : "none"; if (!on) return;
    const k = i ? io((t - s.start) / 0.8) : 1, q = inn((t - end) / 0.8), [x, y] = s.from;
    s.box.style.clipPath = k < 1 ? `circle(${(k * 2210).toFixed(1)}px at ${x}px ${y}px)` : "";
    const lt = t - s.start;
    s.cam.style.transform = `translate(${(Math.sin(t * 0.55) * 6).toFixed(2)}px,${(Math.cos(t * 0.47) * 5).toFixed(2)}px) scale(${(1 + 0.07 * (1 - sp(lt, 0.55, 1)) + Math.min(0.03, 0.004 * lt) + 0.1 * q).toFixed(5)})`;
    s.draw(t);
  });
}
