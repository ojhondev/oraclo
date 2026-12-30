import type { Metadata } from "next";
import { IMG } from "@/lib/hub/demo";
import { PageHero, SectionHead } from "@/components/hub/blocks";

export const metadata: Metadata = {
  title: "Sobre",
  description: "O HubScan nasceu dentro do Estúdio Restaura, escritório de arquitetura e restauro, para resolver o diagnóstico de fachadas.",
  alternates: { canonical: "/sobre" },
};

const BELIEFS: [string, string][] = [
  ["Medir antes de afirmar", "Nenhum número aparece sem uma escala e um método por trás."],
  ["Mostrar a incerteza", "Precisão e confiança ficam ao lado do resultado."],
  ["A decisão é humana", "A ferramenta propõe. O profissional valida e responde pelo laudo."],
  ["Construir o que falta", "Quando a ferramenta certa não existe, nós fazemos."],
];

export default function SobrePage() {
  return (
    <>
      <PageHero eyebrow="Sobre" title={["Feito dentro de um", "escritório de restauro."]} text="O HubScan começou como ferramenta interna do Estúdio Restaura. Agora a mesma IA abre as portas para outros escritórios.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.casario} alt="Casario colonial colorido em um centro histórico brasileiro" className="aspect-[4/3] w-full rounded-[20px] object-cover object-[50%_55%] sm:aspect-[21/9]" />
      </PageHero>
      <section className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-[0.8fr_1fr] lg:gap-24 lg:py-28">
        <div className="rounded-[20px] bg-(--hub-sky) p-[8%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.campo} alt="Jhonatan Ribeiro com capacete de obra dentro de uma igreja" loading="lazy" className="aspect-square w-full rounded-[14px] object-cover" />
        </div>
        <div>
          <p className="hub-eyebrow">Quem está por trás</p>
          <h2 className="hub-serif hub-h2 mt-5">Da obra para o código</h2>
          <div className="mt-6 grid max-w-[58ch] gap-4 text-[17.5px] leading-[1.6]">
            <p>O HubScan foi criado por Jhonatan Ribeiro, desenvolvedor e analista de sistemas, junto ao Estúdio Restaura.</p>
            <p>O problema era conhecido: medir a fachada, desenhar cada dano, somar áreas numa planilha, montar o orçamento em outra e escrever o laudo por último. Qualquer mudança voltava ao começo.</p>
            <p>A plataforma juntou essas etapas num projeto só. Ela mede, sugere e organiza. A decisão continua com o profissional responsável.</p>
          </div>
        </div>
      </section>
      <section className="bg-(--hub-sand)">
        <div className="hub-wrap py-20 lg:py-28">
          <SectionHead title="No que a gente acredita" />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2">
            {BELIEFS.map(([t, d]) => (
              <li key={t} className="rounded-[20px] bg-white p-8 sm:p-10">
                <h3 className="hub-serif text-[32px] leading-none">{t}</h3>
                <p className="mt-4 max-w-[40ch] text-[17px] leading-[1.5] font-medium">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
