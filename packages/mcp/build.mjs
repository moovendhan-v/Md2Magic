import { chmod, copyFile, readFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

/** One file, so that installing it brings nothing else along. */
const here = import.meta.dirname;
const { version } = JSON.parse(await readFile(path.join(here, "package.json"), "utf8"));
const outfile = path.join(here, "dist/cli.js");
await build({ entryPoints: [path.join(here, "src/cli.ts")], outfile, bundle: true, platform: "node", target: "node20", format: "esm", define: { __VERSION__: JSON.stringify(version) }, banner: { js: "#!/usr/bin/env node" } });
await chmod(outfile, 0o755);
await copyFile(path.join(here, "../../LICENSE"), path.join(here, "LICENSE"));
