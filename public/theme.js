// Runs before the first paint. The page is dark unless this visitor chose light.
try {
  if (localStorage.getItem("theme") === "light") document.documentElement.className = "light";
} catch {}
