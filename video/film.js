// The scenes. Each one starts just before its first line is said.
import { A, END, BEAT } from "./story.js";
import { C, cl, mix, sp, io, inn, out, tap, typed, el, put, pop, svg, icon, text, diagram, pointer, scene, run, demo, still, onTheme, ready } from "./lib.js";
const lead = 0.38, B = "#09090b", W = "#fff";
const APPS = [["docs", "file-text", "md2docs", "Documents"], ["slides", "presentation", "md2slides", "Slides"], ["arch", "network", "md2arch", "Diagrams"], ["db", "database", "md2db", "Databases"], ["api", "braces", "md2api", "API docs"]];
const fgOf = (c) => (c === "docs" || c === "task" ? B : W);
const tile = (p, [c, ic, name, sub], w = 316, h = 330, size = 45) => el(p, "a tile", `<div class="ic">${svg(ic)}</div><div class="d" style="font-size:${size}px">${name}</div><p>${sub}</p>`, `width:${w}px;height:${h}px;background:${C[c]};color:${fgOf(c)}`);
const win = (p, w, h, title, body = "", right = "") => el(p, "a card", `<div class="bar">${title}${right}</div><div style="position:absolute;inset:72px 0 0 0;overflow:hidden">${body}</div>`, `width:${w}px;height:${h}px`);
const row = (ic, name, note, color = "var(--sub)") => `<div class="row" style="position:absolute;left:0;right:0;height:92px;padding:0 40px;display:flex;align-items:center;gap:24px;font:500 34px Mono"><span style="width:42px;height:42px;color:${color}" class="i">${svg(ic)}</span>${name}<span style="margin-left:auto;font:500 28px Geist;color:var(--sub)">${note}</span></div>`;
const $$ = (e, s) => [...e.querySelectorAll(s)];
const lines = (rows, size = 31, lh = 56) => rows.map(([s, c = "var(--ink)"]) => `<div class="m" style="font-size:${size}px;line-height:${lh}px;height:${lh}px;color:${c}">${s}</div>`).join("");
const slide = (p, title, body, bg = C.slides, fg = W) => el(p, "a", `<div class="d" style="font-size:54px">${title}</div><p style="font-size:32px;margin-top:22px;opacity:.9">${body}</p>`, `width:600px;height:338px;border-radius:26px;padding:48px 50px;background:${bg};color:${fg};box-shadow:var(--shadow)`);

// ---------- 1. Five pains, five answers ----------
scene(0, {}, (p) => {
  const ask = el(p, "a msg", "Is this doc still right?"), no = el(p, "a msg me", "Nobody knows.");
  const M = [["Which diagram is the latest?", 400, 170], ["Who wrote this table?", 1530, 215], ["Slides by 10?", 1580, 880], ["Is the wiki up to date?", 380, 900], ["The link is broken.", 1010, 985]].map(([s, x, y]) => ({ x, y, e: el(p, "a msg", s, "font-size:44px;height:108px;padding:0 46px") }));
  return (t) => {
    pop(ask, t, 0.02, 900, 420, { r: -3, from: 0.6 }); pop(no, t, A.h1p + 1.5, 1130, 650, { r: 3, from: 0.5 });
    M.forEach((m, i) => pop(m.e, t, A.h1p + 1.75 + i * 0.12, m.x, m.y, { r: i % 2 ? 6 : -6, float: 6 }));
  };
});
scene(A.h1s - lead, { bg: C.docs, fg: B, from: [1130, 650] }, (p) => {
  const h = text(p, "Keep it next to your code."), w = win(p, 1120, 610, "your-shop", row("folder", "src", "2 min ago") + row("folder", "tests", "2 min ago") + row("file-text", "orders.md", "2 min ago", "var(--docs)") + row("file-text", "package.json", "last week") + '<div class="hl"></div>', "<b>main</b>");
  const R = $$(w, ".row"), hl = w.querySelector(".hl"); hl.style.cssText = `position:absolute;left:18px;right:18px;height:84px;border-radius:18px;background:${C.docs}33;border:3px solid ${C.docs}`;
  return (t) => {
    const a = A.h1s; h(t, a - 0.1); pop(w, t, a - 0.05, 960, 660, { dy: 200 });
    const o = sp(t - a - 0.6, 1.5, 0.8);
    R.forEach((r, i) => { r.style.top = `${20 + (i < 2 ? i : i === 2 ? 2 : 2 + o) * 98}px`; r.style.opacity = i === 2 ? cl(o * 2) : 1; });
    R[2].style.transform = `translateX(${(1 - o) * 160}px)`; hl.style.top = "220px"; hl.style.opacity = cl(o * 2); hl.style.transform = `scale(${mix(1.1, 1, o)})`;
  };
});

