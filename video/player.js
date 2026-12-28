// Shows the film in a browser, and lets record.mjs step through it picture by picture.
const $ = (id) => document.getElementById(id), ask = new URLSearchParams(location.search);
document.documentElement.dataset.theme = ask.get("theme") ?? "dark";
// ?film=launch shows the film in the folder launch.
const dir = /^[a-z0-9-]+$/.test(ask.get("film") ?? "") ? `./${ask.get("film")}/` : "./", { END } = await import(`${dir}story.js`), { seek, onTheme } = await import(`${dir}film.js`);
window.seek = (t) => seek(t, "record");
$("sound").src = `${dir}sound.mp3`;
if (ask.has("record")) $("ui").remove();
else {
  const sound = $("sound"), stage = $("stage"), at = $("at");
  at.max = END;
  const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`; };
  fit(); addEventListener("resize", fit);
  // The clock of the sound moves in steps, so the time between two steps is counted here.
  let last = 0, since = 0;
  const now = () => { if (sound.currentTime !== last) { last = sound.currentTime; since = performance.now(); } return sound.paused ? last : last + Math.min(0.2, (performance.now() - since) / 1000); };
  const draw = () => { const t = now(); seek(t, sound.paused ? "" : "play"); if (document.activeElement !== at) at.value = t; $("play").textContent = sound.paused ? "Play" : "Pause"; requestAnimationFrame(draw); };
  const play = () => (sound.paused ? sound.play() : sound.pause());
  const theme = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; onTheme(); };
  $("play").onclick = play; $("theme").onclick = theme; $("full").onclick = () => document.documentElement.requestFullscreen();
  at.oninput = () => { sound.currentTime = +at.value; }; at.onchange = () => at.blur();
  addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); play(); } if (e.key === "h") $("ui").hidden = $("ui").style.display = $("ui").style.display ? "" : "none"; if (e.key === "t") theme(); if (e.key === "f") document.documentElement.requestFullscreen(); });
  draw();
}
window.ready = true;
