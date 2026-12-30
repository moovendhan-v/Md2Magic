/**
 * Which projects have to be checked: those that changed since a commit, and what depends on them.
 *
 *   node common/scripts/changed.mjs <commit>
 *
 * Rush knows this for files of a project and for the lockfile. This adds what lies outside of the projects.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { EXTENSIONS } from "./releases.mjs";

const root = path.join(import.meta.dirname, "../..");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const rush = (...args) => {
  const out = execFileSync(process.execPath, ["common/scripts/install-run-rush.js", "-q", "list", "--json", ...args], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1e8 });
  return JSON.parse(out.slice(out.indexOf("{\n"))).projects;
};

const all = rush().map((p) => ({ name: p.name, folder: p.path }));
const needs = new Map(all.map((p) => {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(path.join(root, p.folder, "package.json"), "utf8"));
  return [p.name, Object.entries({ ...dependencies, ...devDependencies }).filter(([, v]) => v.startsWith("workspace:")).map(([n]) => n)];
}));
/** These tests read sources of another app. As a dependency, each deploy of the website would build that app too. */
const READS = { "@md2magic/server": ["md2arch", "md2docs"] };

const base = process.argv[2] ?? "";
let from = "";
try {
  from = git("merge-base", base, "HEAD");
  git("cat-file", "-e", `${from}:rush.json`);
} catch { from = ""; }

const chosen = new Set();
if (!from) {
  console.log("There is nothing to compare with, so everything is checked.");
  for (const p of all) chosen.add(p.name);
} else {
  const files = git("diff", "--name-only", "--no-renames", from, "HEAD").split("\n").filter(Boolean);
  const ofProject = (f) => all.some((p) => f.startsWith(`${p.folder}/`));
  // What all projects are installed, built or checked with.
  const forAll = files.filter((f) => f === "rush.json" || (f.startsWith("common/") && f !== "common/config/rush/pnpm-lock.yaml") || f === ".github/workflows/ci.yml");
  if (forAll.length) { console.log(`For everything: ${forAll.join(", ")}`); for (const p of all) chosen.add(p.name); }
  for (const p of rush("--impacted-by", `git:${from}`)) chosen.add(p.name);
  // The documentation, examples, skills, actions and wrangler.jsonc are part of the website, and its server tests them.
  if (files.some((f) => !ofProject(f) && !f.startsWith("common/") && !f.startsWith(".github/"))) chosen.add("@md2magic/server");
  const add = (name) => { chosen.add(name); for (const p of all) if (!chosen.has(p.name) && needs.get(p.name).includes(name)) add(p.name); };
  for (const name of [...chosen]) add(name);
  for (const [name, read] of Object.entries(READS)) if (read.some((r) => chosen.has(r))) chosen.add(name);
}

const projects = all.filter((p) => chosen.has(p.name)).map((p) => ({ ...p, lint: ["md2arch", "md2-slides", "md2magic-obsidian"].includes(p.name) }));
const extensions = EXTENSIONS.filter((e) => chosen.has(e.project)).map(({ id, project, cwd, folder }) => ({ id, project, cwd, folder }));
console.log(`Projects: ${projects.map((p) => p.name).join(", ") || "none"}\nExtensions: ${extensions.map((e) => e.id).join(", ") || "none"}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `projects=${JSON.stringify(projects)}\nextensions=${JSON.stringify(extensions)}\nnames=${JSON.stringify(projects.map((p) => p.name))}\n`);
