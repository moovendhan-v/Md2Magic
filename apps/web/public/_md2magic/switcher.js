// The app switcher. The gateway adds it to every page of the products for people who are signed in,
// and they only say where it goes: into an empty [data-md2magic-slot] in their header. A page without one
// gets a small tab at the left edge. It lives in a shadow root: styles don't mix either way.
(() => {
  const { apps, current } = JSON.parse(document.currentScript.dataset.md2magic);
  const INFO = {
    hub: ["Md2Magic", "Dashboard", "#3f3f46", '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
    docs: ["md2docs", "Documents", "#f5a81c", '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'],
    slides: ["md2slides", "Decks", "#2a5cf0", '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>'],
    arch: ["md2arch", "Diagrams", "#7443e6", '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>'],
    db: ["md2db", "Databases", "#047857", '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>'],
    api: ["md2api", "APIs", "#0e7490", '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'],
  };
  // These need no login, so the gateway does not know them.
  const SITES = { db: "https://md2db.cybertechmind.com", api: "https://md2api.cybertechmind.com" };
  const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const inkOn = (id) => (id === "docs" ? "#09090b" : "#fff");
  const CSS = `
    :host { all: initial; position: fixed; left: 0; top: 50%; z-index: 40; font: 14px/1.4 ui-sans-serif, system-ui, sans-serif; }
    @media print { :host { display: none; } }
    button, a { font: inherit; color: inherit; outline: none; }
    :focus-visible { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #3b82f6; }
    svg { width: 16px; height: 16px; display: block; flex: none; }
    .open { position: absolute; left: 0; top: 0; transform: translateY(-50%); display: flex; align-items: center; gap: 8px; width: 20px; height: 56px; padding: 0 0 0 4px; border: 0; overflow: hidden; white-space: nowrap;
      border-radius: 0 10px 10px 0; background: var(--app); color: var(--ink); box-shadow: 0 0 0 1px #0003, 0 2px 8px #0004; cursor: pointer; font-weight: 600; transition: width .2s; }
    .open svg { width: 12px; height: 12px; }
    .open span { visibility: hidden; }
    .open:hover, .open:focus-visible, .open.hint { width: 116px; }
    .open.hint { height: 36px; }
    .open:hover span, .open:focus-visible span, .open.hint span { visibility: visible; }
    .open[aria-expanded=true] { width: 28px; }
    .open[aria-expanded=true] span { visibility: hidden; }
    @media (pointer: coarse) { .open { width: 28px; padding-left: 8px; } }
    @media (prefers-reduced-motion: reduce) { .open { transition: none; } }
    nav { position: absolute; left: 36px; top: 0; transform: translateY(-50%); width: 232px; padding: 6px; border: 1px solid #3f3f46; border-radius: 12px; background: #18181b; color: #fafafa; box-shadow: 0 12px 32px #0006; }
    nav[hidden] { display: none; }
    a { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 8px; text-decoration: none; }
    a:hover, a[aria-current] { background: #27272a; }
    a > span:first-child { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; }
    b { display: block; font-weight: 600; }
    small { font-size: 12px; color: #a1a1aa; }
    :host([in-header]) { position: relative; left: auto; top: auto; z-index: 60; display: block; color: inherit; }
    :host([in-header]) .open { position: static; transform: none; justify-content: center; width: 32px; height: 32px; padding: 0; border-radius: 8px; background: none; color: inherit; box-shadow: none; opacity: .75; transition: none; }
    :host([in-header]) .open:hover, :host([in-header]) .open[aria-expanded=true] { background: #8883; opacity: 1; }
    :host([in-header]) .open:focus-visible { box-shadow: 0 0 0 2px #3b82f6; opacity: 1; }
    :host([in-header]) .open svg { width: 18px; height: 18px; }
    :host([in-header]) .open span { display: none; }
    :host([in-header]) nav { left: 0; top: 40px; transform: none; }`;

  const used = (now) => {
    try {
      if (now) localStorage.setItem("md2magic-switcher", "used");
      return Boolean(localStorage.getItem("md2magic-switcher"));
    } catch {
      return true;
    }
  };

  function add() {
    const host = document.createElement("md2magic-switcher");
    const root = host.attachShadow({ mode: "open" });
    const links = Object.entries({ ...apps, ...SITES }).filter(([id]) => INFO[id]).map(([id, url]) => {
      const [name, makes, color, paths] = INFO[id];
      return `<a href="${url}"${id === current ? ' aria-current="true"' : ""}><span style="background:${color};color:${inkOn(id)}">${icon(paths)}</span><span><b>${name}</b><small>${id === current ? "You are here" : makes}</small></span></a>`;
    });
    root.innerHTML = `<style>${CSS}</style><button class="open" type="button" title="Switch app" aria-label="Switch app" aria-expanded="false" style="--app:${INFO[current][2]};--ink:${inkOn(current)}">${icon(INFO.hub[3])}<span>Switch app</span></button><nav aria-label="Md2Magic apps" hidden>${links.join("")}</nav>`;
    const button = root.querySelector("button");
    const menu = root.querySelector("nav");
    const show = (open) => {
      menu.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      button.classList.remove("hint");
    };
    // Says what it is until it was used once, for a few seconds each time.
    if (!used()) {
      button.classList.add("hint");
      setTimeout(() => button.classList.remove("hint"), 6000);
    }
    button.addEventListener("click", () => {
      show(menu.hidden);
      used(true);
      if (!menu.hidden) menu.querySelector("a").focus({ focusVisible: false });
    });
    // Keys pressed in here are not shortcuts of the app.
    root.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key !== "Escape" || menu.hidden) return;
      show(false);
      button.focus();
    });
    document.addEventListener("pointerdown", (e) => e.target !== host && show(false), true);
    // The app may draw its header later, or draw it anew.
    // The tab is for pages that have no place for it. So it waits until a page shows something, and
    // stays away from an app that has a place on some of its screens.
    let drawn = false;
    let placed = false;
    const place = () => {
      const slot = document.querySelector("[data-md2magic-slot]");
      placed ||= !!slot;
      drawn ||= !!document.body.innerText.trim();
      const parent = slot ?? (drawn && !placed ? document.body : null);
      if (host.parentNode === parent) return;
      if (!parent) return host.remove();
      show(false);
      host.toggleAttribute("in-header", !!slot);
      parent.append(host);
    };
    place();
    new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  }
  // After the app has taken over its page, so it finds the page as it was sent.
  if (document.readyState === "complete") add();
  else addEventListener("load", add, { once: true });
})();
