/** Builds dist/: the extension, and its page from the sources of the website. */
import { copyFile, rm } from "node:fs/promises";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const here = path.join(import.meta.dirname, "..");
const web = path.join(here, "..");
const dist = path.join(here, "dist");
await rm(dist, { recursive: true, force: true });
const shared = { configFile: false, logLevel: "warn", publicDir: false };

await Promise.all([
  build({
    ...shared,
    root: web,
    base: "./",
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.join(web, "src") } },
    build: {
      outDir: dist, emptyOutDir: false, target: "chrome120", assetsInlineLimit: 0, cssCodeSplit: false, chunkSizeWarningLimit: 20_000, modulePreload: false,
      rollupOptions: { input: path.join(web, "src/hosted/main.tsx"), output: { entryFileNames: "page.js", chunkFileNames: "[name].js", assetFileNames: (a) => (a.names[0]?.endsWith(".css") ? "page.css" : "fonts/[name][extname]") } },
    },
  }),
  build({
    ...shared,
    root: here,
    build: {
      outDir: dist, emptyOutDir: false, target: "node20", ssr: path.join(here, "src/extension.ts"), minify: true,
      rollupOptions: { external: ["vscode"], output: { format: "cjs", entryFileNames: "extension.js" } },
    },
  }),
]);
await copyFile(path.join(web, "public/logo.svg"), path.join(dist, "logo.svg"));
