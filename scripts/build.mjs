/** Builds main.js, with the pages in it. Obsidian only downloads main.js, manifest.json and styles.css. */
import esbuild from "esbuild";

await esbuild.build({
  entryPoints: ["src/main.ts"], bundle: true, outfile: "main.js", format: "cjs", target: "es2022", platform: "browser", logLevel: "info", minifySyntax: true,
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
  loader: { ".page.js": "text", ".css": "text", ".svg": "text" },
});
