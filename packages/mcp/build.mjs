import { chmod, copyFile, readFile, rename } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

/** No dependencies, so that installing it brings nothing else along. */
const here = import.meta.dirname;
const { version } = JSON.parse(await readFile(path.join(here, "package.json"), "utf8"));
const outfile = path.join(here, "dist/cli.js");
await build({ entryPoints: [path.join(here, "src/cli.ts")], outfile, bundle: true, platform: "node", target: "node20", format: "esm", define: { __VERSION__: JSON.stringify(version) }, banner: { js: "#!/usr/bin/env node" } });
await chmod(outfile, 0o755);
// Only when it is another one: Rush doesn't keep a build that touched its own sources.
const [ours, licence] = await Promise.all(["LICENSE", "../../LICENSE"].map((f) => readFile(path.join(here, f), "utf8").catch(() => "")));
if (ours !== licence) await copyFile(path.join(here, "../../LICENSE"), path.join(here, "LICENSE"));

/** The page of `md2magic run`, from the sources of the website. */
const web = path.join(here, "../../apps/web");
const need = createRequire(path.join(web, "package.json"));
const from = async (name) => import(pathToFileURL(need.resolve(name)));
const [vite, react, tailwind] = await Promise.all([from("vite"), from("@vitejs/plugin-react"), from("@tailwindcss/vite")]);
await vite.build({
  configFile: false, logLevel: "warn", publicDir: false, root: web, base: "./",
  plugins: [react.default(), tailwind.default()],
  resolve: { alias: { "@": path.join(web, "src") } },
  build: { outDir: path.join(here, "dist/run"), emptyOutDir: true, target: "es2022", assetsInlineLimit: 0, chunkSizeWarningLimit: 2000, rolldownOptions: { input: path.join(web, "run.html"), output: { codeSplitting: false } } },
});
await rename(path.join(here, "dist/run/run.html"), path.join(here, "dist/run/index.html"));
