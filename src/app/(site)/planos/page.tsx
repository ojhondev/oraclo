import type { Metadata } from "next";
import { Faq, PageHero, PlanCards } from "@/components/hub/blocks";

export const metadata: Metadata = {
  title: "Planos",
  description: "Planos do HubScan para profissionais autônomos, escritórios e instituições. Preços anunciados na abertura.",
  alternates: { canonical: "/planos" },
};

const FAQ: [string, string][] = [
  ["Por que ainda não há preço?", "Estamos definindo os planos com os primeiros escritórios convidados. O preço será publicado nesta página antes de qualquer cobrança."],
  ["O convite me obriga a assinar depois?", "Não. Quando a cobrança começar, você decide se continua."],
  ["Posso mudar de plano?", "A ideia é que sim, sem perder projetos, vistas nem laudos."],
];

export default function PlanosPage() {
  return (
    <>
      <PageHero eyebrow="Planos" title="Do profissional sozinho ao acervo inteiro" text="Nesta fase a entrada é por convite. Os preços serão publicados aqui na abertura." cta={false} />
      <section className="hub-wrap py-20 lg:py-24">
        <PlanCards />
      </section>
      <section className="border-t border-(--hub-fog)">
        <div className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-28">
          <h2 className="hub-serif hub-h2">Sobre preço e convite</h2>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}
