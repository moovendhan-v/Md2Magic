/**
 * What Cloudflare runs in an app's folder: installs what this one app needs, and builds its website.
 * Cloudflare's own install must be off for these Workers (SKIP_DEPENDENCY_INSTALL=1): npm can't read "workspace:*".
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const { name, scripts } = JSON.parse(readFileSync("package.json", "utf8"));
const run = (command, ...args) => execFileSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
const rush = (...args) => run(process.execPath, path.join(import.meta.dirname, "install-run-rush.js"), ...args);
rush("install", "--to", name);
rush("build", "--to-except", name);
// md2arch and md2slides also build npm packages, which the website doesn't need.
run("npm", "run", scripts["build:site"] ? "build:site" : "build");
