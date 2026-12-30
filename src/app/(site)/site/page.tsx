import type { Metadata } from "next";
import { HubHome } from "@/components/hub/home";

const title = "HubScan | IA que transforma a foto da fachada em mapa de danos e laudo";
const description =
  "Plataforma com IA para arquitetos e engenheiros: mapa de danos, nuvem de pontos e 3D pelo celular, desenho técnico, orçamento e laudo em PDF.";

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
