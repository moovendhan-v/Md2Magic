import { cpSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync("packages/md2magic-image/package.json", "utf8")) as { version: string };
/** The command, which npm serves as `md2image`, with the website of `npm run build` inside. */
export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  publicDir: false,
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  ssr: { noExternal: true },
  plugins: [{ name: "website", closeBundle: () => cpSync("dist", "packages/md2magic-image/dist/web", { recursive: true, filter: (from) => !/dist\/(tour|film)$/.test(from.replaceAll("\\", "/")) }) }],
  build: { ssr: "cli/index.ts", outDir: "packages/md2magic-image/dist", emptyOutDir: true, target: "node22", minify: false, rolldownOptions: { output: { banner: "#!/usr/bin/env node", codeSplitting: false } } },
});
