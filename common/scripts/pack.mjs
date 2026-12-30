/** node common/scripts/pack.mjs <folder> <file.tgz>: packs an npm package, without what only this repository understands. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, renameSync, copyFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const [folder, file] = process.argv.slice(2);
const manifest = path.join(folder, "package.json");
const original = readFileSync(manifest, "utf8");
const packed = JSON.parse(original);
for (const kind of ["dependencies", "peerDependencies", "optionalDependencies"]) {
  for (const [name, version] of Object.entries(packed[kind] ?? {})) if (version.startsWith("workspace:")) throw new Error(`${name} is only in this repository, so ${packed.name} can't need it`);
}
let changed = false;
// Nobody who installs the package gets these.
for (const [name, version] of Object.entries(packed.devDependencies ?? {})) if (version.startsWith("workspace:")) { delete packed.devDependencies[name]; changed = true; }
const out = mkdtempSync(path.join(tmpdir(), "pack-"));
try {
  if (changed) writeFileSync(manifest, `${JSON.stringify(packed, null, 2)}\n`);
  execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", out], { cwd: folder, stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32" });
} finally { if (changed) writeFileSync(manifest, original); }
const made = path.join(out, readdirSync(out)[0]);
try { renameSync(made, file); } catch { copyFileSync(made, file); }
rmSync(out, { recursive: true, force: true });
console.log(`${packed.name} ${packed.version} -> ${file}`);
