import type { MetadataRoute } from "next";

/** Permite "Adicionar à tela inicial" no celular — abre o HubScan como app, sem a barra do navegador. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HubScan",
    short_name: "HubScan",
    description: "Mapa de danos com IA: diagnóstico, orçamento e laudo de edificações.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#142127",
    theme_color: "#142127",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
