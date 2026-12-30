// Fails if a packed extension lacks a file that its package.json names, such as the picture of a button.
// VS Code says nothing about it: the button is there, but empty.
//   node common/scripts/vsix-files.mjs FILE.vsix
import { execFileSync } from "node:child_process";

const unzip = (...args) => execFileSync("unzip", args, { encoding: "utf8", maxBuffer: 1 << 26 });
const vsix = process.argv[2];
if (!vsix) throw new Error("Which .vsix file?");
const inside = new Set(unzip("-Z1", vsix).split("\n").map((f) => f.toLowerCase()));
const { name, version, icon, main, browser, contributes } = JSON.parse(unzip("-p", vsix, "extension/package.json"));

const named = new Set();
const look = (value, key) => {
  if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) look(v, k);
  else if (typeof value === "string" && !/^\w+:/.test(value) && (/^(main|browser)$/.test(key) || /^[\w./-]+\.(svg|png|gif|json|js|cjs|mjs|md|woff2?)$/.test(value)))
    named.add(value.replace(/^\.\//, "").replace(/^((?:dist|out)\/[^.]+)$/, "$1.js"));
};
look({ icon, main, browser, contributes });

const missing = [...named].filter((f) => !inside.has(`extension/${f}`.toLowerCase()));
if (missing.length) {
  console.error(`${name} ${version} lacks ${missing.join(", ")}. Look at its .vscodeignore.`);
  process.exit(1);
}
console.log(`${name} ${version}: all ${named.size} files that package.json names are in it.`);