const OLD = [["smartphone", "App", 420, 680], ["server", "API v1", 780, 680], ["database", "Old DB", 1140, 680], ["mail", "Email?", 1500, 680]];
scene(A.h2p - lead, { from: [960, 640] }, (p) => {
  const h = text(p, "This diagram is 6 months old."), w = win(p, 1640, 620, "architecture-final-v3.png", "", "<b>Edited 6 months ago</b>"), d = diagram(p, OLD, "#8b8b94");
  const q = [[600, 560], [960, 560], [1320, 560]].map(() => el(p, "a d", "?", "font-size:120px;color:var(--red)"));
  return (t) => {
    const a = A.h2p; h(t, a - 0.1); pop(w, t, a - 0.1, 960, 650, { dy: 200 }); d.draw(t, OLD.map((_, i) => a + 0.1 + i * 0.1), { dots: 0 });
    q.forEach((e, i) => pop(e, t, a + 1.05 + i * 0.16, 600 + i * 360, 545, { r: 30, from: 0.2, float: 8 }));
  };
});
const NEW = [["smartphone", "App", 960, 560], ["server", "API", 1260, 560], ["list-ordered", "Queue", 1560, 560], ["users", "Workers", 1560, 830]];
scene(A.h2s - lead, { bg: C.arch, fg: W, from: [960, 640] }, (p) => {
  const h = text(p, "Three lines. New diagram."), w = win(p, 1640, 620, "orders.md"), c = el(p, "a", "", "left:200px;top:470px"), d = diagram(p, NEW, C.arch, 0.98);
  const L = ["app -> api", "api -> queue", "queue -> workers"];
  return (t) => {
    const a = A.h2s; h(t, a - 0.1); pop(w, t, a - 0.5, 960, 650, { dy: 0, from: 0.98 });
    c.innerHTML = lines(L.map((s, i) => [typed(t, a + 0.05 + i * 0.36, s, 44)]), 42, 92); d.draw(t, [0.3, 0.45, 0.8, 1.2].map((x) => a + x));
  };
});

