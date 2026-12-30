import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fresh } from "@md2magic/core/fresh";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    fresh(),
    // The guide is also there for AI, at /llms.txt.
    { name: "guide", generateBundle() { this.emitFile({ type: "asset", fileName: "llms.txt", source: readFileSync("docs/guide.md", "utf8") }); } },
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 4860 },
});
