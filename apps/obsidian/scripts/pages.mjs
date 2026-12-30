/** Builds pages/: the pages of Md2Magic, md2db and md2api from their own sources, as files that main.js can hold. */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const here = path.join(import.meta.dirname, "..");
/** The submodule, or a checkout elsewhere: PRODUCTS=/home/me/code */
const at = (name) => [process.env.PRODUCTS && path.join(process.env.PRODUCTS, name), path.join(here, "products", name)].find((p) => p && existsSync(path.join(p, "package.json")));
const out = path.join(here, "pages");
const MOST_ASSET = 100_000_000;
/** These letters are enough for the pages. Anything else is shown in a font of the device. */
const FONTS = /^(geist-latin|geist-latin-ext|geist-mono-latin|archivo-latin)-(wght|wdth)-normal\.woff2$/;

const PAGES = [
  { name: "magic", web: "Md2Magic/apps/web", input: "src/vscode/main.tsx", logo: "public/logo.svg", none: { "@breezystack/lamejs": "export const Mp3Encoder = null;" } },
  // Reading SQL takes 15 MB, so it stays on the website.
  { name: "db", web: "md2db", input: "src/hosted/main.tsx", logo: "public/logo.svg", none: { "lib/sql": "export const DIALECTS = []; export const toSql = () => { throw new Error('Not here'); }; export const readSql = () => ({ problems: [{ line: 1, message: 'SQL files open on md2db.cybertechmind.com.' }] });" } },
  { name: "api", web: "md2api", input: "src/hosted/main.tsx", logo: "public/logo.svg", none: {} },
];

await rm(out, { recursive: true, force: true });
await mkdir(out);
await Promise.all(PAGES.map(async ({ name, web, input, logo, none }) => {
  const root = path.join(at(web.split("/")[0]) ?? "", ...web.split("/").slice(1));
  const need = createRequire(path.join(root, "package.json"));
  const from = async (id) => import(pathToFileURL(need.resolve(id)));
  const { build } = await from("vite");
  const [react, tailwind] = [(await from("@vitejs/plugin-react")).default, (await from("@tailwindcss/vite")).default];
  const dist = path.join(out, `.${name}`);
  await build({
    configFile: false, logLevel: "warn", publicDir: false, root, base: "./",
    plugins: [{ name: "none", enforce: "pre", resolveId: (id) => { const k = Object.keys(none).find((n) => id === n || id.endsWith(`${n.replace(/^lib/, "")}.ts`) || id.endsWith(`/${n}`)); return k && `\0none:${k}`; }, load: (id) => (id.startsWith("\0none:") ? none[id.slice(6)] : null) }, react(), tailwind()],
    resolve: { alias: { "@": path.join(root, "src") } },
    build: {
      outDir: dist, emptyOutDir: true, target: "es2022", assetsInlineLimit: 0, cssCodeSplit: false, chunkSizeWarningLimit: MOST_ASSET, modulePreload: false,
      rolldownOptions: { checks: { emptyImportMeta: false }, input: path.join(root, input), output: { format: "iife", entryFileNames: "page.js", assetFileNames: (a) => (a.names[0]?.endsWith(".css") ? "page.css" : "fonts/[name][extname]") } },
    },
  });
  // The fonts are the same in all three, so they are kept once.
  let css = await readFile(path.join(dist, "page.css"), "utf8");
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
  for (const f of faces) css = css.replace(f, "");
  if (name === "magic") {
    const files = await readdir(path.join(dist, "fonts"));
    const kept = await Promise.all(faces.map(async (f) => {
      const file = files.find((x) => FONTS.test(x) && f.includes(`fonts/${x}`));
      return file ? f.replace(/url\([^)]*\)/, `url(data:font/woff2;base64,${(await readFile(path.join(dist, "fonts", file))).toString("base64")})`) : "";
    }));
    await writeFile(path.join(out, "fonts.css"), kept.join("\n"));
  }
  await writeFile(path.join(out, `${name}.css`), css);
  // It stands between <script> and </script>.
  await writeFile(path.join(out, `${name}.page.js`), (await readFile(path.join(dist, "page.js"), "utf8")).replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--"));
  await writeFile(path.join(out, `${name}.svg`), await readFile(path.join(root, logo)));
  await rm(dist, { recursive: true });
}));
