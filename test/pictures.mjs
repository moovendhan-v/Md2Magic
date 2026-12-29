// Small pictures of every animation, so that a change can't alter other people's films unseen.
// `npm run test:pictures` compares, and `npm run pictures` keeps the new ones. Look at them before you commit them.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const keep = process.argv.includes("--keep");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dir = new URL("./pictures/", import.meta.url);
const answersFile = new URL("answers.json", dir);
const MOST = 26;
const site = await createServer({ server: { port: 0, strictPort: false }, logLevel: "error", optimizeDeps: { entries: ["test/pictures/index.html"] } });
await site.listen();
const url = `${site.resolvedUrls.local[0]}test/pictures/index.html`;
const browser = await chromium.launch(process.env.MD2VIDEO_CHROME ? { executablePath: process.env.MD2VIDEO_CHROME } : { channel: "chrome" });
const bad = [];
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.pictures);
  await page.evaluate((a) => { window.pictures.answer(a); return window.pictures.fonts(); }, keep ? null : JSON.parse(readFileSync(answersFile, "utf8")));
  const ids = (await page.evaluate(() => window.pictures.ids)).filter((id) => !only.length || only.includes(id));
  for (const id of ids) {
    const file = new URL(`${id}.png`, dir);
    const now = await page.evaluate((i) => window.pictures.sheet(i), id);
    const save = (to) => writeFileSync(to, Buffer.from(now.split(",")[1], "base64"));
    if (keep) { save(file); continue; }
    const far = existsSync(file) ? await page.evaluate(([a, b]) => window.pictures.apart(a, b), [now, `data:image/png;base64,${readFileSync(file, "base64")}`]) : 255;
    if (far > MOST) {
      mkdirSync(new URL("changed/", dir), { recursive: true });
      save(new URL(`changed/${id}.png`, dir));
      bad.push(id);
    }
    console.log(`${far > MOST ? "CHANGED" : "same   "} ${id} ${far}`);
  }
  if (keep && !only.length) writeFileSync(answersFile, `${JSON.stringify(await page.evaluate(() => window.pictures.answers), null, 1)}\n`);
} finally {
  await browser.close();
  await site.close();
}
if (bad.length) {
  console.error(`\n${bad.join(", ")} would look different in films that people have already made. The new pictures are in test/pictures/changed. A new look is a new animation, so leave the old one as it is. If it was a mistake that is now right, run: npm run pictures`);
  process.exit(1);
}