scene(A.h3p - lead, { from: [1560, 830] }, (p) => {
  const h = text(p, "Slides by 10?"), h2 = text(p, "There goes your evening.", { y: 940, size: 84 }), clock = el(p, "a d", "", "font-size:420px;letter-spacing:-.05em;font-variant-numeric:tabular-nums");
  return (t) => {
    const a = A.h3p; h(t, a - 0.1); h2(t, a + 1.1);
    const m = Math.floor(mix(18 * 60 + 5, 23 * 60 + 47, io((t - a - 0.1) / 2.3))); clock.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; pop(clock, t, a - 0.1, 960, 560, { dy: 160 });
  };
});
scene(A.h3s - lead, { bg: C.slides, fg: W, from: [960, 560] }, (p) => {
  const h = text(p, "Same file. Slides done."), S = [["Why a queue", "Nothing is lost at the peak"], ["How it works", "App, API, queue, workers"], ["What it needs", "Four parts, one file"]].map(([a, b]) => slide(p, a, b, "var(--card)", "var(--ink)"));
  S.forEach((e, i) => { e.style.height = "400px"; e.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:50px;right:50px;bottom:46px;height:120px;display:flex;gap:14px;align-items:end">${(i === 0 ? [35, 60, 100, 80, 45] : [100, 100, 100, 100].slice(0, i + 2)).map((v, j) => `<div style="flex:1;height:${v}%;border-radius:12px;background:${[C.slides, C.arch, C.docs, C.db, C.api][j]}"></div>`).join("")}</div>`); });
  return (t) => {
    const a = A.h3s; h(t, a - 0.1);
    S.forEach((e, i) => { const k = sp(t - a - 0.05 - i * 0.09, 1.3, 0.82), f = sp(t - a - 0.75, 1.1, 0.85); put(e, mix(960, 370 + i * 590, f), 640 + (1 - k) * 500 - (2 - i) * 14 * (1 - f), mix(0.8, mix(1.5, 0.93, f), k), cl(k * 2), mix(-5 + i * 5, 0, f)); e.style.zIndex = 5 - i; });
  };
});

// ---------- 2. The name ----------
scene(A.r1 - lead, { from: [1440, 880] }, (p) => {
  const h = text(p, "One text file. Five apps."), T = APPS.map((a) => tile(p, a)), rings = [0, 1, 2].map(() => el(p, "a", "", "width:1000px;height:1000px;border-radius:50%;border:3px solid var(--ink)"));
  const logo = el(p, "a", '<img src="logo.svg" width="230" height="230" style="display:block" alt="">'), name = text(p, "Md2Magic", { x: 540, y: 540, size: 200 });
  return (t) => {
    const a = A.r1, c = A.r2 - 0.55; h(t, a - 0.1, c - 0.1);
    T.forEach((e, i) => { const s = a + 0.55 + i * 0.12, k = sp(t - s, 1.3, 0.78), q = io((t - c - i * 0.03) / 0.55); put(e, mix(272 + i * 344, 360, q), 610 + (1 - k) * 640, mix(0.8, 1, k) * mix(1, 0.1, q), cl(k * 2) * (1 - inn((q - 0.7) / 0.3)), (1 - k) * (i - 2) * 9 + q * 30); });
    pop(logo, t, A.r2 - 0.12, 360, 540, { dy: 0, from: 0.2, r: -60, f: 1.5, z: 0.7 }); name(t, A.r2 + 0.02);
    rings.forEach((e, i) => { const k = out((t - A.r2 - i * BEAT) / 1.7); put(e, 360, 540, k * 2.6, t > A.r2 + i * BEAT ? (1 - k) * 0.35 : 0); });
  };
});

// ---------- 3. Ask, and get a page ----------
const TOP = { x: 192, y: 100, size: 82 }, W0 = { x: 960, y: 622 };
/** Titles that follow each other. list: [text, from, to]. */
const titles = (p, list) => { const T = list.map(([s, a, b]) => [text(p, s, TOP), a, b]); return (t) => T.forEach(([f, a, b]) => f(t, a, b)); };
const claude = (p, w, h, size = 38) => { const e = win(p, w, h, '<span class="d" style="font-size:28px;color:var(--ink)">Claude Code</span>', '<div class="x" style="padding:38px 46px"></div>'); return { e, say: (rows) => { e.querySelector(".x").innerHTML = lines(rows, size, size * 1.9); } }; };
const DOC = [["# Notification system at scale"], ["How one service sends push, SMS,", "var(--sub)"], ["email and in-app messages.", "var(--sub)"], [""], ["## The whole system"], ["```md2arch", "var(--arch)"], ["1. product -> gateway : HTTPS"], ["2. gateway -> api"], ["3a. api --> critical : 5%"], ["3b. api --> normal : 65%"], ["4. critical --> router"], ["```", "var(--arch)"]];
scene(A.q1 - lead, { bg: C.slides, fg: W, from: [480, 540] }, (p) => {
  const { q1, q2 } = A, h = titles(p, [["Just ask Claude Code.", q1 - 0.1, q2 - 0.35], ["One small text file. One link.", q2 - 0.05, 999]]), c = claude(p, 1040, 620), f = win(p, 720, 800, "notification-system.md", '<div class="code" style="padding:26px 36px"></div>'), code = f.querySelector(".code");
  const ask = "Explain our notification system";
  return (t) => {
    h(t); const m = io((t - q2 + 0.4) / 0.9); pop(c.e, t, q1 - 0.2, mix(960, 660, m), 610, { dy: 260, z: 0.88 });
    const dots = ".".repeat(1 + (Math.floor(t * 3) % 3));
    c.say([[`<span style="color:var(--sub)">&gt; </span>${typed(t, q1 + 1.7, ask, 16)}${t < q1 + 3.8 && t % 0.8 < 0.45 ? "▍" : ""}`], [""], t > q1 + 4.1 ? [`● Reading the code${t < q2 ? dots : ""}`, "var(--sub)"] : [""], t > q2 + 0.5 ? [`● Writing the file${t < q2 + 2.6 ? dots : ""}`, "var(--sub)"] : [""], t > q2 + 2.9 ? ["● Your page is ready"] : [""], t > q2 + 3.1 ? ['  <u style="color:var(--slides);text-underline-offset:8px">md2magic…/s/k3Qw9</u>'] : [""]]);
    pop(f, t, q2 - 0.05, 1460, 640, { dx: 500, dy: 0, z: 0.88 }); code.innerHTML = lines(DOC.map(([s, k], i) => [typed(t, q2 + 0.55 + i * 0.19, s, 70), k]), 30, 56);
  };
});
scene(A.q3 - lead, { from: [620, 860] }, (p) => {
  const { q3, q4 } = A, h = titles(p, [["Not a wall of text. A page.", q3 - 0.1, 999]]), d = demo(p, "page", { html: '<div class="base"></div><div class="main" style="position:absolute;left:287px;top:55px;width:993px;height:665px;overflow:hidden"><div class="in" style="position:absolute;left:0;top:0;width:993px;height:3600px;background:inherit"></div></div>' }), inner = d.view.querySelector(".in");
  still(d.view.querySelector(".base"), "page-tall", "left:0;top:0;width:1280px"); still(inner, "page-tall", "left:-287px;top:-55px;width:1280px"); d.view.querySelector(".main").style.background = "var(--page)"; still(inner, "page-e", "left:33px;top:1692px;width:928px");
  return (t) => { h(t); pop(d.e, t, q3 - 0.25, W0.x, W0.y, { dy: 240, z: 0.9 }); inner.style.transform = `translateY(${-(1123 * io((t - q3 - 2.3) / 1.5) + 549 * io((t - q3 - 4.7) / 1.3)).toFixed(2)}px)`; d.draw(t, null, [[q3 + 4.1, 760, 380, 1.18], [q3 + 6.3, 740, 360, 1.12]]); };
});
const PICTURE = (await (await fetch("clips/diagram.svg")).text()).replace(/&/g, "&amp;").replace(/</g, "&lt;"), SHORT = ['group aws "AWS Cloud" {', '  gateway "Amazon API Gateway"', '  create "AWS Lambda | Create order"', '  bus "Amazon EventBridge"', "}", "gateway -> create", "create -> bus : OrderCreated", "bus -> stock", "bus -> notify"];
scene(A.q4 - lead, { bg: C.arch, fg: W, from: [960, 620] }, (p) => {
  const a = A.q4, h = titles(p, [["Fewer lines. Fewer tokens.", a - 0.1, 999]]), l = win(p, 740, 800, "What your AI writes", `<div style="padding:26px 36px">${lines(SHORT.map((s) => [s]), 29, 54)}</div><div class="d n" style="position:absolute;left:36px;bottom:34px;font-size:84px;color:var(--green)"></div>`), r = win(p, 740, 800, "The same picture as SVG", `<div class="m s" style="padding:0 36px;white-space:pre-wrap;word-break:break-all;font-size:19px;line-height:29px;color:var(--sub)">${PICTURE}</div><div style="position:absolute;left:0;right:0;bottom:0;height:190px;background:linear-gradient(transparent,var(--card) 45%)"></div><div class="d n" style="position:absolute;left:36px;bottom:34px;font-size:84px;color:var(--red)"></div>`), s = r.querySelector(".s"), n = [l, r].map((e) => e.querySelector(".n"));
  return (t) => { h(t); pop(l, t, a - 0.15, 560, 620, { dy: 260, z: 0.88 }); pop(r, t, a + 0.75, 1360, 620, { dy: 260, z: 0.88 }); s.style.transform = `translateY(${-3300 * io((t - a - 1) / 4.2)}px)`; [[549, 1.4, 1], [11150, 1.6, 3.4]].forEach(([v, x, len], i) => { n[i].innerHTML = `${Math.round(v * io((t - a - x) / len)).toLocaleString("en-US")} <span style="font:600 32px Geist;letter-spacing:-.02em;color:var(--sub)">characters</span>`; }); };
});

// ---------- 4. The real apps ----------
/** One recorded app on its colour. */
const shows = (start, o, name, list, map, cam, more) => scene(start - lead, o, (p) => { const h = titles(p, list), d = demo(p, name), extra = more?.(p, d); return (t) => { h(t); pop(d.e, t, start - 0.25, W0.x, W0.y, { dy: 240, z: 0.9 }); d.draw(t, map, cam); extra?.(t); }; });
{
  const { w1, x3, x4, x5, w2, u1, u2 } = A;
  shows(w1, { bg: C.docs, fg: B, from: [1360, 620] }, "tour", [["Press Take a tour.", w1 - 0.1, x3 - 0.6], ["It explains every step, out loud.", x3 - 0.3, w2 - 0.35], ["It zooms in by itself.", w2 - 0.05, 999]],
    (m) => [[w1 - lead, 0], [w1 + 1.5, m.tour], [x3 - 0.6, m.tour + 1.6], [x3 - 0.6, m.x3 - 0.6], [x3, m.x3], [x4, m.x4], [x5, m.x5], [x5 + m.x6 - m.x5, m.x6], [x5 + m.end - m.x5, m.end]], [[w1 + 1.1, 300, 160, 1.7], [x3 - 0.7, 640, 360, 1]]);
  shows(u1, { bg: C.arch, fg: W, from: [960, 540] }, "rush", [["Will it survive a big sale?", u1 - 0.1, u2 - 0.35], ["Know before your customers do.", u2 - 0.05, 999]],
    (m) => [[u1 - lead, 0.3], [u1 + 2.5, m.open], [u1 + 4.1, m.rush], [u1 + 4.9, m.rush + 0.8], [u1 + 4.9 + (m.end - m.rush - 0.8) / 2, m.end]], [[u1 + 3.9, 900, 560, 1.35], [u1 + 5.2, 640, 330, 1.15], [u2 + 0.4, 1070, 250, 1.9], [u2 + 2.0, 770, 340, 2.3], [u2 + 4.2, 640, 360, 1]]);
}
const LOOKS = ["Client Clean", "AWS Frames", "Dark Glow", "Hand Sketch", "Colour Bands", "Mono Line", "Blueprint", "Pastel Flow", "Swim Lanes", "Icon Story"];
{
  const { d1, d2 } = A, s0 = d2 + 0.55, step = 2 * BEAT;
  shows(d1, { bg: C.slides, fg: W, from: [960, 700] }, "arch", [["It is only text.", d1 - 0.1, d2 - 0.35], ["Same diagram. Ten styles.", d2 - 0.05, 999]],
    (m) => [[d1 - lead, 0], [d1 + 2.2, m.type], [d1 + 4.7, m.typed], [d1 + 6.6, m.typed + 2]], [[d1 + 1.9, 330, 470, 1.55], [d1 + 4.7, 800, 390, 1.2], [d2 + 0.2, 810, 410, 1.3]], (p, d) => {
      const I = LOOKS.map((_, i) => still(d.view, `look-${i}`, "left:0;top:0;width:1280px;height:720px;z-index:2")), chip = el(p, "a btn d", "", "padding:0 44px;height:104px;font-size:50px;border-radius:52px;z-index:9;box-shadow:0 20px 50px #0006");
      return (t) => { const n = Math.floor((t - s0) / step); I.forEach((e, i) => { const k = io((t - s0 - i * step) / 0.42); e.style.display = k > 0 && i >= n - 1 ? "" : "none"; e.style.clipPath = k < 1 ? `circle(${k * 760}px at 810px 410px)` : ""; }); const j = cl(n, 0, 9); chip.textContent = LOOKS[j]; pop(chip, t, s0, 960, 1000, { dy: 80, s: 1 + 0.07 * tap(t, s0 + j * step, 0.3) }); };
    });
}
// ---------- 5. Slides ----------
{
  const { p1, p2, p3 } = A;
  scene(p1 - lead, { from: [960, 960] }, (p) => {
    const h = titles(p, [["Slides? Just ask.", p1 - 0.1, 999]]), c = claude(p, 1300, 460, 50);
    return (t) => { h(t); pop(c.e, t, p1 - 0.2, 960, 590, { dy: 240, z: 0.88 }); c.say([[`<span style="color:var(--sub)">&gt; </span>${typed(t, p1 + 0.9, "Make slides for the team", 17)}${t < p1 + 2.5 && t % 0.8 < 0.45 ? "▍" : ""}`], [""], t > p1 + 3 ? ["● 13 slides, in the same file", "var(--slides)"] : [""]]); };
  });
  shows(p2, { bg: C.slides, fg: W, from: [960, 600] }, "slides", [["Change the text. The slide follows.", p2 - 0.1, p3 - 0.35], ["PowerPoint, and still editable.", p3 - 0.05, 999]],
    (m) => [[p2 - lead, 0.2], [p2 + 2.0, m.edit], [p2 + 4.2, m.edited], [p2 + 4.5, m.edited + 0.4], [p2 + 4.5, m.n0 - 0.1], [p3 - 0.1, m.n3 + 0.5], [p3 - 0.1, m.export - 1.6], [p3 + 1.7, m.export], [p3 + 3.0, m.export + 2]], [[p2 + 1.7, 600, 290, 1.3], [p2 + 4.6, 900, 300, 1.35], [p3 + 0.4, 640, 360, 1], [p3 + 1.8, 640, 370, 1.5]], (p) => {
      const w = win(p, 1340, 826, "notification-system.pptx", `<div style="position:relative;width:1340px;height:754px;overflow:hidden"><img src="clips/pptx-orig.webp" style="width:1340px;display:block" alt=""><div class="cv" style="position:absolute;left:150px;top:314px;width:1040px;height:126px;background:#09090b"></div><img class="ed" src="clips/pptx-edit.webp" style="position:absolute;left:0;top:0;width:1340px;display:block" alt=""><div class="bx" style="position:absolute;left:140px;top:318px;width:1060px;height:120px;border:4px solid #60a5fa"></div></div>`, "<b>PowerPoint file</b>"), cv = w.querySelector(".cv"), ed = w.querySelector(".ed"), bx = w.querySelector(".bx"), cur = pointer(p), c = p3 + 3.7;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y]) => el(bx, "a", "", `left:${x ? "calc(100% - 9px)" : "-13px"};top:${y ? "calc(100% - 9px)" : "-13px"};width:22px;height:22px;background:#fff;border:4px solid #60a5fa;border-radius:50%`));
      return (t) => { pop(w, t, p3 + 2.8, 960, 624, { dy: 420, r: 5, z: 0.85 }); bx.style.opacity = cl((t - c) * 8); cv.style.opacity = t > c + 0.25 ? 1 : 0; const k = cl((t - c - 0.35) / 1.1); ed.style.opacity = t > c + 0.25 ? 1 : 0; ed.style.clipPath = `inset(314px ${1340 - mix(260, 1080, Math.floor(k * 20) / 20)}px 314px 0)`; cur(t, p3 + 3, [[c, 1010, 690]], [c], c + 0.6); };
    });
}
// ---------- 6. The database ----------
const COLS = [["id", "uuid"], ["order_id", "uuid"], ["reason_cd", "int4"], ["amt", "numeric"]];
const table = (p, name) => win(p, 1000, 620, name, `<div class="why" style="margin:26px 30px 0;border-radius:20px;padding:26px 30px;font-size:33px;line-height:1.35;height:142px;overflow:hidden"></div><div class="cols" style="position:absolute;left:0;right:0;top:20px">${COLS.map(([a, b]) => `<div style="display:flex;justify-content:space-between;padding:0 44px;height:92px;align-items:center;border-bottom:1.5px solid var(--line);font:500 33px Mono"><span>${a}</span><span style="color:var(--sub)">${b}</span></div>`).join("")}</div>`);
scene(A.h4p - lead, { from: [370, 640] }, (p) => {
  const h = text(p, "Why is this table here?"), w = table(p, "refund_events_2"), q = el(p, "a d", "?", "font-size:560px;color:var(--red)"); w.querySelector(".why").style.display = "none";
  return (t) => { const a = A.h4p; h(t, a - 0.1); pop(w, t, a - 0.1, 760, 660, { dy: 220 }); pop(q, t, a + 0.85, 1540, 640, { from: 0.2, r: 40, f: 1.6, z: 0.6, float: 10 }); };
});
{
  const { b1, b2 } = A;
  shows(b1, { bg: C.db, fg: W, from: [1540, 640] }, "db", [["The brain of your application.", b1 - 0.1, b2 - 0.35], ["Every change has its reason.", b2 - 0.05, 999]],
    (m) => [[b1 - lead, 0.2], [b1 + 1.9, m.orders - 0.1], [b1 + 2.4, m.orders + 0.4], [b1 + 5.7, m.orders + 3.7], [b1 + 6.7, m.diagram], [b2 - 0.2, m.diagram + 1.2], [b2 + 1.5, m.changes], [b2 + 6, m.changes + 5]], [[b1 + 2.9, 765, 250, 1.55], [b1 + 6.1, 640, 360, 1], [b2 + 2.5, 612, 430, 1.75]]);
}
// ---------- 7. The API ----------
const call = (p, verb, path) => win(p, 1300, 620, `<span class="d" style="font-size:26px;background:var(--api);color:var(--bg);border-radius:10px;padding:6px 14px">${verb}</span>${path}`, '<div class="res" style="position:absolute;left:44px;top:36px;right:44px"></div>');
scene(A.h5p - lead, { from: [1540, 650] }, (p) => {
  const h = text(p, "Docs for an API you no longer have.", { size: 84 }), w = call(p, "GET", "/v1/orders"), r = w.querySelector(".res"), x = el(p, "a d", "404", "font-size:330px;color:var(--red)"), x2 = el(p, "a", "Not found", "font-size:54px;color:var(--sub)");
  r.innerHTML = lines([["Returns all orders.", "var(--sub)"], ["Last checked: never", "var(--sub)"]], 32, 52);
  return (t) => { const a = A.h5p, b = a + 1.95, s = Math.sin(t * 60) * 14 * cl(1 - (t - b) / 0.4) * (t > b ? 1 : 0); h(t, a - 0.1); pop(w, t, a - 0.1, 960 + s, 660, { dy: 220 }); pop(x, t, b, 960 + s, 700, { from: 1.6, dy: 0, f: 1.9 }); pop(x2, t, b + 0.15, 960, 885, { dy: 40 }); };
});
{
  const { g1, g2, k1 } = A;
  shows(g1, { bg: C.api, fg: W, from: [960, 700] }, "api", [["Docs from your real API.", g1 - 0.1, g2 - 0.35], ["Only what is new.", g2 - 0.05, 999]],
    (m) => [[g1 - lead, 0], [g1 + 1.5, m.open], [g1 + 3.4, m.try], [g1 + 4.9, m.answer], [g2 - 0.1, m.answer + 2.2], [g2 - 0.1, m.new - 1.1], [g2 + 1.3, m.new], [g2 + 3.7, m.new + 2.4]], [[g1 + 2.4, 520, 300, 1.35], [g1 + 4.8, 900, 340, 1.35], [g2 - 0.2, 640, 360, 1], [g2 + 1.2, 300, 200, 1.7]]);
  // ---------- 8. Word and PDF ----------
  shows(k1, { bg: C.docs, fg: B, from: [420, 560] }, "docs", [["Markdown in. Word and PDF out.", k1 - 0.1, 999]],
    (m) => [[k1 - lead, 0], [k1 + 2.6, m.typed], [k1 + 3.7, m.design + 0.4], [k1 + 4.5, m.style2 + 0.6], [k1 + 5.3, m.style1 + 0.4], [k1 + 6.1, m.export + 0.2], [k1 + 7.8, m.export + 2.6]], [[k1 + 1.2, 560, 380, 1.12], [k1 + 3.7, 800, 330, 1.2], [k1 + 6.1, 960, 240, 1.7]]);
}
// ---------- 9. Your GitHub ----------
{
  const { v1, v2, s3 } = A;
  shows(v1, { from: [1300, 420] }, "ver", [["In your own GitHub.", v1 - 0.1, v2 - 0.35], ["Every version is a commit.", v2 - 0.05, 999]],
    (m) => [[v1 - lead, 0], [v2 - 0.7, m.file - 0.5], [v2 - 0.7, m.versions - 1.6], [v2 + 0.9, m.versions + 0.1], [v2 + 1.3, m.pick - 1.1], [v2 + 2.5, m.pick], [s3 - 0.4, m.pick + 2.3]], [[v2 + 0.5, 420, 250, 1.5], [v2 + 3.2, 640, 270, 1.15]]);
  scene(s3 - lead, { bg: C.db, fg: W, from: [560, 420] }, (p) => {
    const h = titles(p, [["The key stays on the server.", s3 - 0.1, 999]]), box = (a, b) => el(p, "a card", `<div style="padding:50px"><div class="d" style="font-size:52px">${a}</div><p style="font-size:32px;color:var(--sub);margin-top:10px">${b}</p></div>`, "width:740px;height:600px"), srv = box("Server", "Encrypted"), br = box("Your browser", "Never gets the key"), key = el(p, "a", icon("key-round", 230, C.docs, B)), ok = el(p, "a", icon("check", 200, "var(--soft)", "var(--green)", 0.5));
    return (t) => { h(t); pop(srv, t, s3 - 0.15, 562, 640, { dx: -300, dy: 0 }); pop(br, t, s3 - 0.05, 1358, 640, { dx: 300, dy: 0 }); const go = Math.sin(cl((t - s3 - 0.9) / 1.2) * Math.PI); pop(key, t, s3 + 0.2, 562 + go * 230, 730, { from: 0.3, r: -50, z: 0.7 }); pop(ok, t, s3 + 1.9, 1358, 730, { from: 0.3, z: 0.7 }); };
  });
}


