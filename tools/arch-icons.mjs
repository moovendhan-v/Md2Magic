/* Makes src/lib/architecture/icons.generated.json: the icons that architecture blocks can name.
   They are md2arch's own set, so a diagram can move between the two apps, and a few more.
   node tools/arch-icons.mjs <path to a checkout of md2arch, with its packages installed> */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const arch = path.resolve(process.argv[2] || "../md2arcch");
const registry = fs.readFileSync(path.join(arch, "src/domain/icons/registry.ts"), "utf8");
const between = (name) => registry.split(`export const ${name}`)[1].split("};")[0];
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const more = {
  chat: "message-square", git: "git-branch", browser: "app-window", search: "search", bell: "bell", chart: "chart-column",
  settings: "settings", calendar: "calendar", card: "credit-card", folder: "folder", upload: "upload", download: "download",
  clock: "clock", eye: "eye", bot: "bot", code: "code-xml", terminal: "terminal", webhook: "webhook", phone: "phone",
  building: "building-complex", cart: "shopping-cart", check: "circle-check", alert: "triangle-exclamation-point", document: "file-text", edit: "pencil",
};
const files = { ...Object.fromEntries([...between("GENERIC").matchAll(/(\w+): (\w+)/g)].map((m) => [m[1], kebab(m[2])]).filter(([k]) => k !== "Record")), ...more };
const generic = {};
for (const [name, file] of Object.entries(files)) {
  const { __iconData } = await import(pathToFileURL(path.join(arch, `node_modules/lucide-react/dist/esm/icons/${file}.mjs`)));
  if (!__iconData) throw new Error(`${file} was renamed in lucide`);
  generic[name] = __iconData.node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
}
const simple = await import(pathToFileURL(path.join(arch, "node_modules/simple-icons/index.mjs")));
const brand = Object.fromEntries([...between("BRANDS").matchAll(/(\w+): (si\w+)/g)].map((m) => [m[1], { hex: simple[m[2]].hex, path: simple[m[2]].path }]));
const cloud = JSON.parse(fs.readFileSync(path.join(arch, "src/data/cloud-icons.generated.json"), "utf8"));

const out = new URL("../src/lib/architecture/icons.generated.json", import.meta.url);
fs.writeFileSync(out, JSON.stringify({ generic, brand, cloud }) + "\n");
console.log(Object.keys(generic).length, "generic,", Object.keys(brand).length, "brand,", Object.keys(cloud).length, "cloud icons");
