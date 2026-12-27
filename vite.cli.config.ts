import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync("packages/md2api/package.json", "utf8")) as { version: string };
/** The command, which npm serves as `md2api`. */
export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  publicDir: false,
  build: { ssr: "cli/index.ts", outDir: "packages/md2api/dist", target: "node22", minify: false, rolldownOptions: { output: { banner: "#!/usr/bin/env node" } } },
});
