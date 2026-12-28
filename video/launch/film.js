// The launch film: the same look as ../film.js, on another story and another sound. Each picture lands on a sound of sound.mp3.
import { A, Z, S, END } from "./story.js";
import { C, cl, mix, sp, io, inn, out, tap, typed, el, put, pop, svg, icon, text, diagram, pointer, scene, run, demo, still, onTheme, ready } from "../lib.js";
const lead = 0.38, B = "#09090b", W = "#fff";
const APPS = [["docs", "file-text", "md2docs", "Documents"], ["slides", "presentation", "md2slides", "Slides"], ["arch", "network", "md2arch", "Diagrams"], ["db", "database", "md2db", "Databases"], ["api", "braces", "md2api", "API docs"]];
const fgOf = (c) => (c === "docs" || c === "task" ? B : W);
const tile = (p, [c, ic, name, sub], w = 316, h = 330, size = 45) => el(p, "a tile", `<div class="ic">${svg(ic)}</div><div class="d" style="font-size:${size}px">${name}</div><p>${sub}</p>`, `width:${w}px;height:${h}px;background:${C[c]};color:${fgOf(c)}`);
const win = (p, w, h, title, body = "", right = "") => el(p, "a card", `<div class="bar">${title}${right}</div><div style="position:absolute;inset:72px 0 0 0;overflow:hidden">${body}</div>`, `width:${w}px;height:${h}px`);
const row = (ic, name, note, color = "var(--sub)") => `<div class="row" style="position:absolute;left:0;right:0;height:92px;padding:0 40px;display:flex;align-items:center;gap:24px;font:500 34px Mono"><span style="width:42px;height:42px;color:${color}" class="i">${svg(ic)}</span>${name}<span style="margin-left:auto;font:500 28px Geist;color:var(--sub)">${note}</span></div>`;
const $$ = (e, s) => [...e.querySelectorAll(s)];
const lines = (rows, size = 31, lh = 56) => rows.map(([s, c = "var(--ink)"]) => `<div class="m" style="font-size:${size}px;line-height:${lh}px;height:${lh}px;color:${c}">${s}</div>`).join("");
const slide = (p, title, body, bg = C.slides, fg = W) => el(p, "a", `<div class="d" style="font-size:54px">${title}</div><p style="font-size:32px;margin-top:22px;opacity:.9">${body}</p>`, `width:600px;height:338px;border-radius:26px;padding:48px 50px;background:${bg};color:${fg};box-shadow:var(--shadow)`);

const TOP = { x: 192, y: 100, size: 82 }, W0 = { x: 960, y: 622 };
/** Titles that follow each other. list: [text, from, to]. */
const titles = (p, list) => { const T = list.map(([s, a, b]) => [text(p, s, TOP), a, b]); return (t) => T.forEach(([f, a, b]) => f(t, a, b)); };
const claude = (p, w, h, size = 38) => { const e = win(p, w, h, '<span class="d" style="font-size:28px;color:var(--ink)">Claude Code</span>', '<div class="x" style="padding:38px 46px"></div>'); return { e, say: (rows) => { e.querySelector(".x").innerHTML = lines(rows, size, size * 1.9); } }; };
/** One recorded app on its colour. */
const shows = (start, o, name, list, map, cam, more) => scene(start - lead, o, (p) => { const h = titles(p, list), d = demo(p, name), extra = more?.(p, d); return (t) => { h(t); pop(d.e, t, start - 0.25, W0.x, W0.y, { dy: 240, z: 0.9 }); d.draw(t, map, cam); extra?.(t); }; });

// ---------- 1. The message ----------
{
  const reply = A.h2 + 0.35, no = Z.h2, storm = Z.h2 + 1.35;
  const MORE = ["Which diagram is the latest?", "Who wrote this table?", "Is the wiki up to date?", "Slides by 10?", "The link is broken.", "Where is the runbook?", "Do we have docs for this?", "Which version did we send?", "Who knows this table?", "Can somebody explain this?", "The API returns something else.", "This is not how it works.", "Can you just draw it?", "Anyone?"];
  const AT = [[370, 160], [1560, 190], [380, 920], [1640, 930], [960, 110], [1010, 985], [330, 420], [1570, 420], [320, 670], [1590, 790], [760, 250], [1200, 860], [640, 800], [1330, 280]];
  scene(0, {}, (p) => {
    const ask = el(p, "a msg", "Is this doc still right?"), typing = el(p, "a msg", '<span style="display:flex;gap:18px">' + '<i style="width:22px;height:22px;border-radius:50%;background:var(--sub)"></i>'.repeat(3) + "</span>", "height:120px;padding:0 50px"), dots = $$(typing, "i"), nope = el(p, "a msg me", "Nobody knows."); ask.style.zIndex = nope.style.zIndex = 3;
    const M = MORE.map((s) => el(p, "a msg", s, "font-size:42px;height:104px;padding:0 44px"));
    return (t) => {
      const c = io((t - storm) / 2.6); pop(ask, t, 0.5, 900, 420, { r: -3, from: 0.6, s: mix(1.15, 0.95, c) }); pop(typing, t, reply, 1500, 650, { b: no - 0.12, from: 0.5, dy: 40 });
      dots.forEach((d, i) => { d.style.transform = `translateY(${-Math.max(0, Math.sin(t * 6 - i * 0.8)) * 16}px)`; }); pop(nope, t, no, 1130, 650, { r: 3, from: 0.5, s: mix(1.15, 0.95, c) });
      M.forEach((e, i) => pop(e, t, storm + i * 0.2 - Math.max(0, i - 5) * 0.05 - 0.04, AT[i][0], AT[i][1], { r: i % 2 ? 6 : -6, float: 7 }));
    };
  });
}

