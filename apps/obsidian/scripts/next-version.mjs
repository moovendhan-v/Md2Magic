/** Raises the last number of the version, everywhere it stands, and prints it. */
import { readFile, writeFile } from "node:fs/promises";

const read = async (file) => JSON.parse(await readFile(file, "utf8"));
const write = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
const manifest = await read("manifest.json");
const version = manifest.version.replace(/\d+$/, (n) => String(Number(n) + 1));
await write("manifest.json", { ...manifest, version });
await write("package.json", { ...(await read("package.json")), version });
const lock = await read("package-lock.json");
lock.version = lock.packages[""].version = version;
await write("package-lock.json", lock);
await write("versions.json", { ...(await read("versions.json")), [version]: manifest.minAppVersion });
console.log(version);
