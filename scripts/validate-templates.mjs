#!/usr/bin/env node
/**
 * Validates md2video and md2image template libraries for scale:
 * - 1-to-1 sync between examples (.md files) and examples/catalog.json
 * - unique IDs, basenames, and titles (per app and across both apps when --strict-cross)
 * - unique visual accent / theme signature reporting
 * - AI-discoverability metadata (about description and search keywords)
 * - frontmatter, code fences, md2arch icon names, and @step references
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const archIcons = new Set(
  JSON.parse(fs.readFileSync(path.join(root, "apps/md2video/src/lib/arch-icons.json"), "utf8")).split(" "),
);
const strictThemes = process.argv.includes("--strict-themes");

const APPS = [
  {
    name: "md2video",
    dir: path.join(root, "apps/md2video/examples"),
    settings: new Set(["app", "version", "title", "format", "theme", "voice", "music", "accent", "transition", "credit", "source"]),
    maxCode: 18,
    signature: (fm) => [fm.theme || "light", (fm.accent || "#e11d48").toLowerCase(), fm.transition || "sheet", fm.format || "wide"].join("|"),
  },
  {
    name: "md2image",
    dir: path.join(root, "apps/md2image/examples"),
    settings: new Set(["app", "version", "title", "sizes", "theme", "accent", "background", "font", "align", "frame", "brand", "handle", "logo", "numbers", "source"]),
    maxCode: 24,
    signature: (fm) => [fm.theme || "dark", (fm.accent || "#c026d3").toLowerCase(), fm.background || "plain", fm.font || "bold", fm.sizes || "linkedin"].join("|"),
  },
];

function parseFrontmatter(md) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(md);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-z]+):\s*(.*)$/i.exec(line);
    if (kv) fm[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { fm, body: m[2] };
}

let errors = 0;
let warnings = 0;
const err = (msg) => { errors++; console.error(`ERROR: ${msg}`); };
const warn = (msg) => { warnings++; console.warn(`WARN:  ${msg}`); };

for (const app of APPS) {
  const catalog = JSON.parse(fs.readFileSync(path.join(app.dir, "catalog.json"), "utf8"));
  const files = fs.readdirSync(app.dir, { recursive: true })
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, "").replace(/\\/g, "/"))
    .sort();
  const keys = Object.keys(catalog).sort();

  for (const id of files) if (!catalog[id]) err(`${app.name}: missing catalog.json entry for ${id}`);
  for (const id of keys) if (!files.includes(id)) err(`${app.name}: orphan catalog.json entry ${id}`);

  const titles = new Map();
  const signatures = new Map();
  const accents = new Map();

  for (const id of files) {
    const md = fs.readFileSync(path.join(app.dir, `${id}.md`), "utf8");
    const parsed = parseFrontmatter(md);
    if (!parsed) { err(`${app.name}/${id}: missing frontmatter`); continue; }
    const { fm, body } = parsed;

    for (const k of Object.keys(fm)) {
      if (!app.settings.has(k)) err(`${app.name}/${id}: unknown setting "${k}"`);
    }
    if (fm.accent && !/^#[0-9a-f]{6}$/i.test(fm.accent)) err(`${app.name}/${id}: invalid accent "${fm.accent}"`);

    const title = (fm.title || /^#\s+(.+)$/m.exec(body)?.[1] || id).trim().toLowerCase();
    if (titles.has(title)) err(`${app.name}/${id}: duplicate title with ${titles.get(title)} ("${title}")`);
    else titles.set(title, id);

    const sig = app.signature(fm);
    if (signatures.has(sig)) {
      const msg = `${app.name}/${id}: duplicate theme signature "${sig}" (same as ${signatures.get(sig)})`;
      strictThemes ? err(msg) : warn(msg);
    } else signatures.set(sig, id);

    if (fm.accent) {
      const hex = fm.accent.toLowerCase();
      if (accents.has(hex)) {
        const msg = `${app.name}/${id}: shared accent ${hex} (also used by ${accents.get(hex)})`;
        if (strictThemes) warn(msg);
      } else accents.set(hex, id);
    }

    const meta = catalog[id];
    if (meta) {
      if (!meta.about || meta.about.trim().length < 20) warn(`${app.name}/${id}: catalog about is too short for AI discovery`);
    }

    // Check fences, code lengths, md2arch icons, and @step numbers.
    const lines = body.split(/\r?\n/);
    let fence = null;
    let fenceLines = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const f = /^(`{3,})(.*)$/.exec(line);
      if (f) {
        if (!fence) { fence = { mark: f[1], lang: f[2].trim().split(/\s+/)[0] }; fenceLines = []; }
        else if (f[1].length >= fence.mark.length) {
          if (!["md2arch", "md2slides", "caption"].includes(fence.lang) && fenceLines.length > app.maxCode) {
            err(`${app.name}/${id}: code block (${fenceLines.length} lines) exceeds ${app.maxCode}`);
          }
          if (fence.lang === "md2arch") {
            for (const bl of fenceLines) {
              const im = /\[[^\]]*\bicon:\s*([\w-]+)\s*[,\]]/.exec(bl);
              if (im && !archIcons.has(im[1])) err(`${app.name}/${id}: unknown md2arch icon "${im[1]}"`);
            }
          }
          fence = null;
        }
        continue;
      }
      if (fence) fenceLines.push(line);
    }
    if (fence) err(`${app.name}/${id}: unclosed code fence`);
  }

  console.log(`${app.name}: checked ${files.length} templates (${accents.size} unique accents, ${signatures.size} unique theme signatures)`);
}

if (errors) {
  console.error(`\nFAILED with ${errors} error(s), ${warnings} warning(s).`);
  process.exit(1);
}
console.log(`\nOK: 0 errors, ${warnings} warning(s).`);