// ---------- 2. Five places, and all of them fall ----------
const PLACES = [["p1", 0, "The document"], ["p2", 2, "The diagram"], ["p3", 1, "The slides"], ["p4", 3, "The database"], ["p5", 4, "The API docs"]], WHERE = ["In a wiki", "In a drawing tool", "From last quarter", "In somebody's head", "For an old API"];
scene(S.b, { from: [1130, 650] }, (p) => {
  const T = PLACES.map(([, n, name], i) => tile(p, [APPS[n][0], APPS[n][1], name, WHERE[i]], 340, 400, 35)), h = text(p, "Everything is somewhere else.", { size: 96 }), h2 = text(p, "Then, you change one thing.", { size: 96 }), h3 = text(p, "And all of it is wrong.", { size: 150, x: 960, y: 520, align: "center" }), hit = Z.p6 + 0.25, cur = pointer(p);
  return (t) => {
    h(t, A.p1 - 0.05, A.p6 - 0.3); h2(t, A.p6, hit + 1.3); h3(t, hit + 1.75);
    T.forEach((e, i) => {
      const a = A[PLACES[i][0]] - 0.14, k = sp(t - a, 1.2, 0.72), near = i === 0 ? 0 : 1, f = Math.max(0, t - hit - 0.6 - i * 0.3), tip = Math.min(1, f / 0.55) ** 2, drop = Math.max(0, f - 0.42) ** 2 * 2600;
      put(e, 236 + i * 362 + tip * 90, 650 - (1 - k) * 760 + drop, 1 - 0.05 * (i ? 0 : tap(t, hit - 0.1, 0.3)) * (1 - near), drop > 900 ? 0 : cl(k * 3), (1 - k) * (i % 2 ? 8 : -8) + tip * 32);
    });
    cur(t, A.p6 + 0.4, [[hit, 250, 660]], [hit], hit + 0.8);
  };
});
scene(S.b2, { bg: C.docs, fg: B, from: [960, 540] }, (p) => {
  const h = text(p, "You became a developer", { y: 330, size: 128 }), h2 = text(p, "to build things.", { y: 480, size: 128 }), h3 = text(p, "Not to fix the same page", { y: 330, size: 128 }), n = [1, 2, 3, 4, 5].map((i) => el(p, "a card", `<div style="padding:36px 34px"><div class="d" style="font-size:40px">Setup page</div><p style="font-size:27px;color:var(--sub);margin-top:8px">Fixed again</p><div class="d" style="font-size:120px;margin-top:34px;color:var(--ink)">${i}</div></div>`, "width:300px;height:340px"));
  const mid = A.p8 + 2.75;
  return (t) => { h(t, A.p8 - 0.1, mid - 0.3); h2(t, A.p8 + 0.9, mid - 0.3); h3(t, mid); n.forEach((e, i) => pop(e, t, mid + 0.7 + i * 0.32, 292 + i * 334, 700, { dy: 300, r: i % 2 ? 7 : -7 })); };
});

// ---------- 3. The name ----------
scene(S.c, { from: [960, 540] }, (p) => {
  const h = text(p, "What if all of it was one file?", { size: 108 }), T = APPS.map((a) => tile(p, a)), f = el(p, "a card", '<div class="bar">orders.md</div>', "width:300px;height:380px"), rings = [0, 1, 2].map(() => el(p, "a", "", "width:1000px;height:1000px;border-radius:50%;border:3px solid var(--ink)")), hit = A.r2 - 0.15;
  const logo = el(p, "a", '<img src="logo.svg" width="230" height="230" style="display:block" alt="">'), name = text(p, "Md2Magic", { x: 540, y: 540, size: 200 });
  f.insertAdjacentHTML("beforeend", `<div style="padding:26px 30px">${lines([["# Orders"], ["app -> api", "var(--arch)"], ["# Why", "var(--slides)"], ["orders", "var(--db)"]], 30, 62)}</div>`);
  return (t) => {
    h(t, A.r1 - 0.1, hit - 0.5);
    T.forEach((e, i) => { const s = S.c + 0.35 + i * 0.12, k = sp(t - s, 1.2, 0.8), q = io((t - hit + 2.4 - i * 0.16) / 1.2); put(e, mix(272 + i * 344, 960, q), 640 + (1 - k) * 640 - Math.sin(q * Math.PI) * 130, mix(0.8, 1, k) * mix(1, 0.15, q), cl(k * 2) * (1 - inn((q - 0.75) / 0.25)), (1 - k) * (i - 2) * 9 + q * 60); });
    const k = io((t - hit + 0.42) / 0.42); pop(f, t, hit - 1.5, 960, 640, { from: 0.4, dy: 0 }); if (k > 0) put(f, mix(960, 360, k), mix(640, 540, k), mix(1, 0.4, k), 1 - inn(k), -40 * k);
    pop(logo, t, hit - 0.06, 360, 540, { dy: 0, from: 0.2, r: -60, f: 1.6, z: 0.65 }); name(t, hit + 0.02);
    rings.forEach((e, i) => { const r = out((t - hit - i * 0.58) / 2); put(e, 360, 540, r * 2.6, t > hit + i * 0.58 ? (1 - r) * 0.35 : 0); });
  };
});

