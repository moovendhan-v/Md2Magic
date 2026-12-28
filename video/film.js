// The scenes. Each one starts just before its first line is said.
import { A, END, BEAT } from "./story.js";
import { C, cl, mix, sp, io, inn, out, tap, typed, el, put, pop, svg, icon, text, diagram, pointer, scene, run } from "./lib.js";
const lead = 0.38, B = "#09090b", W = "#fff";
const APPS = [["docs", "file-text", "md2docs", "Documents"], ["slides", "presentation", "md2slides", "Slides"], ["arch", "network", "md2arch", "Diagrams"], ["db", "database", "md2db", "Databases"], ["api", "braces", "md2api", "API docs"]];
const fgOf = (c) => (c === "docs" || c === "task" ? B : W);
const tile = (p, [c, ic, name, sub], w = 316, h = 330, size = 45) => el(p, "a tile", `<div class="ic">${svg(ic)}</div><div class="d" style="font-size:${size}px">${name}</div><p>${sub}</p>`, `width:${w}px;height:${h}px;background:${C[c]};color:${fgOf(c)}`);
const win = (p, w, h, title, body = "", right = "") => el(p, "a card", `<div class="bar">${title}${right}</div><div style="position:absolute;inset:72px 0 0 0">${body}</div>`, `width:${w}px;height:${h}px`);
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
  const h = text(p, "Slides by 10?"), h2 = text(p, "There goes your evening.", { y: 940, size: 84 }), clock = el(p, "a d", "", "font-size:420px;letter-spacing:-.05em;font-variant-numeric:tabular-nums"), s = [0, 1, 2].map(() => el(p, "a card", '<div class="d" style="padding:40px;font-size:38px;color:var(--sub)">Untitled slide</div>', "width:420px;height:236px;box-shadow:none"));
  return (t) => {
    const a = A.h3p; h(t, a - 0.1); h2(t, a + 1.1);
    const m = Math.floor(mix(18 * 60 + 5, 23 * 60 + 47, io((t - a - 0.1) / 2.3))); clock.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; pop(clock, t, a - 0.1, 960, 560, { dy: 160 });
    s.forEach((e, i) => pop(e, t, a + 0.3 + i * 0.35, 1640 + i * 24, 190 + i * 44, { dx: 260, dy: 0, r: 8, s: 0.9 }));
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

const COLS = [["id", "uuid"], ["order_id", "uuid"], ["reason_cd", "int4"], ["amt", "numeric"]];
const table = (p, name) => win(p, 1000, 620, name, `<div class="why" style="margin:26px 30px 0;border-radius:20px;padding:26px 30px;font-size:33px;line-height:1.35;height:142px;overflow:hidden"></div><div class="cols" style="position:absolute;left:0;right:0;top:20px">${COLS.map(([a, b]) => `<div style="display:flex;justify-content:space-between;padding:0 44px;height:92px;align-items:center;border-bottom:1.5px solid var(--line);font:500 33px Mono"><span>${a}</span><span style="color:var(--sub)">${b}</span></div>`).join("")}</div>`);
scene(A.h4p - lead, { from: [370, 640] }, (p) => {
  const h = text(p, "Why is this table here?"), w = table(p, "refund_events_2"), q = el(p, "a d", "?", "font-size:560px;color:var(--red)"); w.querySelector(".why").style.display = "none";
  return (t) => { const a = A.h4p; h(t, a - 0.1); pop(w, t, a - 0.1, 760, 660, { dy: 220 }); pop(q, t, a + 0.85, 1540, 640, { from: 0.2, r: 40, f: 1.6, z: 0.6, float: 10 }); };
});
scene(A.h4s - lead, { bg: C.db, fg: W, from: [1540, 640] }, (p) => {
  const h = text(p, "Every table says why."), w = table(p, "refund_events"), why = w.querySelector(".why"), cols = w.querySelector(".cols"), c = icon("check", 330, "var(--card)", "var(--green)", 0.5), k = el(p, "a", c);
  why.style.background = "color-mix(in oklab, var(--green) 14%, var(--card))";
  return (t) => {
    const a = A.h4s; h(t, a - 0.1); pop(w, t, a - 0.6, 760, 660, { dy: 0, from: 0.99 }); const o = sp(t - a - 0.05, 1.3, 0.85);
    cols.style.transform = `translateY(${o * 170}px)`; why.style.opacity = cl(o * 1.5); why.style.transform = `scale(${mix(0.9, 1, o)})`; why.textContent = typed(t, a + 0.15, "One row for each refund, so support can explain it to the customer.", 52);
    pop(k, t, a + 0.75, 1540, 650, { from: 0.2, r: -40, f: 1.6, z: 0.62 });
  };
});

const call = (p, verb, path) => win(p, 1300, 620, `<span class="d" style="font-size:26px;background:var(--api);color:var(--bg);border-radius:10px;padding:6px 14px">${verb}</span>${path}`, '<div class="res" style="position:absolute;left:44px;top:36px;right:44px"></div>');
scene(A.h5p - lead, { from: [1540, 650] }, (p) => {
  const h = text(p, "Docs for an API you no longer have.", { size: 84 }), w = call(p, "GET", "/v1/orders"), r = w.querySelector(".res"), x = el(p, "a d", "404", "font-size:330px;color:var(--red)"), x2 = el(p, "a", "Not found", "font-size:54px;color:var(--sub)");
  r.innerHTML = lines([["Returns all orders.", "var(--sub)"], ["Last checked: never", "var(--sub)"]], 32, 52);
  return (t) => { const a = A.h5p, b = a + 1.95, s = Math.sin(t * 60) * 14 * cl(1 - (t - b) / 0.4) * (t > b ? 1 : 0); h(t, a - 0.1); pop(w, t, a - 0.1, 960 + s, 660, { dy: 220 }); pop(x, t, b, 960 + s, 700, { from: 1.6, dy: 0, f: 1.9 }); pop(x2, t, b + 0.15, 960, 885, { dy: 40 }); };
});
const JSON_ = ["{", '  "id": "ord_4821",', '  "status": "queued",', '  "total": 42.50', "}"];
const answer = (t, a) => lines([["201 Created", "var(--green)"], ...JSON_.map((s, i) => [typed(t, a + 0.08 + i * 0.1, s, 80)])], 37, 64);
scene(A.h5s - lead, { bg: C.api, fg: W, from: [960, 700] }, (p) => {
  const h = text(p, "Docs from your real API.", { size: 104 }), w = call(p, "POST", "/v2/orders"), r = w.querySelector(".res"), b = el(p, "a btn", "Try it", "width:230px;height:96px;font-size:38px"), cur = pointer(p);
  return (t) => { const a = A.h5s, c = a + 0.62; h(t, a - 0.1); pop(w, t, a - 0.6, 960, 660, { dy: 0, from: 0.99 }); pop(b, t, a - 0.2, 1440, 880, { s: 1 - 0.07 * tap(t, c - 0.1), dy: 30 }); cur(t, a - 0.2, [[c, 1440, 880]], [c]); r.innerHTML = t > c ? answer(t, c) : ""; };
});

// ---------- 2. The name ----------
scene(A.r1 - lead, { from: [1440, 880] }, (p) => {
  const h = text(p, "One text file. Five apps."), T = APPS.map((a) => tile(p, a)), rings = [0, 1, 2].map(() => el(p, "a", "", "width:1000px;height:1000px;border-radius:50%;border:3px solid var(--ink)"));
  const logo = el(p, "a", '<img src="logo.svg" width="230" height="230" style="display:block" alt="">'), name = text(p, "Md2Magic", { x: 660, y: 540, size: 200 });
  return (t) => {
    const a = A.r1, c = A.r2 - 0.55; h(t, a - 0.1, c - 0.1);
    T.forEach((e, i) => { const s = a + 0.55 + i * 0.12, k = sp(t - s, 1.3, 0.78), q = io((t - c - i * 0.03) / 0.55); put(e, mix(272 + i * 344, 480, q), 610 + (1 - k) * 640, mix(0.8, 1, k) * mix(1, 0.1, q), cl(k * 2) * (1 - inn((q - 0.7) / 0.3)), (1 - k) * (i - 2) * 9 + q * 30); });
    pop(logo, t, A.r2 - 0.12, 480, 540, { dy: 0, from: 0.2, r: -60, f: 1.5, z: 0.7 }); name(t, A.r2 + 0.02);
    rings.forEach((e, i) => { const k = out((t - A.r2 - i * BEAT) / 1.7); put(e, 480, 540, k * 2.6, t > A.r2 + i * BEAT ? (1 - k) * 0.35 : 0); });
  };
});

// ---------- 3. The file ----------
const FILE = [["# Orders"], ["Every order waits in a queue.", "var(--sub)"], [""], ["```md2arch", "var(--arch)"], ["app -> api"], ["api -> queue"], ["queue -> workers"], ["workers -> email", "var(--arch)"], ["```", "var(--arch)"], [""], ["```md2slides", "var(--slides)"], ["# Why a queue"], ["Nothing is lost at the peak"], ["```", "var(--slides)"]];
scene(A.f1 - lead - 0.1, { from: [480, 540] }, (p) => {
  const X = { x: 930, y: 150, size: 70 }, H = ["Write it like a readme.", "Lines become a diagram.", "And slides.", "Change it once."].map((s) => text(p, s, X));
  const w = win(p, 720, 900, "orders.md", '<div class="mk"></div><div class="code" style="position:absolute;left:44px;top:26px"></div>'), code = w.querySelector(".code"), mk = w.querySelector(".mk"), cur = pointer(p);
  const E = FILE.map(([, c]) => el(code, "a m", "", `font-size:33px;line-height:55px;height:55px;color:${c ?? "var(--ink)"}`));
  const d = diagram(p, [["smartphone", "App", 1040, 400], ["server", "API", 1360, 400], ["list-ordered", "Queue", 1680, 400], ["users", "Workers", 1680, 680], ["mail", "Email", 1360, 680]], C.arch);
  const S = [["Why a queue", "Nothing is lost at the peak"], ["How it works", "App, API, queue, workers"], ["What it needs", '<span class="n"></span>']].map(([a, b]) => slide(p, a, b)), parts = S[2].querySelector(".n");
  mk.style.cssText = "position:absolute;left:22px;right:22px;top:26px;border-radius:16px";
  return (t) => {
    const { f1, f2, f3, f4 } = A, ch = f4 + 0.62; H[0](t, f1 - 0.1, f2 - 0.35); H[1](t, f2 - 0.05, f3 - 0.35); H[2](t, f3 - 0.05, f4 - 0.35); H[3](t, f4 - 0.05);
    pop(w, t, f1 - 0.3, 480, 550, { dy: 260, z: 0.88 });
    const open = sp(t - ch, 1.8, 0.95); let r = 0;
    E.forEach((e, i) => { const s = FILE[i][0]; e.textContent = i === 0 ? typed(t, f1 + 0.05, s, 26) : i === 1 ? typed(t, f1 + 0.4, s, 34) : i < 7 ? typed(t, f2 + 0.1 + (i - 3) * 0.3, s, 46) : i === 7 ? typed(t, ch + 0.05, s, 34) : i === 8 ? (t > f2 + 1.5 ? s : "") : typed(t, f3 + 0.05 + (i - 10) * 0.26, s, 60); e.style.transform = `translateY(${r * 55}px)`; r += i === 7 ? open : 1; });
    const m1 = sp(t - f3 + 0.1, 1.4, 0.9), m2 = sp(t - f4 - 0.2, 1.4, 0.9), sl = cl(m1 * (1 - m2));
    mk.style.transform = `translateY(${mix(165, 9 * 55, sl)}px)`; mk.style.height = `${mix(5 * 55 + open * 55, 220, sl)}px`; mk.style.opacity = cl((t - f2) * 4); mk.style.background = `color-mix(in oklab, color-mix(in oklab, ${C.slides} ${sl * 100}%, ${C.arch}) 15%, transparent)`;
    const up = sp(t - f3 + 0.15, 1.1, 0.9) * (1 - sp(t - f4 + 0.1, 1.1, 0.9)), N = d.N;
    d.draw(t, [f2 + 0.35, f2 + 0.7, f2 + 1.0, f2 + 1.3, ch + 0.45], { at: (i) => [mix(N[i].x, 1360 + (N[i].x - 1360) * 0.72, up), mix(N[i].y, 330 + (N[i].y - 400) * 0.72, up), mix(0.95, 0.66, up)] });
    S.forEach((e, i) => { const k = sp(t - f3 - 0.45 - i * 0.12, 1.35, 0.82), n = sp(t - f4 + 0.1, 1.1, 0.9), g = i === 2 ? tap(t, ch + 0.75, 0.6) : 0; put(e, mix(1360 + (i - 1) * 322, 1360 + (i - 1) * 300, n), mix(790, 920, n) + (1 - k) * 380, mix(0.5, 0.45, n) * mix(0.8, 1, k) * (1 + g * 0.1), cl(k * 2), (1 - k) * 10); });
    parts.textContent = t > ch + 0.85 ? "Five parts, with email" : "Four parts"; cur(t, f4 - 0.1, [[ch - 0.05, 560, 590]], [ch - 0.05], ch + 0.5);
  };
});

// ---------- 4. It explains itself ----------
const T0 = A.o1 + 0.34, R0 = A.o2 + 0.4;
scene(A.o1 - lead - 0.1, { bg: C.arch, fg: W, from: [560, 590] }, (p) => {
  const h1 = text(p, "It explains itself."), h2 = text(p, "See what gives way first."), w = win(p, 1680, 720, "orders.md"), b1 = el(p, "a btn", "Take a tour", "width:240px;height:78px;font-size:31px"), b2 = el(p, "a btn", "Rush", "width:150px;height:78px;font-size:31px;background:var(--soft);color:var(--ink)");
  const N = [["smartphone", "App", 330, 610], ["server", "API", 645, 610], ["list-ordered", "Queue", 960, 610], ["users", "Workers", 1275, 610], ["mail", "Email", 1590, 610]], ring = el(p, "a", "", `width:252px;height:242px;border-radius:48px;border:7px solid ${C.arch};background:${C.arch}26`), d = diagram(p, N, C.arch, 0.98), cur = pointer(p);
  const say = ["The app sends the order.", "The API answers right away.", "The order waits in the queue.", "A worker picks it up.", "The customer gets an email."], cap = el(p, "a", "", "font-size:40px;font-weight:600;color:var(--ink);white-space:nowrap"), wave = Array.from({ length: 27 }, () => el(p, "a", "", `width:12px;height:100px;border-radius:6px;background:${C.arch}`));
  const load = N.map(() => el(p, "a", '<div style="height:100%;border-radius:12px"></div>', "width:200px;height:24px;border-radius:12px;background:var(--soft);overflow:hidden")), full = el(p, "a chip", `<span style="width:36px;height:36px">${svg("triangle-alert").replace("<svg", '<svg style="width:36px;height:36px"')}</span>The queue is filling up`, "background:var(--red);color:var(--bg)");
  return (t) => {
    const { o1, o2 } = A; h1(t, o1 - 0.1, o2 - 0.35); h2(t, o2 - 0.05); pop(w, t, o1 - 0.35, 960, 640, { dy: 220, z: 0.88 });
    pop(b1, t, o1 - 0.2, 1480, 335, { dy: 20, s: 1 - 0.07 * tap(t, T0 - 0.1) }); pop(b2, t, o1 - 0.12, 1700, 335, { dy: 20, s: 1 - 0.07 * tap(t, R0 - 0.1) });
    const rush = sp(t - R0, 0.7, 1); d.draw(t, N.map((_, i) => o1 - 0.1 + i * 0.07), { speed: t > R0 ? 1.9 : 1.1, dots: t > R0 ? 3 : 2 });
    const step = 0.68, on = t > T0 && t < o2 - 0.1; let x = 330; for (let i = 1; i < 5; i++) x = mix(x, 330 + i * 315, sp(t - T0 - i * step, 1.7, 0.92));
    const k = sp(t - T0, 1.6, 0.8) * (1 - cl((t - o2 + 0.25) * 5)); put(ring, x, 610 , mix(1.3, 1, k), k); const n = Math.min(4, Math.floor((t - T0) / step)); cap.textContent = say[Math.max(0, n)]; put(cap, 960, 905, 1, k);
    wave.forEach((e, i) => { const y = on ? 0.18 + 0.82 * Math.abs(Math.sin(t * 9 + i * 0.9) * Math.sin(t * 5.3 + i * 0.37)) * Math.sin(((i + 1) / 28) * Math.PI) : 0.1; put(e, 960 + (i - 13) * 24, 810, 1, k); e.style.transform += ` scaleY(${y.toFixed(3)})`; });
    load.forEach((e, i) => { const v = cl([0.35, 0.55, 1.05, 0.98, 0.3][i] * sp(t - R0 - 0.1 - i * 0.08, 0.6, 1), 0, 1); pop(e, t, o2 + 0.05 + i * 0.05, 330 + i * 315, 765, { dy: 30 }); e.firstChild.style.cssText += `;width:${v * 100}%;background:${v > 0.9 ? "var(--red)" : C.arch}`; });
    pop(full, t, R0 + 1.05, 960, 880, { from: 0.5, z: 0.65 }); cur(t, o1 - 0.2, [[T0, 1480, 335], [R0, 1700, 335]], [T0, R0]);
  };
});

// ---------- 5. Five apps ----------
const app = (i, from, tag, build) => {
  const [c, ic, name] = APPS[i], a = A[`a${i + 1}`];
  scene(a - lead, { bg: C[c], fg: fgOf(c), from }, (p) => {
    const ico = el(p, "a", icon(ic, 150, fgOf(c), C[c])), h = text(p, name, { x: 120, y: 520, size: 122 }), g = tag.map((s, j) => text(p, s, { x: 124, y: 640 + j * 66, size: 50, css: "font-family:Geist;font-weight:500;letter-spacing:-.03em" })), draw = build(p, a);
    return (t) => { pop(ico, t, a - 0.15, 199, 350, { dy: 0, from: 0.3, r: -40, z: 0.7 }); h(t, a - 0.1); g.forEach((f, j) => f(t, a + 0.75 + j * 0.12)); draw(t); };
  });
};
const file = (p, name, kind, col) => el(p, "a card", `<div style="height:96px;background:${col};color:#fff;padding:0 28px;line-height:96px;font-size:42px" class="d">${kind}</div><div style="padding:26px 28px;font:500 27px Mono">${name}</div>`, "width:330px;height:200px;border-radius:24px");
app(0, [1700, 335], ["Markdown in.", "Word and PDF out."], (p, a) => {
  const page = '<div class="d" style="font-size:62px">Checkout service</div><p style="font-size:30px;color:var(--sub);margin:16px 0 28px">Takes the order, then the payment.</p>' + [["Service", "Owner", "On call"], ["Checkout", "Payments", "Yes"], ["Stock", "Warehouse", "No"]].map((r, i) => `<div style="display:grid;grid-template-columns:1fr 1fr .7fr;padding:18px 22px;font-size:29px;${i ? "border-bottom:1.5px solid var(--line)" : `background:${C.docs};color:#09090b;font-weight:600;border-radius:12px`}">${r.map((x) => `<span>${x}</span>`).join("")}</div>`).join("");
  const w = win(p, 960, 680, "checkout.md", `<div style="padding:34px 46px">${lines([["# Checkout service"], ["Takes the order, then the payment.", "var(--sub)"], [""], ["| Service  | Owner     | On call |"], ["| -------- | --------- | ------- |", "var(--sub)"], ["| Checkout | Payments  | Yes     |"], ["| Stock    | Warehouse | No      |"]], 32, 62)}</div><div class="pg" style="position:absolute;inset:0;background:var(--card);padding:44px 48px">${page}</div>`), pg = w.querySelector(".pg"), f = [file(p, "checkout.docx", "Word", "#1d4ed8"), file(p, "checkout.pdf", "PDF", "#dc2626")];
  return (t) => { pop(w, t, a - 0.15, 1360, 520, { dx: 500, dy: 0, z: 0.88 }); pg.style.clipPath = `inset(0 0 0 ${(1 - io((t - a - 0.85) / 0.7)) * 100}%)`; f.forEach((e, i) => pop(e, t, a + 1.95 + i * 0.2, 1170 + i * 390, 870, { dy: -200, r: i ? 10 : -10, from: 0.4 })); };
});
app(1, [1360, 870], ["Decks that export", "to PowerPoint."], (p, a) => {
  const S = [["Launch week", "What ships, and when", C.slides], ["Three steps", "Build, test, release", C.arch], ["We are ready", "Every check is green", C.db]].map(([x, y, c]) => slide(p, x, y, "var(--card)", "var(--ink)")), dots = [0, 1, 2].map(() => el(p, "a", "", "width:150px;height:10px;border-radius:5px;background:#fff")), f = file(p, "launch.pptx", "PowerPoint", "#c2410c");
  S.forEach((e, i) => e.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:50px;right:50px;bottom:44px;display:flex;gap:14px">${[0, 1, 2].map((j) => `<div style="flex:1;height:62px;border-radius:12px;background:${j <= i ? [C.slides, C.arch, C.db][j] : "var(--soft)"}"></div>`).join("")}</div>`));
  return (t) => { const c = sp(t - a - 0.85, 1.2, 0.88) + sp(t - a - 1.55, 1.2, 0.88), k = sp(t - a + 0.15, 1.2, 0.88); S.forEach((e, i) => { const o = i - c; put(e, 1370 + o * (o < 0 ? 60 : 700) + (1 - k) * 500, 500 - (o < 0 ? -o * 40 : 0), o < 0 ? mix(1.62, 1.3, cl(-o)) : 1.62, cl(k * 2) * (1 - cl(-o * 1.5 - 0.3)), 0); e.style.zIndex = 2 + i; }); dots.forEach((e, i) => put(e, 1205 + i * 166, 840, 1, mix(0.35, 1, cl(1 - Math.abs(i - c))) * cl(k * 2))); f.style.zIndex = 9; pop(f, t, a + 2.15, 1600, 850, { dy: -220, r: 12, from: 0.4, s: 1.1 }); };
});
app(2, [1600, 850], ["Diagrams that play,", "step by step."], (p, a) => {
  const w = win(p, 980, 760, "checkout.md"), N = [["smartphone", "App", 1070, 450], ["server", "Checkout", 1360, 450], ["key-round", "Payments", 1650, 450], ["list-ordered", "Queue", 1650, 730], ["mail", "Email", 1360, 730]], d = diagram(p, N, C.arch, 0.95), chip = el(p, "a chip", "");
  return (t) => { pop(w, t, a - 0.15, 1360, 545, { dx: 500, dy: 0, z: 0.88 }); d.draw(t, N.map((_, i) => a + 0.5 + i * 0.5)); const n = cl(Math.floor((t - a - 0.5) / 0.5) + 1, 1, 5); chip.innerHTML = `Step ${n} of 5`; pop(chip, t, a + 0.5, 1055, 730, { from: 0.6, dy: 20 }); };
});
app(3, [1055, 730], ["Every table, and what", "each commit changed."], (p, a) => {
  const R = [["id", "uuid", ""], ["customer_id", "uuid", ""], ["status", "text", ""], ["refunded_at", "timestamptz", "+"], ["coupon", "text", "-"]], w = win(p, 980, 700, "orders", `${R.map(([x, y, s]) => `<div class="r" style="display:flex;align-items:center;height:104px;padding:0 44px;border-bottom:1.5px solid var(--line);font:500 35px Mono"><span style="width:44px;font-weight:700">${s}</span>${x}<span style="margin-left:auto;opacity:.65">${y}</span></div>`).join("")}`), r = $$(w, ".r"), c = ["First version", "Add refunds"].map((s) => el(p, "a chip", `<span style="width:34px;height:34px">${svg("git-commit-horizontal").replace("<svg", '<svg style="width:34px;height:34px"')}</span>${s}`, "background:var(--ink);color:var(--bg);height:78px;font-size:33px"));
  return (t) => {
    pop(w, t, a - 0.15, 1360, 500, { dx: 500, dy: 0, z: 0.88 }); pop(c[0], t, a + 0.7, 1130, 940, { dx: -60, dy: 0 }); pop(c[1], t, a + 1.75, 1530, 940, { dx: -120, dy: 0 });
    const k = sp(t - a - 1.95, 1.4, 0.85); r.forEach((e, i) => { const n = i === 3, g = i === 4; e.style.background = n || g ? `color-mix(in oklab, var(--${n ? "green" : "red"}) ${18 * k}%, var(--card))` : ""; e.style.color = n ? "var(--green)" : g && k > 0.3 ? "var(--red)" : ""; e.firstChild.style.opacity = k; if (n) { e.style.height = `${104 * k}px`; e.style.opacity = cl(k * 1.5); e.style.overflow = "hidden"; } });
  };
});
app(4, [1530, 940], ["Docs people can try."], (p, a) => {
  const w = win(p, 980, 700, '<span class="d" style="font-size:25px;background:var(--api);color:var(--bg);border-radius:10px;padding:6px 14px">POST</span>/v2/orders', '<div class="res" style="position:absolute;left:44px;top:40px"></div>'), r = w.querySelector(".res"), b = el(p, "a btn", "Try it", "width:220px;height:92px;font-size:36px"), warn = el(p, "a card", `<div style="display:flex;gap:26px;align-items:center;padding:0 38px;height:100%"><span style="width:70px;height:70px;flex:none">${svg("triangle-alert").replace("<svg", '<svg style="width:70px;height:70px"')}</span><div><div class="d" style="font-size:40px">This change breaks an app</div><p style="font-size:30px;margin-top:4px"><span class="m">status</span> was removed</p></div></div>`, `width:860px;height:180px;background:${C.docs};color:${B};border:0`), cur = pointer(p);
  return (t) => { const c = a + 1.15, x = a + 3.25; pop(w, t, a - 0.15, 1360, 500, { dx: 500, dy: 0, z: 0.88 }); pop(b, t, a, 1700, 780, { b: x - 0.15, dy: 30, s: 1 - 0.07 * tap(t, c - 0.1) }); r.innerHTML = t > c ? answer(t, c) : lines([["Creates one order.", "var(--sub)"]], 36, 64); cur(t, a + 0.2, [[c, 1700, 780]], [c], x - 0.2); pop(warn, t, x, 1330, 880, { dy: 240, z: 0.7, from: 0.8 }); };
});

// ---------- 6. Safe ----------
scene(A.s1 - lead, { from: [1330, 880] }, (p) => {
  const { s1, s2, s3, s4 } = A, H = ["Where does it all live?", "In your own GitHub.", "The key stays on the server.", "Nothing changes until you commit."].map((s, i) => text(p, s, i === 3 ? { size: 84 } : {}));
  const small = el(p, "a card", `<div style="padding:44px">${lines([["# Orders"], ["Every order waits", "var(--sub)"], ["in a queue.", "var(--sub)"]], 40, 66)}</div>`, "width:520px;height:460px");
  const w = win(p, 1360, 620, "your-shop", '<div style="position:absolute;left:73px;top:60px;width:6px;background:var(--line)" class="v"></div>' + [["Add the email worker", "now"], ["Slides for Monday", "yesterday"], ["Why we use a queue", "last week"], ["First version", "last month"]].map(([a, b]) => `<div class="c" style="position:absolute;left:50px;right:50px;height:110px;display:flex;align-items:center;gap:36px;font-size:40px;font-weight:600"><i style="width:52px;height:52px;border-radius:50%;background:var(--green);border:10px solid var(--card)"></i>${a}<span style="margin-left:auto;color:var(--sub);font-weight:500;font-size:32px">${b}</span></div>`).join(""), "<b>History</b>"), cs = $$(w, ".c"), v = w.querySelector(".v");
  const srv = el(p, "a card", `<div style="padding:50px"><div class="d" style="font-size:52px">Server</div><p style="font-size:32px;color:var(--sub);margin-top:10px">Encrypted</p></div>`, "width:760px;height:560px"), br = el(p, "a card", `<div style="padding:50px"><div class="d" style="font-size:52px">Your browser</div><p style="font-size:32px;color:var(--sub);margin-top:10px">Never gets the key</p></div>`, "width:760px;height:560px"), key = el(p, "a", icon("key-round", 230, C.docs, B)), ok = el(p, "a", icon("check", 200, "var(--soft)", "var(--green)", 0.5));
  const b = el(p, "a btn d", "Commit", "width:760px;height:260px;border-radius:64px;font-size:124px"), rg = [0, 1].map(() => el(p, "a", "", "width:800px;height:800px;border-radius:50%;border:22px solid var(--green)")), cur = pointer(p), c = s4 + 1.95;
  return (t) => {
    H[0](t, s1 - 0.1, s2 - 0.35); H[1](t, s2 - 0.05, s3 - 0.35); H[2](t, s3 - 0.05, s4 - 0.35); H[3](t, s4 - 0.05);
    pop(small, t, s1 - 0.1, 960, 640, { b: s2 - 0.3, dy: 220, r: -6, float: 8, s: 1.3 }); pop(w, t, s2 - 0.15, 960, 660, { b: s3 - 0.3, dy: 240 });
    cs.forEach((e, i) => { const k = sp(t - s2 - 0.5 - (3 - i) * 0.28, 1.6, 0.76); e.style.top = `${24 + i * 122}px`; e.style.opacity = cl(k * 2); e.style.transform = `translateY(${(1 - k) * -50}px)`; e.firstChild.style.transform = `scale(${k})`; }); v.style.height = `${sp(t - s2 - 0.5, 0.6, 1) * 380}px`; v.style.bottom = "70px"; v.style.top = "auto";
    pop(srv, t, s3 - 0.15, 540, 650, { b: s4 - 0.3, dx: -300, dy: 0 }); pop(br, t, s3 - 0.05, 1380, 650, { b: s4 - 0.3, dx: 300, dy: 0 });
    const go = Math.sin(cl((t - s3 - 0.7) / 1.1) * Math.PI); pop(key, t, s3 + 0.15, 540 + go * 250, 740, { b: s4 - 0.3, from: 0.3, r: -50, z: 0.7 }); pop(ok, t, s3 + 1.55, 1380, 740, { b: s4 - 0.3, from: 0.3, z: 0.7 });
    pop(b, t, s4 - 0.05, 960, 620, { dy: 200, s: 1 - 0.08 * tap(t, c - 0.1) }); cur(t, s4 + 0.7, [[c, 1090, 650]], [c]); rg.forEach((e, i) => { const k = out((t - c - i * 0.14) / 1.1); put(e, 960, 620, 0.5 + k * 2.4, t > c + i * 0.14 ? 1 - k : 0); });
  };
});

// ---------- 7. Where you work ----------
const CMD = "claude mcp add md2magic -- npx -y md2magic-mcp";
scene(A.i1 - lead - 0.1, { bg: C.slides, fg: W, from: [960, 620] }, (p) => {
  const { i1, i2 } = A, h1 = text(p, "One command for your AI."), h2 = text(p, "Use it where you already work."), w = win(p, 1560, 330, "Terminal", '<div class="m" style="padding:70px 50px;font-size:46px"><span style="color:var(--green)">$ </span><span class="x"></span></div>'), x = w.querySelector(".x"), I = APPS.map(([c, ic]) => el(p, "a", icon(ic, 180, C[c], fgOf(c)).replace('class="ic" style="', 'class="ic" style="box-shadow:0 0 0 4px #ffffff40;')));
  const body = `<div style="padding:30px 34px">${lines([["# Orders"], ["Every order waits", "var(--sub)"], ["in a queue.", "var(--sub)"]], 29, 48)}<div style="margin-top:24px;height:150px;border-radius:18px;background:${C.arch};display:flex;align-items:center;justify-content:space-around">${["smartphone", "server", "users"].map((n) => icon(n, 90, "#ffffff2e")).join("")}</div></div>`, V = ["VS Code", "Obsidian", "Browser"].map((n) => win(p, 540, 560, `<span class="d" style="font-size:30px;color:var(--ink)">${n}</span>`, body));
  return (t) => {
    h1(t, i1 - 0.1, i2 - 0.35); h2(t, i2 - 0.05); pop(w, t, i1 - 0.15, 960, 480, { b: i2 - 0.3, dy: 240 }); x.textContent = typed(t, i1 + 0.1, CMD, 40);
    I.forEach((e, i) => { const k = sp(t - i1 - 1.45 - i * 0.1, 1.5, 0.7), q = inn((t - i2 + 0.3) / 0.35); put(e, 960 + (i - 2) * 250, 830 + (1 - k) * 220 + q * 100, mix(0.4, 1, k), cl(k * 2) * (1 - q), (1 - k) * 40); });
    V.forEach((e, i) => { const s = i2 + [0.45, 1.15, 1.85][i]; pop(e, t, s, 370 + i * 590, 650, { dy: 420, r: (i - 1) * 8, z: 0.8, float: 6 }); });
  };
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

// ---------- 9. Free ----------
scene(A.n1 - lead, { from: [1450, 780] }, (p) => {
  const { n1, n2 } = A, h = text(p, "No lock-in. Just text."), w = win(p, 820, 700, "orders.md", `<div style="padding:24px 44px">${lines(FILE.slice(0, 7).concat(FILE.slice(8, 9)), 38, 72)}</div>`), T = APPS.map((a) => tile(p, a)), f = text(p, "Free.", { x: 960, y: 420, size: 330, align: "center" }), o = text(p, "And open source.", { x: 960, y: 740, size: 170, align: "center" });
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
export const seek = (t) => run(t);
seek(0);
