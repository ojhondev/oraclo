import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/hub/blocks";
import { GutCalculator, HoursCalculator } from "./calculators";

export const metadata: Metadata = {
  title: "Ferramentas grátis",
  description: "Calculadora de prioridade (matriz GUT), calculadora de horas gastas em laudos e marcador de escala para imprimir. Sem criar conta.",
  alternates: { canonical: "/ferramentas" },
};

export default function FerramentasPage() {
  return (
    <>
      <PageHero eyebrow="Ferramentas grátis" title={["Use agora.", "Sem criar conta."]} text="Três ajudas rápidas para quem faz vistoria e laudo." cta={false} />
      <section id="gut" className="hub-wrap scroll-mt-20 py-16 lg:py-20">
        <h2 className="hub-serif hub-h2">Calculadora de prioridade</h2>
        <p className="mt-4 max-w-[62ch] text-[17.5px] leading-[1.5] font-medium">A matriz GUT multiplica gravidade, urgência e tendência. É a mesma conta que o HubScan faz em cada dano.</p>
        <div className="mt-10">
          <GutCalculator />
        </div>
      </section>
      <section id="horas" className="scroll-mt-20 bg-(--hub-sand)">
        <div className="hub-wrap py-20 lg:py-24">
          <h2 className="hub-serif hub-h2">Calculadora de horas</h2>
          <p className="mt-4 max-w-[62ch] text-[17.5px] leading-[1.5] font-medium">Quanto tempo do seu ano vai para contornar, somar e montar documento?</p>
          <div className="mt-10">
            <HoursCalculator />
          </div>
        </div>
      </section>
      <section className="bg-(--hub-lilac)">
        <div className="hub-wrap grid items-center gap-8 py-20 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="hub-serif hub-h2">Marcador de escala para imprimir</h2>
            <p className="mt-4 max-w-[56ch] text-[17.5px] leading-[1.5] font-medium">Uma folha A4 para prender na fachada durante a gravação. Ela dá a referência de tamanho ao modelo 3D.</p>
          </div>
          <Link href="/marcador" className="hub-btn">
            Abrir o marcador
          </Link>
        </div>
      </section>
    </>
  );
}