// ---------- 4. One file ----------
const FLOW = [["smartphone", "App", 1130, 0], ["server", "API", 1400, 0], ["list-ordered", "Queue", 1670, 0], ["users", "Workers", 1670, 0], ["mail", "Email", 1400, 0]];
scene(S.d - 0.1, { from: [960, 540] }, (p) => {
  const { f1, f2, f3, f4, f5 } = A, h = titles(p, [["Write it like a README.", f1 - 0.1, f2 - 0.35], ["Lines become a diagram.", f2 - 0.05, f3 - 0.35], ["And slides.", f3 - 0.05, f4 - 0.35], ["The words, the pictures, the talk.", f4 - 0.05, f5 - 0.35], ["Change it once. All of it follows.", f5 - 0.05, 999]]);
  const w = win(p, 820, 850, "orders.md", '<div class="hl2" style="position:absolute;left:18px;right:18px;border-radius:16px"></div><div class="code" style="position:relative;padding:22px 40px"></div>'), code = w.querySelector(".code"), hl = w.querySelector(".hl2"), d = diagram(p, FLOW, C.arch, 0.9);
  const S3 = ["Why a queue", "How it works", "What it needs"].map((s) => el(p, "a", `<div class="d" style="font-size:31px">${s}</div>`, `width:246px;height:160px;border-radius:20px;padding:28px 22px;background:${C.slides};color:#fff;box-shadow:var(--shadow)`)), doc = el(p, "a", '<div class="d" style="font-size:66px">Orders</div><p style="font-size:34px;color:var(--sub);margin-top:12px">Every order waits in a queue.</p>', "width:860px"), e1 = f5 + 0.35, e2 = f5 + 1.7;
  const old = "Why a queue", neu = "Never lost";
  return (t) => {
    h(t); pop(w, t, S.d + 0.1, 600, 612, { dy: 260, z: 0.88 });
    const L = [["# Orders", f1 + 0.1, 14], ["Every order waits in a queue.", f1 + 1.1, 20, "var(--sub)"], ["", 0], ["```md2arch", f2 - 0.1, 30, "var(--arch)"], ["app -> api", f2 + 0.3, 24], ["api -> queue", f2 + 0.75, 26], ["queue -> workers", f2 + 1.3, 26], ["```", f2 + 2.1, 30, "var(--arch)"], ["```md2slides", f3 - 0.1, 30, "var(--slides)"], ["", 0], ["```", f3 + 1.2, 30, "var(--slides)"]].map(([s, a, v, c]) => [typed(t, a, s, v), c]);
    if (t > e1) L.splice(7, 0, [typed(t, e1, "workers -> email", 17), "var(--arch)"]);
    const s = t < e2 ? typed(t, f3 + 0.3, `# ${old}`, 18) : `# ${typed(t, e2, neu, 13)}`; L[t > e1 ? 10 : 9] = [s]; code.innerHTML = lines(L, 33, 62);
    const m = io((t - f3 + 0.2) / 0.5), n = t > e1 ? 5 : 4, five = io((t - e1) / 0.4); hl.style.cssText += `;top:${mix(22 + 3 * 62, 22 + (n + 4 - (n === 4 ? 0 : 0)) * 62, m) - 4}px;height:${mix((5 + five) * 62, 3 * 62, m) + 8}px;background:${m > 0.5 ? C.slides : C.arch}22;opacity:${cl((t - f2 + 0.2) * 4)}`;
    pop(doc, t, f1 + 1.5, 1475, 250, { dy: 60, s: 1 + 0.05 * tap(t, f4, 0.4) }); const small = io((t - f3 + 0.2) / 0.8), y = mix(420, 430, small), y2 = mix(720, 660, small);
    d.draw(t, [f2 + 0.56, f2 + 0.73, f2 + 0.9, f2 + 1.5, f5 + 1.1], { at: (i) => [[1130, 1400, 1670, 1670, 1400][i], i < 3 ? y : y2, 0.88], dots: 2 });
    S3.forEach((e, i) => { pop(e, t, f3 + 0.8 + i * 0.22, 1168 + i * 266, 920, { dy: 200, r: 6, s: 1 + 0.07 * (i ? 0 : tap(t, f5 + 2.35, 0.4)) }); }); S3[0].firstChild.textContent = t < e2 ? old : typed(t, e2, neu, 13) || " ";
  };
});

