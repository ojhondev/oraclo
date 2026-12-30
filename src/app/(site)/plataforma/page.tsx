import type { Metadata } from "next";
import Link from "next/link";
import { FEATURES } from "@/lib/hub/features";
import { PageHero, SectionHead, WorkSplits } from "@/components/hub/blocks";
import { HeroScreens } from "@/components/hub/home";
import { AiSection, CloudBand, DrawingBand, Integrations, MobileBand } from "@/components/hub/sections";

export const metadata: Metadata = {
  title: "Plataforma",
  description: "Como o HubScan funciona: IA que sugere e contorna danos, nuvem de pontos e 3D pelo celular, desenho técnico, orçamento, laudo e DXF.",
  alternates: { canonical: "/plataforma" },
};

const MORE: [string, string, string][] = [
  ["Equipe com papéis", "Quem administra, quem edita, quem só captura e quem só consulta.", "var(--hub-sky)"],
  ["Laudo editável", "Cada texto tem um ponto de partida e você muda o que quiser antes de gerar o PDF.", "var(--hub-sand)"],
  ["Agenda de vistorias", "Marque a próxima visita e veja na lista o que está perto ou atrasado.", "var(--hub-green)"],
  ["Precisão à mostra", "Áreas e comprimentos vêm com a margem de erro da vista em que foram medidos.", "var(--hub-lilac)"],
  ["Origem registrada", "Cada dano guarda como nasceu: à mão, com contorno da IA ou por detecção.", "var(--hub-peach)"],
  ["Seus dados são seus", "Usar danos validados para treinar a IA depende de autorização, desligada por padrão.", "var(--hub-violet)"],
];

export default function PlataformaPage() {
  return (
    <>
      <PageHero eyebrow="Plataforma" title={["Um projeto por imóvel,", "do começo ao laudo."]} text="A IA lê a fachada, e o 3D, o desenho, o orçamento e o laudo ficam ligados. Mudou um, os outros acompanham.">
        <div className="rounded-[20px] bg-(--hub-peri) px-[5%] pt-6">
          <HeroScreens light />
        </div>
      </PageHero>
      <section className="hub-wrap py-20 lg:py-28">
        <WorkSplits />
      </section>
      <AiSection />
      <MobileBand />
      <CloudBand />
      <section id="confianca" className="hub-wrap scroll-mt-20 py-20 lg:py-28">
        <SectionHead title="E o que sustenta o dia a dia" />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MORE.map(([t, d, c]) => (
            <li key={t} className="min-h-[190px] rounded-[20px] p-8" style={{ background: c }}>
              <h3 className="hub-serif text-[29px] leading-none">{t}</h3>
              <p className="mt-3.5 text-[16.5px] leading-[1.45] font-medium">{d}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-14 flex flex-wrap justify-center gap-2.5">
          {FEATURES.map((f) => (
            <li key={f.slug}>
              <Link href={`/recursos/${f.slug}`} className="hub-chip">
                {f.menu}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Integrations />
      <DrawingBand />
    </>
  );
}
