// Runs before the first paint. The app is dark unless this visitor chose light. The front page is always dark.
try { if (localStorage.getItem("theme") === "light" && (location.pathname.startsWith("/app") || document.querySelector('meta[name="md2image-token"]'))) document.documentElement.className = "light"; } catch {}
