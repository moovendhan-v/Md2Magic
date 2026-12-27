import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync("packages/md2db/package.json", "utf8")) as { version: string };
/** The command, which npm serves as `md2db`. */
export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  publicDir: false,
  build: { ssr: "cli/index.ts", outDir: "packages/md2db/dist", target: "node22", minify: false, rolldownOptions: { output: { banner: "#!/usr/bin/env node" } } },
});
