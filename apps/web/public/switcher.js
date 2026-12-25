// The app switcher. The gateway adds it to every page of the products for people who are signed in,
// so the products themselves need no code for it. It lives in a shadow root: styles don't mix either way.
(() => {
  const { apps, current } = JSON.parse(document.currentScript.dataset.md2magic);
  const INFO = {
    hub: ["Md2Magic", "Dashboard", "#71717a", '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
    docs: ["md2docs", "Documents", "#d97706", '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'],
    slides: ["md2slides", "Decks", "#3b82f6", '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>'],
    arch: ["md2arch", "Diagrams", "#8b5cf6", '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>'],
  };
  const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const CSS = `
    :host { all: initial; position: fixed; left: 0; top: 50%; z-index: 40; font: 14px/1.4 ui-sans-serif, system-ui, sans-serif; }
    @media print { :host { display: none; } }
    button, a { font: inherit; color: inherit; outline: none; }
    :focus-visible { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #3b82f6; }
    svg { width: 16px; height: 16px; display: block; flex: none; }
    .open { position: absolute; left: 0; top: 0; transform: translateY(-50%); display: grid; place-items: center; width: 18px; height: 52px; padding: 0; border: 1px solid #3f3f46; border-left: 0;
      border-radius: 0 8px 8px 0; background: #18181b; color: #d4d4d8; cursor: pointer; transition: width .15s; }
    .open svg { width: 12px; height: 12px; }
    .open:hover, .open[aria-expanded=true] { width: 26px; color: #fff; }
    @media (pointer: coarse) { .open { width: 26px; } }
    @media (prefers-reduced-motion: reduce) { .open { transition: none; } }
    nav { position: absolute; left: 34px; top: 0; transform: translateY(-50%); width: 232px; padding: 6px; border: 1px solid #3f3f46; border-radius: 12px; background: #18181b; color: #fafafa; box-shadow: 0 12px 32px #0006; }
    nav[hidden] { display: none; }
    a { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 8px; text-decoration: none; }
    a:hover, a[aria-current] { background: #27272a; }
    a > span:first-child { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; color: #fff; }
    b { display: block; font-weight: 600; }
    small { font-size: 12px; color: #a1a1aa; }`;

  function add() {
    const host = document.createElement("md2magic-switcher");
    const root = host.attachShadow({ mode: "open" });
    const links = Object.entries(apps).filter(([id]) => INFO[id]).map(([id, url]) => {
      const [name, makes, color, paths] = INFO[id];
      return `<a href="${url}"${id === current ? ' aria-current="true"' : ""}><span style="background:${color}">${icon(paths)}</span><span><b>${name}</b><small>${id === current ? "You are here" : makes}</small></span></a>`;
    });
    root.innerHTML = `<style>${CSS}</style><button class="open" type="button" aria-label="Switch app" title="Switch app" aria-expanded="false">${icon(INFO.hub[3])}</button><nav aria-label="Md2Magic apps" hidden>${links.join("")}</nav>`;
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
    document.body.append(host);
  }
  // After the app has taken over its page, so it finds the page as it was sent.
  if (document.readyState === "complete") add();
  else addEventListener("load", add, { once: true });
})();
