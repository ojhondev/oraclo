import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronUp, Minus } from "lucide-react";
import { Faq, PageHero, PlanCards } from "@/components/hub/blocks";
import { KeepExploring } from "@/components/hub/sections";
import { COMPARE, PLANS } from "@/lib/hub/plans";
import { ACCESS } from "@/lib/hub/nav";

export const metadata: Metadata = {
  title: "Planos",
  description: "Planos do HubScan para profissionais autônomos, escritórios e instituições. Compare os recursos. Preços anunciados na abertura.",
  alternates: { canonical: "/planos" },
};

const FAQ: [string, string][] = [
  ["Por que ainda não há preço?", "Estamos definindo os planos com os primeiros escritórios convidados. O preço será publicado nesta página antes de qualquer cobrança."],
  ["O convite me obriga a assinar depois?", "Não. Quando a cobrança começar, você decide se continua."],
  ["Todos os planos exportam para o Archicad?", "Sim. O DXF em camadas está previsto em todos."],
  ["Posso mudar de plano?", "A ideia é que sim, sem perder projetos, vistas nem laudos."],
];

const COLS = "grid-cols-[1.5fr_repeat(3,1fr)]";

export default function PlanosPage() {
  return (
    <>
      <PageHero eyebrow="Planos" title={["Planos que crescem", "com o seu escritório."]} text="Nesta fase a entrada é por convite. Os preços serão publicados aqui na abertura." cta={false} />
      <section className="hub-wrap py-16 lg:py-20">
        <PlanCards />
      </section>

      <section id="comparar" className="hub-wrap scroll-mt-20 pb-20 lg:pb-28">
        <div className="hub-scroll relative overflow-x-auto">
          <div className="min-w-[760px]">
            <div className={`grid ${COLS} items-end gap-4 pb-6`}>
              <h2 className="hub-serif hub-h2 self-start">Compare os planos</h2>
              {PLANS.map((p) => (
                <div key={p.id} className="rounded-[16px] bg-(--hub-sand) p-2.5">
                  <p className="hub-on-orange rounded-[9px] px-3 py-2 text-[15px] font-bold">{p.price ?? "Preço na abertura"}</p>
                  <div className="px-2.5 pt-4 pb-2.5">
                    <p className="text-[21px] font-semibold tracking-[-0.035em]">{p.name}</p>
                    <Link href={`${ACCESS.href}?plano=${p.id}`} className="hub-btn hub-btn-sm mt-4 w-full">
                      {ACCESS.label}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            {COMPARE.map((g) => (
              <details key={g.group} open className="group border-t border-(--hub-ink) pb-6">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                  <span className="hub-serif text-[27px] leading-none">{g.group}</span>
                  <ChevronUp aria-hidden className="mr-3 size-5 transition-transform group-[:not([open])]:rotate-180" />
                </summary>
                <div role="table" aria-label={g.group}>
                  {g.rows.map(([name, hint, ...on], i) => (
                    <div key={name} role="row" className={`grid ${COLS} items-center gap-4 rounded-[10px] py-4 pl-5 ${i % 2 ? "" : "bg-(--hub-mist)"}`}>
                      <div role="rowheader">
                        <p className="text-[16px] leading-tight font-semibold">{name}</p>
                        <p className="mt-1 text-[14px] leading-snug text-(--hub-mute)">{hint}</p>
                      </div>
                      {on.map((v, k) => (
                        <div key={k} role="cell" className="grid place-items-center">
                          {v ? <Check aria-hidden className="size-6" /> : <Minus aria-hidden className="size-5 text-(--hub-mute)/50" />}
                          <span className="sr-only">{`${PLANS[k]!.name}: ${v ? "incluído" : "não incluído"}`}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-(--hub-lilac)">
        <div className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-28">
          <h2 className="hub-serif hub-h2">Sobre preço e convite</h2>
          <Faq items={FAQ} />
        </div>
      </section>
      <KeepExploring
        items={[
          { href: "/integracoes", title: "Archicad, CAD e BIM", text: "Como o mapa chega no programa que você usa.", color: "var(--hub-peri)" },
          { href: "/ferramentas", title: "Ferramentas grátis", text: "Calcule prioridade e horas sem criar conta.", color: "var(--hub-green)" },
          { href: "/historias/carmo-da-horta", title: "Um caso completo", text: "Da foto ao orçamento, com dados abertos.", color: "var(--hub-peach)" },
        ]}
      />
    </>
  );
}