// ---------- 5. A page that explains itself ----------
{
  const { o1, o2, x1, o3 } = A, ru = o3 + 2.55;
  shows(S.e1 + lead, { from: [1400, 540] }, "https", [["A page your whole team can read.", o1 - 0.1, 999]], (m) => [[S.e1, m.top - 0.3], [o1 + 0.6, m.top], [o1 + 3.2, m.pic], [o1 + 4.6, m.pic + 1.2]], [[o1 + 2.6, 760, 380, 1.18]]);
  shows(S.e2 + lead, { bg: C.docs, fg: B, from: [1360, 620] }, "https", [["Press Take a tour.", o2 - 0.1, o2 + 2.0], ["It explains itself. Out loud.", o2 + 2.2, 999]], (m) => [[S.e2, m.back], [S.e2 + 1.0, m.tour], [o2 + 1.9, m.tour + 1.4], [o2 + 1.9, m.skip + 0.6], [o2 + 2.5, m.hello - 2.2], [x1, m.hello], [x1 + 6.5, m.hello + 6.5]], [[S.e2 + 0.7, 760, 130, 1.5], [o2 + 1.9, 640, 360, 1]]);
  shows(S.e3 + lead, { bg: C.arch, fg: W, from: [960, 540] }, "rush", [["Send traffic through your design.", o3 - 0.1, ru - 0.35], ["See what gives way first.", ru + 0.3, 999]], (m) => [[S.e3, m.open], [S.e3 + 0.8, m.open + 1.2], [ru - 0.9, m.rush - 1.1], [ru, m.rush], [ru + 0.6, m.rush + 0.7], [ru + 5.2, m.rush + 11.5]], [[ru - 0.3, 900, 560, 1.4], [ru + 0.9, 700, 330, 1.35], [ru + 2.2, 1070, 250, 1.9], [ru + 4.2, 640, 360, 1]]);
}

// ---------- 6. Five apps ----------
scene(S.f0, { from: [960, 540] }, (p) => {
  const h = text(p, "Five apps. One job each."), T = APPS.map((a) => tile(p, a));
  return (t) => { h(t, A.a0 - 0.1); T.forEach((e, i) => { const k = sp(t - S.f0 - 0.1 - i * 0.1, 1.5, 0.7); put(e, 272 + i * 344, 640 - (1 - k) * 700 - Math.sin(cl((t - A.a0 - 1.9 - i * 0.18) / 0.5) * Math.PI) * 40, mix(1.2, 1, k), cl(k * 3)); }); };
});
/** A small file that jumps out of the app. */
const paper = (p, name, file, bg) => el(p, "a", `<div class="d" style="background:${bg};color:#fff;font-size:40px;padding:22px 28px">${name}</div><div class="m" style="padding:22px 28px;font-size:26px">${file}</div>`, "width:360px;height:190px;border-radius:22px;overflow:hidden;background:var(--card);color:var(--ink);box-shadow:0 30px 60px #0007;z-index:9");
{
  const { a1, a2, a3, a4, a5 } = A;
  shows(S.f1 + lead, { bg: C.docs, fg: B, from: [272, 640] }, "docs", [["md2docs. Word or PDF out.", a1 - 0.35, 999]], (m) => [[S.f1, m.typed - 1.7], [a1 + 1.4, m.typed + 0.2], [a1 + 1.9, m.export - 0.4], [a1 + 5.3, m.export + 2.6]], [[a1 + 0.6, 560, 380, 1.12], [a1 + 2.1, 960, 240, 1.45]], (p) => { const f = [paper(p, "Word", "checkout.docx", "#1d4ed8"), paper(p, "PDF", "checkout.pdf", "#b91c1c")]; return (t) => f.forEach((e, i) => pop(e, t, a1 + 2.6 + i * 0.42, 420 + i * 400, 900, { dx: 500, dy: -300, r: 30, from: 0.3 })); });
  shows(S.f2 + lead, { bg: C.slides, fg: W, from: [616, 640] }, "slides", [["md2slides. Next to your code.", a2 - 0.35, a2 + 4.0], ["Or export to PowerPoint.", a2 + 4.3, 999]], (m) => [[S.f2, m.edit], [a2 + 1.9, m.edited], [a2 + 2.3, m.n0 - 0.4], [a2 + 4.2, m.n3 + 0.2], [a2 + 4.2, m.export - 1.2], [a2 + 5.4, m.export], [a2 + 7.8, m.export + 2]], [[a2 + 0.3, 600, 290, 1.3], [a2 + 2.6, 900, 300, 1.35], [a2 + 4.6, 640, 360, 1], [a2 + 5.4, 640, 370, 1.4]], (p) => { const f = paper(p, "PowerPoint", "launch.pptx", "#c2410c"); return (t) => pop(f, t, a2 + 5.9, 1480, 880, { dx: -500, dy: -260, r: -30, from: 0.3 }); });
  shows(S.f3 + lead, { bg: C.arch, fg: W, from: [960, 640] }, "arch", [["md2arch. Write the arrows.", a3 - 0.35, S.f3 + 2.85], ["Get the diagram.", S.f3 + 3.0, 999]], (m) => [[S.f3, m.type - 0.2], [S.f3 + 3.0, m.typed], [S.f3 + 5, m.typed + 2]], [[a3 + 0.2, 330, 470, 1.55], [S.f3 + 3.1, 800, 390, 1.2]], (p, d) => {
    const I = [2, 3, 4, 6, 7, 8, 9].map((n) => still(d.view, `look-${n}`, "left:0;top:0;width:1280px;height:720px;z-index:2")), s0 = S.f3 + 4.0; return (t) => I.forEach((e, i) => { const k = io((t - s0 - i * 0.36) / 0.34); e.style.display = k > 0 ? "" : "none"; e.style.clipPath = k < 1 ? `circle(${k * 760}px at 810px 410px)` : ""; });
  });
  shows(S.f4 + lead, { bg: C.db, fg: W, from: [1304, 640] }, "db", [["md2db. Every table says why.", a4 - 0.35, 999]], (m) => [[S.f4, m.orders - 1.1], [S.f4 + 1.1, m.orders], [a4 + 1.9, m.orders + 1.4], [a4 + 6.2, m.orders + 4.6]], [[a4 + 2.1, 765, 250, 1.6]]);
  shows(S.f5 + lead, { bg: C.api, fg: W, from: [1648, 640] }, "api", [["md2api. Docs people can try.", a5 - 0.35, a5 + 4.8], ["It warns before an app breaks.", a5 + 5.0, 999]], (m) => [[S.f5, m.open - 0.7], [a5 + 0.9, m.open + 0.2], [a5 + 2.6, m.try], [a5 + 4.0, m.answer], [a5 + 5.0, m.answer + 1.6], [a5 + 5.0, m.new - 0.9], [a5 + 6.0, m.new], [a5 + 9, m.new + 2.6]], [[a5 + 1.8, 520, 300, 1.35], [a5 + 4.0, 900, 340, 1.35], [a5 + 5.1, 640, 360, 1.05]], (p) => {
    const w = el(p, "a", `<div style="display:flex;align-items:center;gap:32px;height:100%"><span class="tri" style="width:80px;height:80px;flex:none">${svg("triangle-alert")}</span><div><div class="d" style="font-size:46px">This change breaks an app</div><p class="m" style="font-size:28px;margin-top:8px">POST /parcels: status was removed</p></div></div>`, `width:900px;height:170px;border-radius:26px;padding:0 44px;background:${C.docs};color:${B};box-shadow:0 30px 70px #0008;z-index:9`); w.querySelector("svg").style.cssText = "width:100%;height:100%"; return (t) => pop(w, t, a5 + 5.9, 960, 880, { dy: 260, r: 4 });
  });
}