// ---------- 7. Where you work ----------
scene(A.i2 - lead, { bg: C.slides, fg: W, from: [1380, 740] }, (p) => {
  const { i2 } = A, h = text(p, "Use it where you already work.");
  const body = `<div style="padding:30px 34px">${lines([["# Notifications"], ["Every message", "var(--sub)"], ["waits in a log.", "var(--sub)"]], 29, 48)}<div style="margin-top:24px;height:150px;border-radius:18px;background:${C.arch};display:flex;align-items:center;justify-content:space-around">${["smartphone", "server", "users"].map((n) => icon(n, 90, "#ffffff2e")).join("")}</div></div>`, V = ["VS Code", "Obsidian", "Browser"].map((n) => win(p, 540, 560, `<span class="d" style="font-size:30px;color:var(--ink)">${n}</span>`, body));
  return (t) => { h(t, i2 - 0.1); V.forEach((e, i) => pop(e, t, i2 + [0.45, 1.3, 2.3][i], 370 + i * 590, 650, { dy: 420, r: (i - 1) * 8, z: 0.8, float: 6 })); };
});

// ---------- 8. TaskFlow ----------
scene(A.t1 - lead, { bg: C.task, fg: B, from: [1550, 650] }, (p) => {
  const a = A.t1, h = text(p, "TaskFlow, with Md2Magic inside.", { size: 92 }), cols = ["To do", "In progress", "Done"].map((s) => el(p, "a card", `<div class="d" style="padding:32px 34px;font-size:36px">${s}</div>`, "width:360px;height:620px;background:var(--soft)")), job = (s) => el(p, "a card", `<div style="padding:28px 30px;font-size:32px;font-weight:600;line-height:1.25">${s}</div>`, "width:312px;height:140px;border-radius:22px;box-shadow:0 14px 30px -14px #09090b55"), j = [job("Onboarding emails"), job("Refund page"), job("Add the queue")];
  const doc = win(p, 560, 620, "orders.md", `<div style="padding:36px 38px"><div class="d" style="font-size:52px">Orders</div><p style="font-size:30px;color:var(--sub);margin:12px 0 30px">Every order waits in a queue.</p><div style="border-radius:20px;border:1.5px solid var(--line);padding:26px 28px"><div style="font-size:32px;font-weight:600">Add the queue</div><div class="st chip" style="margin-top:18px;height:60px;font-size:28px;width:max-content"></div></div></div>`), st = doc.querySelector(".st"), cur = pointer(p), g = a + 1.95;
  return (t) => {
    h(t, a - 0.1); cols.forEach((e, i) => pop(e, t, a - 0.05 + i * 0.09, 300 + i * 390, 660, { dy: 300, z: 0.88 })); pop(j[0], t, a + 0.25, 300, 540, { dy: 120 }); pop(j[1], t, a + 0.33, 1080, 540, { dy: 120 });
    const m = io((t - g) / 0.7); pop(j[2], t, a + 0.4, mix(690, 1080, m), mix(540, 700, m) - Math.sin(m * Math.PI) * 60, { dy: 120, s: 1 + 0.08 * Math.sin(m * Math.PI) }); j[2].style.zIndex = 5; if (m > 0 && m < 1) j[2].style.transform += ` rotate(${Math.sin(m * Math.PI) * 5}deg)`;
    cur(t, a + 0.7, [[g - 0.1, 740, 560], [g + 0.72, 1130, 720]], [g - 0.1], g + 1.6); pop(doc, t, a + 0.35, 1600, 660, { dx: 400, dy: 0, z: 0.88 });
    const d = t > g + 0.75; st.textContent = d ? "Done" : "In progress"; st.style.background = d ? "var(--green)" : ""; st.style.color = d ? "var(--bg)" : ""; st.style.transform = `scale(${1 + 0.16 * tap(t, g + 0.75, 0.4)})`;
  };
});

