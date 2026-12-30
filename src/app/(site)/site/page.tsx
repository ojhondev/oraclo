import type { Metadata } from "next";
import { HubHome } from "@/components/hub/home";

const title = "HubScan | Vistoria, mapa de danos e laudo num só lugar";
const description =
  "Plataforma para arquitetos e engenheiros que diagnosticam fachadas: vista em escala a partir de foto, mapa de danos com IA, orçamento do tratamento e laudo em PDF.";

// Servida em "/" para quem não está logado (reescrita em src/proxy.ts).
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/" },
  twitter: { title, description },
};

export default function SitePage() {
  return <HubHome />;
}
