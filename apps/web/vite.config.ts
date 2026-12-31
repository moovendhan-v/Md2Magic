import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { forReaders, found } from "@md2magic/core/found";
import { fresh } from "@md2magic/core/fresh";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { DOC_ORDER } from "./src/lib/doc-order";

const DOCS = path.resolve(import.meta.dirname, "../../docs");
const SITE = "https://md2magic.cybertechmind.com";
/** For people who work on this repository, so not on the website. */
const NOT_A_PAGE = ["monorepo"];

/** The documentation as plain text too: each page at /docs/<name>.md, and all of it in /llms-docs.txt. */
function plainDocs(): Plugin {
  const page = (name: string) => readFileSync(path.join(DOCS, `${name}.md`), "utf8");
  const all = () => DOC_ORDER.map((name) => `<!-- ${SITE}/docs/${name} -->\n\n${page(name)}`).join("\n\n");
  return {
    name: "plain-docs",
    generateBundle() {
      const files = readdirSync(DOCS).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
      const lost = files.filter((f) => !DOC_ORDER.includes(f) && !NOT_A_PAGE.includes(f));
      if (lost.length) this.error(`Not in src/lib/doc-order.ts: ${lost.join(", ")}`);
      for (const name of DOC_ORDER) this.emitFile({ type: "asset", fileName: `docs/${name}.md`, source: page(name) });
      // For AI tools that load skills, and what one of them can write.
      const text = (file: string) => readFileSync(path.resolve(import.meta.dirname, "../..", file), "utf8");
      this.emitFile({ type: "asset", fileName: "skill.md", source: text("skills/md2magic/SKILL.md") });
      this.emitFile({ type: "asset", fileName: "skill-explain.md", source: text("skills/md2magic/explain.md") });
      for (const name of ["https", "runbook-postgres-connections", "set-up-a-project"]) this.emitFile({ type: "asset", fileName: `examples/${name}.md`, source: text(`examples/${name}.md`) });
      this.emitFile({ type: "asset", fileName: "llms-docs.txt", source: all() });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    plainDocs(),
    fresh("_md2magic/fresh.js"),
    found({
      site: SITE,
      name: "Md2Magic",
      picture: "/_md2magic/og.png",
      text: forReaders(path.resolve(import.meta.dirname, "../../README.md")),
      files: "https://github.com/moovendhan-v/Md2Magic/blob/main/",
      pages: [
        // /docs opens the first page.
        ...["", ...DOC_ORDER].map((name) => {
          const text = readFileSync(path.join(DOCS, `${name || DOC_ORDER[0]}.md`), "utf8");
          return { path: name ? `/docs/${name}` : "/docs", title: `${/^# (.+)$/m.exec(text)![1]} · Md2Magic documentation`, text, ...(!name && { same: `/docs/${DOC_ORDER[0]}` }) };
        }),
        { path: "/about", title: "About Md2Magic and who makes it", description: "Md2Magic is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development." },
      ],
    }),
  ],
  // A folder that no product has: it is served without the Worker, at every address.
  build: { assetsDir: "_md2magic/assets", rolldownOptions: { input: ["index.html", "view.html", "shelf.html"].map((f) => path.resolve(import.meta.dirname, f)) } },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
