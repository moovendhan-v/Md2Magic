// The pictures that chats and social media show for a link to an app: node common/scripts/link-pictures.cjs [md2db …]
// It needs Playwright, and the apps online for md2video and md2image. Run it again after a headline has changed.
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const top = path.resolve(__dirname, "../..");
/** `part` is what is shown of the picture: where it begins from the left and from the top, and how wide it is, from 0 to 1. */
const APPS = {
  md2docs: { says: "Write Markdown. Send documents.", field: "#f5a81c", shot: ".github/media/editor.webp", part: [0.447, 0.1, 0.55], to: "app/opengraph-image.png" },
  md2arch: { says: "Write the arrows. Get the diagram.", field: "#7443e6", shot: ".github/media/canvas.webp", part: [0.165, 0.2, 0.64], back: "#fff", to: "src/app/opengraph-image.png" },
  md2db: { says: "Know why every table is there", field: "#047857", shot: ".github/media/tables.webp", part: [0, 0, 0.62], to: "public/og.png" },
  md2api: { says: "API docs from the file you have", field: "#0e7490", shot: ".github/media/endpoint.webp", part: [0, 0, 0.62], to: "public/og.png" },
  md2video: { says: "Write Markdown. Get the film.", field: "#be123c", page: "/app", part: [0.348, 0.1, 0.415], to: "public/og.png" },
  md2image: { says: "Write Markdown. Get every image.", field: "#a21caf", page: "/app", part: [0.328, 0.105, 0.433], to: "public/og.png" },
};
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const font = (name, file) => `@font-face{font-family:${name};src:url(${data(path.join(top, "apps/md2docs/node_modules/@fontsource-variable", file), "font/woff2")});font-weight:100 900;font-stretch:62% 125%}`;

(async () => {
  const browser = await chromium.launch();
  const only = process.argv.slice(2);
  for (const [name, app] of Object.entries(APPS).filter(([name]) => !only.length || only.includes(name))) {
    const dir = path.join(top, "apps", name);
    let shot;
    if (app.page) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: "dark" });
      await page.goto(`https://${name}.cybertechmind.com${app.page}`);
      await page.waitForTimeout(5000);
      shot = `data:image/png;base64,${(await page.screenshot()).toString("base64")}`;
      await page.close();
    } else shot = data(path.join(dir, app.shot), "image/webp");
    const [x, y, wide] = app.part;
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(`<style>${font("Archivo", "archivo/files/archivo-latin-wdth-normal.woff2")}${font("Geist", "geist/files/geist-latin-wght-normal.woff2")}
      *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#09090b;color:#fafafa;font-family:Geist;display:grid;grid-template-columns:560px 1fr}
      main{padding:56px 40px 56px 60px;display:flex;flex-direction:column}b{font:700 30px Archivo;font-stretch:115%;display:flex;gap:14px;align-items:center}b i{width:22px;height:22px;border-radius:7px;background:${app.field}}
      h1{font:800 58px/1.06 Archivo;font-stretch:118%;letter-spacing:-.02em;margin:auto 0;text-wrap:balance}p{font-size:25px;color:#a1a1aa}
      aside{background:${app.field};position:relative}div{position:absolute;inset:60px -40px -40px 48px;border-radius:18px;overflow:hidden;background:${app.back || "#09090b"};box-shadow:0 24px 60px #0007}img{width:${100 / wide}%;transform:translate(${-x * 100}%,${-y * 100}%)}</style>
      <main><b><i></i>${name}</b><h1>${app.says}</h1><p>Free and open source</p></main><aside><div><img src="${shot}"></div></aside>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(dir, app.to) });
    await page.close();
    console.log(name, readFileSync(path.join(dir, app.to)).length);
  }
  await browser.close();
})();
