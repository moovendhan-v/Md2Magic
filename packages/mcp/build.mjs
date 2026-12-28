#!/usr/bin/env node
/**
 * Bundle the MCP server (and everything it imports from the app: the Wasm
 * engine glue, share codec, syntax spec, snippets, templates) into one
 * executable ESM file plus the .wasm binary. The package has no runtime deps.
 */
import { chmodSync, copyFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const pkg = dirname(fileURLToPath(import.meta.url));
const root = join(pkg, "../..");
const out = join(pkg, "dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await esbuild.build({
  absWorkingDir: root,
  entryPoints: [join(pkg, "src/index.ts")],
  outfile: join(out, "index.js"),
  tsconfig: join(root, "tsconfig.json"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
  minify: true,
  loader: { ".txt": "text" },
  // Some bundled CommonJS deps call require(); give the ESM bundle one.
  banner: { js: "#!/usr/bin/env node\nimport { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  logLevel: "warning",
});
// Checks Mermaid diagrams. Apart from the server, because most decks have none.
await esbuild.build({
  absWorkingDir: root,
  entryPoints: [join(pkg, "src/mermaid-parse.ts")],
  outdir: join(out, "mermaid"),
  alias: { mermaid: join(root, "node_modules/mermaid/dist/mermaid.core.mjs"), dompurify: join(pkg, "src/no-purify.ts") },
  bundle: true,
  splitting: true,
  platform: "node",
  format: "esm",
  target: "node18",
  minify: true,
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  logLevel: "warning",
});
copyFileSync(join(root, "public/search/model.bin"), join(out, "search-model.bin"));
copyFileSync(join(root, "public/search/LICENSE.txt"), join(out, "search-model.LICENSE.txt"));
copyFileSync(join(root, "public/wasm/slide_engine_bg.wasm"), join(out, "slide_engine_bg.wasm"));
mkdirSync(join(out, "player"), { recursive: true });
copyFileSync(join(root, "public/player/player.js"), join(out, "player/player.js"));
copyFileSync(join(root, "public/player/player.css"), join(out, "player/player.css"));
copyFileSync(join(root, "public/player/app.css"), join(out, "player/app.css"));
chmodSync(join(out, "index.js"), 0o755);
console.log("md2slides-mcp built → packages/mcp/dist");