const FILE = [["# Notifications"], ["Every message waits in a log.", "var(--sub)"], [""], ["```md2arch", "var(--arch)"], ["app -> api"], ["api -> queue"], ["queue -> workers"], ["```", "var(--arch)"]];
// ---------- 9. Free ----------
scene(A.n1 - lead, { from: [1450, 780] }, (p) => {
  const { n1, n2 } = A, h = text(p, "No lock-in. Just text."), w = win(p, 820, 700, "notifications.md", `<div style="padding:24px 44px">${lines(FILE, 38, 72)}</div>`), T = APPS.map((a) => tile(p, a)), f = text(p, "Free.", { x: 960, y: 420, size: 330, align: "center" }), o = text(p, "And open source.", { x: 960, y: 740, size: 170, align: "center" });
  return (t) => { h(t, n1 - 0.1, n2 - 0.35); pop(w, t, n1 - 0.2, 960, 640, { b: n2 - 0.3, dy: 0, from: 0.9 }); T.forEach((e, i) => { const k = io((t - n1 - 0.3 - i * 0.09) / 1), g = [-1, 1, -1, 1, 1][i]; put(e, 960 + (i - 2) * 90 + g * k * 1500, 640 + (i - 2) * 50 - Math.sin(k * 3) * 120, 1, t > n1 - 0.4 && k < 1 ? 1 : 0, (i - 2) * 6 + g * k * 40); }); f(t, n2 - 0.08); o(t, n2 + 0.62); };
});

