import { fileURLToPath } from "node:url";
import { fresh } from "@md2magic/core/fresh";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss(), fresh()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // The part that reads SQL is one large file. It is only loaded for SQL.
  build: { chunkSizeWarningLimit: 20_000 },
  server: { port: 4840 },
});
