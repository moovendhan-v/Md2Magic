// Installs or builds the products, each with its own lockfile and scripts:
//   node scripts/products.mjs install|build [docs|slides|arch …]
import { spawn } from "node:child_process";
import { cpSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../products");
const COMMANDS = {
  install: { docs: "npm ci", slides: "npm ci", arch: "npm ci" },
  // The plain Next.js builds; the default ones of slides and arch are for Cloudflare.
  build: { docs: "npm run build", slides: "npm run prebuild && npm run build:next", arch: "npm run build:next" },
};

const [action, ...only] = process.argv.slice(2);
const commands = COMMANDS[action];
if (!commands || only.some((p) => !commands[p])) {
  console.error("Usage: node scripts/products.mjs install|build [docs|slides|arch …]");
  process.exit(2);
}

// One after the other: three production builds at once need more memory than small servers have.
for (const name of only.length ? only : Object.keys(commands)) {
  console.log(`\n── ${name}: ${commands[name]}`);
  const code = await new Promise((done) => {
    spawn(commands[name], { cwd: path.join(root, name), stdio: "inherit", shell: true, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } })
      .on("error", () => done(1))
      .on("exit", (c) => done(c ?? 1));
  });
  if (code) {
    console.error(`${name}: ${action} failed`);
    process.exit(code);
  }
  if (action === "build" && name === "slides") {
    // Next.js leaves the browser's files out of a standalone build. It keeps the path from the
    // outermost package-lock.json, which is the one of this repository.
    const app = path.join(root, "slides");
    const out = path.join(app, ".next/standalone/products/slides");
    cpSync(path.join(app, ".next/static"), path.join(out, ".next/static"), { recursive: true });
    cpSync(path.join(app, "public"), path.join(out, "public"), { recursive: true });
  }
}
