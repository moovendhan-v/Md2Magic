// Runs before the first paint. The page is dark unless this visitor chose light (the key is next-themes').
try {
  if (localStorage.getItem("theme") === "light") {
    document.documentElement.className = "light";
    document.documentElement.style.colorScheme = "light";
  }
} catch {}
