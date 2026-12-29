// The app switcher. The gateway adds it to every page of the products for people who are signed in,
// and they only say where it goes: into the [data-md2magic-slot] in their top left corner. A page without one
// gets none. It lives in a shadow root: styles don't mix either way.
(() => {
  const { apps, current } = JSON.parse(document.currentScript.dataset.md2magic);
  const INFO = {
    hub: ["Md2Magic", "Dashboard", "#3f3f46", '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
    docs: ["md2docs", "Documents", "#f5a81c", '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'],
    slides: ["md2slides", "Decks", "#2a5cf0", '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>'],
    arch: ["md2arch", "Diagrams", "#7443e6", '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>'],
    db: ["md2db", "Databases", "#047857", '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>'],
    api: ["md2api", "APIs", "#0e7490", '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'],
    video: ["md2video", "Videos", "#e11d48", '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3zM6.2 5.3l3.1 3.9M12.4 3.4l3.1 4M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
    image: ["md2image", "Images", "#c026d3", '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>'],
  };
  // These need no login, so the gateway does not know them.
  const SITES = { db: "https://db.md2magic.cybertechmind.com", api: "https://api.md2magic.cybertechmind.com", video: "https://video.md2magic.cybertechmind.com/app", image: "https://image.md2magic.cybertechmind.com/app" };
  const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const inkOn = (id) => (id === "docs" ? "#09090b" : "#fff");
  const CSS = `
    :host { all: initial; position: relative; z-index: 60; display: block; color: inherit; font: 14px/1.4 ui-sans-serif, system-ui, sans-serif; }
    @media print { :host { display: none; } }
    button, a { font: inherit; color: inherit; outline: none; }
    :focus-visible { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #3b82f6; }
    svg { width: 16px; height: 16px; display: block; flex: none; }
    .open { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 8px; background: none; color: inherit; opacity: .75; cursor: pointer; }
    .open:hover, .open[aria-expanded=true] { background: #8883; opacity: 1; }
    .open:focus-visible { box-shadow: 0 0 0 2px #3b82f6; opacity: 1; }
    .open svg { width: 18px; height: 18px; }
    nav { position: absolute; left: 0; top: 40px; width: 232px; padding: 6px; border: 1px solid #3f3f46; border-radius: 12px; background: #18181b; color: #fafafa; box-shadow: 0 12px 32px #0006; }
    nav[hidden] { display: none; }
    a { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 8px; text-decoration: none; }
    a:hover, a[aria-current] { background: #27272a; }
    a > span:first-child { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; }
    b { display: block; font-weight: 600; }
    small { font-size: 12px; color: #a1a1aa; }`;

  function add() {
    const host = document.createElement("md2magic-switcher");
    const root = host.attachShadow({ mode: "open" });
    const links = Object.entries({ ...apps, ...SITES }).filter(([id]) => INFO[id]).map(([id, url]) => {
      const [name, makes, color, paths] = INFO[id];
      return `<a href="${url}"${id === current ? ' aria-current="true"' : ""}><span style="background:${color};color:${inkOn(id)}">${icon(paths)}</span><span><b>${name}</b><small>${id === current ? "You are here" : makes}</small></span></a>`;
    });
    root.innerHTML = `<style>${CSS}</style><button class="open" type="button" title="Switch app" aria-label="Switch app" aria-expanded="false">${icon(INFO.hub[3])}</button><nav aria-label="Md2Magic apps" hidden>${links.join("")}</nav>`;
    const button = root.querySelector("button");
    const menu = root.querySelector("nav");
    const show = (open) => {
      menu.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
    };
    button.addEventListener("click", () => {
      show(menu.hidden);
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
    const place = () => {
      const slot = document.querySelector("[data-md2magic-slot]");
      if (host.parentNode === slot) return;
      show(false);
      if (slot) slot.append(host);
      else host.remove();
    };
    place();
    new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  }
  // After the app has taken over its page, so it finds the page as it was sent.
  if (document.readyState === "complete") add();
  else addEventListener("load", add, { once: true });
})();
