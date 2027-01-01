import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { aboutPage, forReaders, found } from "@md2magic/core/found";
import { fresh } from "@md2magic/core/fresh";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    fresh(),
    found({
      site: "https://md2video.cybertechmind.com",
      name: "md2video",
      picture: "/og.png",
      text: forReaders("README.md"),
      files: "https://github.com/moovendhan-v/Md2Magic/blob/main/apps/md2video/",
      pages: [aboutPage("md2video")],
    }),
    // The guide is also there for AI, at /llms.txt.
    { name: "guide", generateBundle() { this.emitFile({ type: "asset", fileName: "llms.txt", source: readFileSync("docs/guide.md", "utf8") }); } },
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 4860 },
});
