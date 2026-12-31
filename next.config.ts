import type { NextConfig } from "next";

// App interno autenticado: tudo é dinâmico por natureza, então Cache Components
// fica desligado (opcional no Next 16) e as telas renderizam a cada request.
// Isolamento de origem (SharedArrayBuffer) para o "Contorno IA" usar várias threads no WASM.
// Vale para o app todo porque a navegação do Next não recarrega o documento ao abrir o editor.
// `credentialless` mantém as imagens do Blob carregando sem CORP.
const isolation = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
];

const nextConfig: NextConfig = {
  // endereços do site antigo (ArchRay) que mudaram no HubScan
  async redirects() {
    return [
      { source: "/recursos", destination: "/plataforma", permanent: false },
      { source: "/tecnologia", destination: "/plataforma", permanent: false },
      { source: "/empresas", destination: "/para-quem", permanent: false },
      { source: "/empresa", destination: "/sobre", permanent: false },
      { source: "/compromissos", destination: "/plataforma#confianca", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: isolation },
      { source: "/ort/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