// ---------- 7. Where it lives ----------
scene(S.g1, { from: [960, 540] }, (p) => {
  const { s1, s2 } = A, hit = s2 + 0.75, h = titles(p, [["Where does all of it live?", s1 + 1.7, s2 - 0.3], ["In your GitHub.", s2 - 0.05, 999]]), w = win(p, 1200, 660, "your-shop", row("folder", "src", "2 min ago") + ["orders.md", "launch.md", "schema.dbml", "openapi.yaml"].map((n, i) => row(["file-text", "presentation", "database", "braces"][i], n, "just now", `var(--${["docs", "slides", "db", "api"][i]})`)).join(""), "<b>Your repository</b>"), R = $$(w, ".row"), q = el(p, "a d", "?", "font-size:560px");
  return (t) => { h(t); pop(q, t, s1 + 0.2, 960, 640, { b: s2 - 0.1, from: 0.3, r: 30, z: 0.6, float: 10 }); pop(w, t, hit - 0.2, 960, 640, { dy: -520, from: 1.15, z: 0.75, f: 1.7 }); R.forEach((r, i) => { r.style.top = `${26 + i * 106}px`; const k = i ? sp(t - s2 - 2.18 - (i - 1) * 0.12, 1.6, 0.7) : 1; r.style.opacity = cl(k * 2); r.style.transform = `translateX(${(1 - k) * 420}px)`; }); };
});
shows(S.g2 + lead, { from: [500, 500] }, "ver", [["Every version is a commit.", A.s3 - 0.1, A.s3 + 2.3], ["Md2Magic keeps no copy.", A.s3 + 2.5, 999]], (m) => [[S.g2, m.versions - 1.2], [S.g2 + 0.7, m.versions], [A.s3 + 2.4, m.pick], [A.s3 + 7, m.pick + 3]], [[S.g2 + 0.9, 420, 250, 1.55], [A.s3 + 3.4, 640, 270, 1.15]], (p) => { const c = el(p, "a chip", "Unless you share a page with a link", "height:96px;font-size:40px;padding:0 48px;background:var(--ink);color:var(--bg);z-index:9"); return (t) => pop(c, t, A.s3 + 4.3, 960, 985, { dy: 120 }); });
scene(S.g3, { bg: C.db, fg: W, from: [560, 540] }, (p) => {
  const { s4 } = A, lk = S.g3 + 2.35, h = titles(p, [["Your key stays on the server.", s4 - 0.1, 999]]), box = (a, b) => el(p, "a card", `<div style="padding:50px"><div class="d" style="font-size:52px">${a}</div><p style="font-size:32px;color:var(--sub);margin-top:10px">${b}</p></div>`, "width:740px;height:600px"), srv = box("Server", "Encrypted"), br = box("Your browser", "Never gets the key"), key = el(p, "a", icon("key-round", 230, C.docs, B)), ok = el(p, "a", icon("check", 200, "var(--soft)", "var(--green)", 0.5));
  const lock = el(p, "a", `<svg width="330" height="330" viewBox="0 0 24 24" fill="none" stroke="${B}" stroke-width="1.7" stroke-linecap="round"><path class="s" d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="3" y="11" width="18" height="11" rx="2.4" fill="${C.docs}"/></svg>`), sh = lock.querySelector(".s");
  sh.style.stroke = "var(--ink)";
  return (t) => { h(t); pop(srv, t, S.g3 + 0.15, 562, 640, { dx: -300, dy: 0 }); pop(br, t, S.g3 + 0.25, 1358, 640, { dx: 300, dy: 0 }); pop(key, t, S.g3 + 0.6, 562, 740, { b: lk - 0.25, from: 0.3, r: -50, z: 0.7 }); pop(lock, t, lk - 0.55, 562, 730, { dy: -260, from: 0.6 }); const c = cl((t - lk) / 0.08); sh.style.transform = `translateY(${-3.2 * (1 - c)}px)`; if (t > lk) lock.style.transform += ` translateY(${Math.sin(cl((t - lk) / 0.25) * Math.PI) * 14}px)`; pop(ok, t, s4 + 3.6, 1358, 740, { from: 0.3, z: 0.7 }); };
});
scene(S.g4, { from: [562, 640] }, (p) => {
  const cm = Z.s5 - 0.35, h = text(p, "Nothing changes until you say so.", { size: 90 }), b = el(p, "a btn d", "Commit", "width:620px;height:210px;border-radius:44px;font-size:110px"), done = el(p, "a", icon("check", 210, "var(--green)", "var(--bg)", 0.5)), ring = el(p, "a", "", "width:1000px;height:1000px;border-radius:50%;border:14px solid var(--green)"), cur = pointer(p);
  return (t) => { h(t, A.s5 - 0.1); const k = out((t - cm) / 1.2); put(ring, 960, 620, k * 2.2, t > cm ? 1 - k : 0); pop(b, t, S.g4 + 0.4, 960, 620, { dy: 160, s: 1 - 0.08 * tap(t, cm - 0.1) }); b.style.background = t > cm ? "var(--green)" : ""; b.textContent = t > cm + 0.1 ? "Committed" : "Commit"; b.style.width = t > cm + 0.1 ? "760px" : "620px"; pop(done, t, cm + 0.15, 960, 870, { from: 0.2, z: 0.6 }); cur(t, A.s5 + 0.8, [[A.s5 + 1.8, 1300, 800], [cm, 1010, 650]], [cm], cm + 0.7); };
});

