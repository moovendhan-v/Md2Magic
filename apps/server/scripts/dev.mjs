// Runs the hub on this computer: npm run dev, or node apps/server/scripts/dev.mjs [port]
// The same configuration without the public domains, since "wrangler dev" would answer every address as the first of them.
import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { experimental_readRawConfig as readRawConfig } from "wrangler";

process.chdir(path.resolve(import.meta.dirname, "../../.."));
const port = process.argv[2] || "3000";
const url = `http://md2magic.localhost:${port}`;
if (!existsSync(".dev.vars")) console.warn("There is no .dev.vars yet, so nobody can sign in: see .dev.vars.example.\n");
const { routes: _routes, ...config } = readRawConfig({ config: "wrangler.jsonc" }).rawConfig;
writeFileSync("wrangler.dev.json", JSON.stringify({ ...config, vars: { ...config.vars, PUBLIC_URL: url, SLIDES_FRAMES: "", ARCH_FRAMES: "" } }, null, 2));
console.log(`\n  ${url}\n`);
const wrangler = spawn(process.execPath, [path.join(path.dirname(createRequire(import.meta.url).resolve("wrangler/package.json")), "bin/wrangler.js"), "dev", "-c", "wrangler.dev.json", "--port", port], { stdio: "inherit" });
wrangler.on("exit", (code) => process.exit(code ?? 1));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => wrangler.kill(signal));
