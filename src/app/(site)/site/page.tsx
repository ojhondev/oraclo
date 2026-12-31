import type { Metadata } from "next";
import { HubHome } from "@/components/hub/home";

const title = "IA para Engenheiros e Arquitetos | HubScan";
const description =
  "IA para engenheiros e arquitetos: a foto da fachada vira mapa de danos, orçamento e laudo em PDF. Com nuvem de pontos, modelo 3D e desenho técnico.";

// Servida em "/" para quem não está logado (reescrita em src/proxy.ts).
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/" },
  twitter: { title, description },
};

/** Dados para o Google entender o produto. Sem nota nem preço: ainda não há números reais. */
const app = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "HubScan",
  description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, Windows",
  inLanguage: "pt-BR",
  audience: { "@type": "Audience", audienceType: "Engenheiros e arquitetos" },
};

export default function SitePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app) }} />
      <HubHome />
    </>
  );
}
