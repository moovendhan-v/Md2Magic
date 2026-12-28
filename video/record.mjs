// node record.mjs dark | light | both   [--4k] [--fps 30] [--from 10 --to 20]   records the film into out/
// node record.mjs preview               shows it in your browser
// node record.mjs look dark 1.5 3 12    single pictures, to check a change
// Add --film launch for the film in the folder launch (in the browser: ?film=launch).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createReadStream, readdirSync, existsSync, statSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { cpus } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url)), [mode = "both", ...rest] = process.argv.slice(2);
const film = rest.includes("--film") ? rest.splice(rest.indexOf("--film"), 2)[1] : "", { END } = await import(film ? `./${film}/story.js` : "./story.js"); // --film launch: the film in the folder launch
const opt = (n, d) => (rest.includes(`--${n}`) ? Number(rest[rest.indexOf(`--${n}`) + 1]) : d);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".webm": "video/webm", ".webp": "image/webp", ".jpg": "image/jpeg", ".json": "application/json" };
const server = createServer((q, r) => {
  const f = join(here, normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/^\/$/, "/film.html"));
  if (!f.startsWith(here) || !TYPES[extname(f)] || !existsSync(f)) return r.writeHead(404).end();
  // A browser can only jump in the sound if it may ask for a part of the file.
  const size = statSync(f).size, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? ""), start = m ? Number(m[1]) : 0, last = m?.[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > last) return r.writeHead(416, { "content-range": `bytes */${size}` }).end();
  r.writeHead(m ? 206 : 200, { "content-type": TYPES[extname(f)], "accept-ranges": "bytes", "content-length": last - start + 1, ...(m && { "content-range": `bytes ${start}-${last}/${size}` }) }); createReadStream(f, { start, end: last }).pipe(r);
});
await new Promise((ok) => server.listen(mode === "preview" ? 5199 : 0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/`;
const run = (args) => { const p = spawn("ffmpeg", ["-y", "-v", "error", ...args], { stdio: ["pipe", "inherit", "inherit"] }); return { p, done: new Promise((ok, no) => p.on("close", (c) => (c ? no(new Error(`ffmpeg stopped with ${c}`)) : ok()))) }; };

if (mode === "preview") console.log(`Open ${url} (space plays, T changes the theme, F is full screen, H hides the bar)`);
else {
  const big = rest.includes("--4k"), browser = await chromium.launch();
  const open = async (theme) => {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: big ? 2 : 1 });
    p.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
    await p.goto(`${url}?record&theme=${theme}${film && `&film=${film}`}`); await p.waitForFunction("window.ready"); return p;
  };
  const shot = async (p, t, quality) => { await p.evaluate((x) => seek(x), t); return p.screenshot({ type: "jpeg", quality }); };
  mkdirSync(join(here, "work"), { recursive: true });
  // The recordings of the apps, as single pictures: a browser can not jump to an exact picture of a video quickly.
  const unpack = async (theme) => { for (const dir of [theme, "."]) for (const f of readdirSync(join(here, "clips", dir)).filter((x) => x.endsWith(".webm"))) {
    const to = join(here, "work", "frames", dir, f.slice(0, -5)), list = join(to, "list.json"), from = join(here, "clips", dir, f); if (existsSync(list) && statSync(list).mtimeMs > statSync(from).mtimeMs) continue;
    rmSync(to, { recursive: true, force: true }); mkdirSync(to, { recursive: true }); await run(["-i", from, "-vf", "mpdecimate=hi=256:lo=128:frac=0.02", "-fps_mode", "passthrough", "-enc_time_base", "1/60", "-frame_pts", "1", "-q:v", "3", join(to, "%d.jpg")]).done;
    writeFileSync(list, JSON.stringify(readdirSync(to).filter((x) => x.endsWith(".jpg")).map((x) => parseInt(x)).sort((a, b) => a - b)));
  } }; mkdirSync(join(here, "out"), { recursive: true });
  if (mode === "look") { await unpack(rest[0]); const p = await open(rest[0]); for (const [i, t] of rest.slice(1).entries()) writeFileSync(join(here, "work", `${rest[0]}-${String(i).padStart(2, "0")}.jpg`), await shot(p, Number(t), 88)); }
  else for (const theme of mode === "both" ? ["dark", "light"] : [mode]) {
    await unpack(theme);
    const fps = opt("fps", 60), from = opt("from", 0), to = Math.min(END, opt("to", END)), n = Math.round((to - from) * fps), W = Math.max(1, Math.min(8, cpus().length)), size = Math.ceil(n / W / 4);
    const parts = Array.from({ length: Math.ceil(n / size) }, (_, i) => i), name = (i) => join(here, "work", `${theme}-${i}.mp4`), todo = [...parts]; let count = 0;
    await Promise.all(Array.from({ length: W }, async () => {
      const p = await open(theme);
      for (let i; (i = todo.shift()) !== undefined;) {
        const f = run(["-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${fps}`, "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-color_range", "tv", "-vf", "scale=out_range=tv", name(i)]);
        for (let k = i * size; k < Math.min(n, (i + 1) * size); k++) { const j = await shot(p, from + k / fps, 95); if (!f.p.stdin.write(j)) await new Promise((ok) => f.p.stdin.once("drain", ok)); if (++count % 600 === 0) console.log(`${theme}: ${Math.round((count / n) * 100)}%`); }
        f.p.stdin.end(); await f.done;
      }
      await p.close();
    }));
    const list = join(here, "work", `${theme}.txt`), file = join(here, "out", `md2magic-${film && `${film}-`}${theme}.mp4`); writeFileSync(list, parts.map((i) => `file '${name(i)}'`).join("\n"));
    await run(["-f", "concat", "-safe", "0", "-i", list, "-ss", `${from}`, "-t", `${to - from}`, "-i", join(here, film, "sound.mp3"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "volume=-0.5dB,aresample=192000,alimiter=limit=0.75:level=0:attack=2:release=60,aresample=48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", file]).done;
    for (const i of parts) rmSync(name(i)); rmSync(list); console.log(file);
  }
  await browser.close(); server.close();
}
