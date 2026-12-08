import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// ArchRay Campo: interface offline do motor. Reaproveita o motor do site (../src/lib) pelo alias "@".
const src = fileURLToPath(new URL("../src", import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": src } },
  clearScreen: false,
  server: { port: 3031, strictPort: true, fs: { allow: [".", src] } },
  worker: { format: "es" },
  build: { target: "es2022", outDir: "dist", chunkSizeWarningLimit: 2000 },
});
