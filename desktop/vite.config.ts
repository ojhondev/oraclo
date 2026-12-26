import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// ArchRay Campo: interface offline do motor. Reaproveita o motor do site (../src/lib) pelo alias "@".
const src = fileURLToPath(new URL("../src", import.meta.url));

// modelos do contorno dentro do app (scripts/recursos.mjs --baixar); sem eles, só em desenvolvimento, vêm da internet
const samLocal = existsSync(new URL("./public/modelos/sam/vision_encoder_quantized.onnx", import.meta.url));
const headers = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": samLocal ? "require-corp" : "credentialless" };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // fflate também é usado por ../src/lib/campo: sempre o desta pasta (no GitHub a raiz não tem node_modules)
  resolve: { alias: { "@": src }, dedupe: ["fflate"] },
  define: { __SAM_LOCAL__: JSON.stringify(samLocal) },
  clearScreen: false,
  preview: { headers },
  server: { headers, port: 3031, strictPort: true, fs: { allow: [".", src] } },
  worker: { format: "es" },
  build: { target: "es2022", outDir: "dist", chunkSizeWarningLimit: 2000 },
});
