/** Builds dist/: the extension, and its page from the sources of the website. */
import { copyFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const here = path.join(import.meta.dirname, "..");
const web = path.join(here, "../apps/web");
/** What the website is built with, wherever npm has put it. */
const need = createRequire(path.join(web, "package.json"));
const from = async (name) => import(pathToFileURL(need.resolve(name)));
const { build } = await from("vite");
const react = (await from("@vitejs/plugin-react")).default;
const tailwind = (await from("@tailwindcss/vite")).default;

const dist = path.join(here, "dist");
await rm(dist, { recursive: true, force: true });
const shared = { configFile: false, logLevel: "warn", publicDir: false };

await build({
  ...shared,
  root: web,
  base: "./",
  // Voices are only saved on the website, so what encodes them is not needed here.
  plugins: [react(), tailwind(), { name: "none", resolveId: (id) => (id === "\0none" ? id : null), load: (id) => (id === "\0none" ? "export const Mp3Encoder = null;" : null) }],
  resolve: { alias: { "@": path.join(web, "src"), "@breezystack/lamejs": "\0none" } },
  build: {
    outDir: dist, emptyOutDir: false, target: "chrome120", assetsInlineLimit: 0, cssCodeSplit: false, chunkSizeWarningLimit: 2000,
    rollupOptions: { input: path.join(web, "src/vscode/main.tsx"), output: { format: "iife", entryFileNames: "page.js", assetFileNames: (a) => (a.names[0]?.endsWith(".css") ? "page.css" : "fonts/[name][extname]") } },
  },
});
await build({
  ...shared,
  root: here,
  build: {
    outDir: dist, emptyOutDir: false, target: "node20", ssr: path.join(here, "src/extension.ts"), minify: true,
    rollupOptions: { external: ["vscode"], output: { format: "cjs", entryFileNames: "extension.js" } },
  },
});
await copyFile(path.join(web, "public/logo.svg"), path.join(dist, "logo.svg"));