// ---------- 10. The answer ----------
scene(A.e1 - lead, { from: [960, 420] }, (p) => {
  const { e1, e2, e3 } = A, ask = el(p, "a msg", "Is this doc still right?"), yes = el(p, "a msg me", "Yes.", "font-size:120px;height:230px;border-radius:115px;padding:0 120px;background:var(--green)");
  const logo = el(p, "a", '<img src="logo.svg" width="180" height="180" style="display:block" alt="">'), name = text(p, "Md2Magic", { x: 640, y: 330, size: 176 }), once = text(p, "Write it once.", { x: 960, y: 530, size: 92, align: "center" }), T = APPS.map(([c, ic]) => el(p, "a", icon(ic, 108, C[c], fgOf(c)))), b = el(p, "a btn", "md2magic.cybertechmind.com", "width:760px;height:120px;border-radius:26px;font-size:46px"), git = el(p, "a", "Free and open source: github.com/moovendhan-v/Md2Magic", "font-size:33px;color:var(--sub);white-space:nowrap"), fade = el(p, "a", "", "width:2200px;height:1300px;left:-100px;top:-100px;background:#000;z-index:99");
  return (t) => {
    pop(ask, t, e1 - 0.05, 900, 420, { b: e3 - 0.35, r: -3, from: 0.6 }); pop(yes, t, e2 - 0.05, 1130, 680, { b: e3 - 0.35, from: 0.3, z: 0.6, r: 6 });
    pop(logo, t, e3 - 0.1, 510, 330, { dy: 0, from: 0.2, r: -60, z: 0.7 }); name(t, e3); once(t, e3 + 1.0); T.forEach((e, i) => pop(e, t, e3 + 1.5 + i * 0.07, 960 + (i - 2) * 140, 680, { from: 0.3, z: 0.7 })); pop(b, t, e3 + 2.0, 960, 830, { z: 0.8 }); pop(git, t, e3 + 2.25, 960, 950, { dy: 40 });
    fade.style.opacity = cl((t - END + 0.5) / 0.45);
  };
});
/** Draws the film at t. It resolves when the recordings show that moment too. */
export const seek = (t, wait) => { run(t); return ready(wait); };
export { onTheme };
seek(0);