// ---------- 8. Your assistant ----------
scene(S.h1, { bg: C.slides, fg: W, from: [960, 620] }, (p) => {
  const { i1, i2 } = A, h = titles(p, [["Your AI only writes a text file.", i1 - 0.1, i2 - 0.45], ["One command. Every tool.", i2 - 0.1, 999]]), c = claude(p, 1040, 560, 36), f = win(p, 700, 720, "orders.md", '<div class="code" style="padding:26px 36px"></div>'), code = f.querySelector(".code"), one = win(p, 1560, 300, "Terminal", '<div class="m x" style="padding:66px 52px;font-size:46px"></div>'), I = APPS.map(([k, ic]) => el(p, "a", icon(ic, 170, k === "slides" ? "#ffffff2e" : C[k], fgOf(k))));
  const F = [["# Orders"], ["Every order waits in a queue.", "var(--sub)"], [""], ["```md2arch", "var(--arch)"], ["app -> api"], ["api -> queue"], ["queue -> workers"], ["```", "var(--arch)"]], q = i2 - 0.45;
  return (t) => {
    h(t); pop(c.e, t, S.h1 + 0.15, 640, 590, { b: q, dy: 260, z: 0.88 }); c.say([[`<span style="color:var(--sub)">&gt; </span>${typed(t, S.h1 + 0.7, "Write a page about our queue", 19)}`], [""], t > S.h1 + 2.4 ? ["● Writing orders.md", "var(--sub)"] : [""], t > S.h1 + 4 ? ["● Your page is ready"] : [""]]);
    pop(f, t, S.h1 + 2.2, 1460, 640, { b: q, dx: 500, dy: 0, z: 0.88 }); code.innerHTML = lines(F.map(([s, k], i) => [typed(t, S.h1 + 2.5 + i * 0.15, s, 70), k]), 34, 66);
    pop(one, t, i2 - 0.3, 960, 460, { dy: 160 }); one.querySelector(".x").innerHTML = `<span style="color:var(--sub)">$ </span>${typed(t, i2 - 0.2, "claude mcp add md2magic -- npx -y md2magic-mcp", 27)}`; I.forEach((e, i) => pop(e, t, i2 + 1.73 + i * 0.09, 960 + (i - 2) * 240, 800, { from: 0.2, z: 0.6 }));
  };
});
scene(S.h2, { bg: C.arch, fg: W, from: [960, 800] }, (p) => {
  const { i3 } = A, h = text(p, "Use it where you already work."), body = `<div style="padding:30px 34px">${lines([["# Orders"], ["Every order waits", "var(--sub)"], ["in a queue.", "var(--sub)"]], 29, 48)}<div style="margin-top:24px;height:150px;border-radius:18px;background:${C.arch};display:flex;align-items:center;justify-content:space-around">${["smartphone", "server", "users"].map((n) => icon(n, 90, "#ffffff2e")).join("")}</div></div>`, V = ["VS Code", "Obsidian", "Browser"].map((n) => win(p, 540, 560, `<span class="d" style="font-size:30px;color:var(--ink)">${n}</span>`, body));
  return (t) => { h(t, i3 - 0.1); V.forEach((e, i) => pop(e, t, i3 + [0.3, 1.2, 2.6][i], 370 + i * 590, 650, { dy: 420, r: (i - 1) * 8, z: 0.8, float: 6 })); };
});

