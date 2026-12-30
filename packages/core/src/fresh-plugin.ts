import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Puts fresh.js beside the page, as a file with a name that stays: `<script src="/fresh.js">`. */
export function fresh(fileName = "fresh.js"): Plugin {
  const source = () => readFileSync(new URL("./fresh.js", import.meta.url), "utf8");
  return {
    name: "fresh",
    generateBundle() { this.emitFile({ type: "asset", fileName, source: source() }); },
    configureServer(server) {
      server.middlewares.use(`/${fileName}`, (_, res) => { res.setHeader("content-type", "text/javascript"); res.end(source()); });
    },
  };
}
