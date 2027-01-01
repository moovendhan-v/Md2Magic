import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { aboutPage, forReaders, found, pageOf } from "@md2magic/core/found";
import { fresh } from "@md2magic/core/fresh";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { NEED } from "./src/lib/need.ts";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    fresh(),
    found({
      site: "https://md2api.cybertechmind.com",
      name: "md2api",
      picture: "/og.png",
      text: forReaders("README.md"),
      files: "https://github.com/moovendhan-v/Md2Magic/blob/main/apps/md2api/",
      pages: [
        pageOf(NEED),
        { path: "/docs", title: "Documentation · md2api", text: readFileSync("docs/guide.md", "utf8"), from: ["docs/guide.md"] },
        aboutPage("md2api"),
      ],
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { chunkSizeWarningLimit: 2000 },
  server: { port: 4850 },
});
