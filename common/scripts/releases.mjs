/**
 * What this repository releases, and which of it is new.
 *
 *   node common/scripts/releases.mjs npm      the packages whose version is not on npm yet
 *   node common/scripts/releases.mjs vscode   the extensions whose version is not in the Marketplace yet
 *   node common/scripts/releases.mjs check    whether the names, addresses and folders are right
 *
 * To release: raise "version" in the package.json and merge. A version that is out already is left alone, so
 * merging anything else publishes nothing. Nothing is published here: the workflows ask this what to do.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(import.meta.dirname, "../..");
export const REPOSITORY = "moovendhan-v/Md2Magic";

/** `start`: how the packed command is tried. Without it, each command has to answer `--version`. */
export const PACKAGES = [
  { id: "md2magic", project: "@cybertechmind/md2magic", folder: "packages/mcp" },
  { id: "md2docs", project: "md2docs", folder: "apps/md2docs/packages/cli" },
  { id: "md2db", project: "md2db", folder: "apps/md2db/packages/md2db" },
  { id: "md2api", project: "md2api", folder: "apps/md2api/packages/md2api" },
  { id: "md2video", project: "md2video", folder: "apps/md2video/packages/md2video" },
  { id: "md2image", project: "md2image", folder: "apps/md2image/packages/md2magic-image" },
  { id: "md2arch", project: "md2arch", folder: "apps/md2arch/packages/mcp" },
  { id: "md2slides", project: "md2-slides", folder: "apps/md2slides/packages/mcp", start: "utcp" },
  { id: "md2slides-react", project: "md2-slides", folder: "apps/md2slides/packages/react" },
].map((p) => ({ start: "", ...p, tag: `${p.id}-v` }));

/** `cwd`: where its commands are. `last`: it lists the others, so they have to be out before it. */
export const EXTENSIONS = [
  { id: "md2docs", project: "md-to-docs", cwd: "apps/md2docs/vscode-extension", folder: "apps/md2docs/vscode-extension" },
  { id: "md2slides", project: "md2-slides", cwd: "apps/md2slides", folder: "apps/md2slides/vscode-extension" },
  { id: "md2arch", project: "md2arch", cwd: "apps/md2arch", folder: "apps/md2arch/vscode-extension" },
  { id: "md2db", project: "md2db", cwd: "apps/md2db", folder: "apps/md2db/vscode-extension" },
  { id: "md2api", project: "md2api", cwd: "apps/md2api", folder: "apps/md2api/vscode-extension" },
  { id: "md2magic", project: "md2magic", cwd: "vscode-extension", folder: "vscode-extension", last: true },
].map((e) => ({ last: false, ...e, tag: `${e.id}-vscode-v` }));

export const read = (folder) => JSON.parse(readFileSync(path.join(root, folder, "package.json"), "utf8"));

async function answer(url, init) {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) }).catch((e) => ({ status: String(e) }));
    if (res.status === 200 || res.status === 404) return res;
    if (i === 3) throw new Error(`${url} answered ${res.status}`);
    await new Promise((done) => setTimeout(done, 2000 * (i + 1)));
  }
}

async function newPackages() {
  const all = await Promise.all(PACKAGES.map(async (p) => {
    const { name, version } = read(p.folder);
    const [any, this_] = await Promise.all([name, `${name}/${version}`].map(async (x) => (await answer(`https://registry.npmjs.org/${x}`)).status === 200));
    if (this_) return say(`${name} ${version} is on npm already`);
    if (!any) return say(`${name} is not on npm yet. A person has to publish it once, see .github/PUBLISHING.md`, "warning");
    return { ...p, name, version };
  }));
  return all.filter(Boolean);
}

async function newExtensions() {
  const all = await Promise.all(EXTENSIONS.map(async (e) => {
    const { publisher, name, version } = read(e.folder);
    const res = await answer("https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery", {
      method: "POST", headers: { "content-type": "application/json", accept: "application/json;api-version=3.0-preview.1" },
      body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: `${publisher}.${name}` }] }], flags: 0x1 }),
    });
    const versions = (await res.json()).results[0].extensions[0]?.versions.map((v) => v.version) ?? [];
    if (versions.includes(version)) return say(`${publisher}.${name} ${version} is in the Marketplace already`);
    return { ...e, name: `${publisher}.${name}`, version };
  }));
  return all.filter(Boolean);
}

function say(text, kind = "notice") { console.log(process.env.GITHUB_ACTIONS ? `::${kind}::${text}` : text); }

function check() {
  const wrong = [];
  for (const x of [...PACKAGES, ...EXTENSIONS]) {
    if (!existsSync(path.join(root, x.folder, "package.json"))) { wrong.push(`${x.folder} has no package.json`); continue; }
    const { repository, version } = read(x.folder);
    const url = (typeof repository === "string" ? repository : repository?.url ?? "").replace(/^git\+/, "").replace(/\.git$/, "");
    if (url !== `https://github.com/${REPOSITORY}`) wrong.push(`${x.folder}: "repository" has the address ${url}`);
    if (repository?.directory !== x.folder) wrong.push(`${x.folder}: "repository.directory" is ${repository?.directory}`);
    if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) wrong.push(`${x.folder}: the version is ${version}`);
  }
  if (wrong.length) { console.error(wrong.join("\n")); process.exit(1); }
  console.log(`${PACKAGES.length} packages and ${EXTENSIONS.length} extensions are described right`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const what = process.argv[2];
  if (what === "check") check();
  else if (what === "npm" || what === "vscode") {
    const found = await (what === "npm" ? newPackages() : newExtensions());
    for (const f of found) say(`${f.name} ${f.version} is new`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `new=${JSON.stringify(found)}\n`);
  } else { console.error("npm, vscode or check"); process.exit(1); }
}