// ---------- 9. TaskFlow ----------
{
  const board = (p) => ["To do", "In progress", "Done"].map((s) => el(p, "a card", `<div class="d" style="padding:32px 34px;font-size:36px">${s}</div>`, "width:360px;height:620px;background:var(--soft)")), job = (p, s) => el(p, "a card", `<div style="padding:28px 30px;font-size:32px;font-weight:600;line-height:1.25">${s}</div>`, "width:312px;height:140px;border-radius:22px;box-shadow:0 14px 30px -14px #09090b55");
  scene(S.i1, { bg: C.task, fg: B, from: [960, 540] }, (p) => {
    const h = text(p, "And the work itself?", { x: 960, y: 330, size: 130, align: "center" }), ic = el(p, "a", icon("square-kanban", 220, B, C.task)), n = text(p, "TaskFlow", { x: 525, y: 660, size: 220 }), c = A.t1 + 1.35;
    return (t) => { h(t, A.t1 - 0.1); pop(ic, t, c, 365, 660, { from: 0.2, r: -60, z: 0.65 }); n(t, c + 0.12); };
  });
  scene(S.i2, { from: [960, 640] }, (p) => {
    const { t2 } = A, h = text(p, "Boards, sprints and docs."), h2 = text(p, "On your own server.", { y: 975, size: 80 }), P = [["square-kanban", "Boards", C.task], ["zap", "Sprints", C.slides], ["file-text", "Docs", C.docs]].map(([i, n, c]) => el(p, "a tile", `<div class="ic">${svg(i)}</div><div class="d" style="font-size:68px;bottom:44px">${n}</div>`, `width:520px;height:560px;background:${c};color:${c === C.slides ? W : B}`));
    return (t) => { h(t, t2 - 0.1); P.forEach((e, i) => pop(e, t, t2 + [0, 0.5, 1.15][i], 400 + i * 560, 560, { dy: 420, r: (i - 1) * 8 })); h2(t, t2 + 2.3); };
  });
  scene(S.i3, { bg: C.task, fg: B, from: [960, 560] }, (p) => {
    const { t3 } = A, mv = [t3 + 1.75, Z.t3 - 0.55], h = text(p, "The task moves. The document knows.", { size: 80 }), cols = board(p), j = [job(p, "Onboarding emails"), job(p, "Refund page"), job(p, "Add the queue")], doc = win(p, 560, 620, "orders.md", '<div style="padding:36px 38px"><div class="d" style="font-size:52px">Orders</div><p style="font-size:30px;color:var(--sub);margin:12px 0 30px">Every order waits in a queue.</p><div style="border-radius:20px;border:1.5px solid var(--line);padding:26px 28px"><div style="font-size:32px;font-weight:600">Add the queue</div><div class="st chip" style="margin-top:18px;height:60px;font-size:28px;width:max-content"></div></div></div>'), st = doc.querySelector(".st"), cur = pointer(p);
    return (t) => {
      h(t, t3 - 0.1); cols.forEach((e, i) => pop(e, t, S.i3 + 0.1 + i * 0.09, 300 + i * 390, 660, { dy: 300, z: 0.88 })); pop(j[0], t, S.i3 + 0.4, 300, 700, { dy: 120 }); pop(j[1], t, S.i3 + 0.48, 1080, 540, { dy: 120 });
      const [a, b] = mv.map((m) => io((t - m) / 0.72)), x = 300 + 390 * (a + b), y = mix(540, 700, b) - (Math.sin(a * Math.PI) + Math.sin(b * Math.PI)) * 60, up = Math.sin(a * Math.PI) + Math.sin(b * Math.PI);
      pop(j[2], t, S.i3 + 0.55, x, y, { dy: 120, s: 1 + 0.08 * up }); j[2].style.zIndex = 5; if (up > 0.01) j[2].style.transform += ` rotate(${up * 5}deg)`;
      cur(t, S.i3 + 0.9, [[mv[0] - 0.05, 350, 560], [mv[0] + 0.74, 740, 560], [mv[1] + 0.74, 1130, 720]], [mv[0] - 0.05, mv[1] - 0.05], mv[1] + 1.4); pop(doc, t, S.i3 + 0.5, 1600, 660, { dx: 400, dy: 0, z: 0.88 });
      const n = t > mv[1] + 0.95 ? 2 : t > mv[0] + 0.95 ? 1 : 0; st.textContent = ["To do", "In progress", "Done"][n]; st.style.background = n === 2 ? "var(--green)" : n ? C.docs : ""; st.style.color = n === 2 ? "var(--bg)" : n ? B : ""; st.style.transform = `scale(${1 + 0.16 * Math.max(...mv.map((m) => tap(t, m + 0.95, 0.4)))})`;
    };
  });
}

// ---------- 10. Yours, and free ----------
scene(S.j1, { from: [1450, 780] }, (p) => {
  const { n1 } = A, h = titles(p, [["No lock-in.", n1 - 0.1, n1 + 2.7], ["Still plain text. Still yours.", n1 + 3.0, 999]]), w = win(p, 820, 700, "orders.md", `<div style="padding:24px 44px">${lines([["# Orders"], ["Every order waits in a queue.", "var(--sub)"], [""], ["```md2arch", "var(--arch)"], ["app -> api"], ["api -> queue"], ["queue -> workers"], ["```", "var(--arch)"]], 38, 72)}</div>`), T = APPS.map((a) => tile(p, a));
  return (t) => { h(t); pop(w, t, S.j1 + 0.05, 960, 640, { dy: 0, from: 0.9 }); T.forEach((e, i) => { const i0 = sp(t - S.j1 - 0.3 - i * 0.07, 1.3, 0.8), k = io((t - n1 - 1.05 - i * 0.13) / 1), g = [-1, 1, -1, 1, 1][i]; put(e, 960 + (i - 2) * 120 + g * k * 1500, 640 + (i - 2) * 60 - Math.sin(k * 3) * 120, mix(0.6, 1, i0), k < 1 ? cl(i0 * 2) : 0, (i - 2) * 6 + g * k * 40); }); };
});
scene(S.j2, {}, (p) => { const f = text(p, "Free.", { x: 960, y: 420, size: 330, align: "center" }), o = text(p, "And open source.", { x: 960, y: 740, size: 170, align: "center" }); return (t) => { f(t, A.n2 - 0.02); o(t, A.n2 + 1.08); }; });

// ---------- 11. The answer ----------
scene(S.k, { from: [960, 420] }, (p) => {
  const { e3 } = A, F = e3 - 0.7, ye = Z.e2 - 0.3, ask = el(p, "a msg", "Is this doc still right?"), yes = el(p, "a msg me", "Yes.", "font-size:120px;height:230px;border-radius:115px;padding:0 120px;background:var(--green)"), typing = el(p, "a msg", '<span style="display:flex;gap:18px">' + '<i style="width:22px;height:22px;border-radius:50%;background:var(--sub)"></i>'.repeat(3) + "</span>", "height:120px;padding:0 50px"), dots = $$(typing, "i");
  const logo = el(p, "a", '<img src="logo.svg" width="180" height="180" style="display:block" alt="">'), name = text(p, "Md2Magic", { x: 640, y: 330, size: 176 }), once = text(p, "Write it once.", { x: 960, y: 530, size: 92, align: "center" }), T = APPS.map(([c, ic]) => el(p, "a", icon(ic, 108, C[c], fgOf(c)))), b = el(p, "a btn", "md2magic.cybertechmind.com", "width:760px;height:120px;border-radius:26px;font-size:46px"), git = el(p, "a", "Free and open source: github.com/moovendhan-v/Md2Magic", "font-size:33px;color:var(--sub);white-space:nowrap"), fade = el(p, "a", "", "width:2200px;height:1300px;left:-100px;top:-100px;background:#000;z-index:99");
  return (t) => {
    pop(ask, t, S.k + 0.45, 900, 420, { b: F - 0.3, r: -3, from: 0.6, s: 1.1 }); pop(typing, t, Z.e1 + 0.35, 1500, 660, { b: ye - 0.12, from: 0.5, dy: 40 }); dots.forEach((d, i) => { d.style.transform = `translateY(${-Math.max(0, Math.sin(t * 6 - i * 0.8)) * 16}px)`; }); pop(yes, t, ye - 0.03, 1130, 680, { b: F - 0.3, from: 0.3, z: 0.6, r: 6 });
    pop(logo, t, F - 0.06, 510, 330, { dy: 0, from: 0.2, r: -60, z: 0.7 }); name(t, F); once(t, e3 + 1.2); T.forEach((e, i) => pop(e, t, F + 0.9 + i * 0.09, 960 + (i - 2) * 140, 680, { from: 0.3, z: 0.7 })); pop(b, t, e3 + 2.3, 960, 830, { z: 0.8 }); pop(git, t, e3 + 2.6, 960, 950, { dy: 40 });
    fade.style.opacity = cl((t - END + 0.9) / 0.85);
  };
});
/** Draws the film at t. It resolves when the recordings show that moment too. */
export const seek = (t, wait) => { run(t); return ready(wait); };
export { onTheme };
seek(0);
