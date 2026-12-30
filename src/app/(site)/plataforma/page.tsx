import type { Metadata } from "next";
import Link from "next/link";
import { CONVENTO } from "@/lib/hub/demo";
import { DamageImage } from "@/components/hub/screens";
import { PageHero, SectionHead, WorkSplits } from "@/components/hub/blocks";
import { Trust } from "@/components/hub/home";

export const metadata: Metadata = {
  title: "Plataforma",
  description: "Como o HubScan funciona: vista em escala a partir de foto, mapa de danos com IA, orçamento, prioridade, laudo, prancha e DXF.",
  alternates: { canonical: "/plataforma" },
};

const MORE: [string, string][] = [
  ["Celular em campo", "Fotos e danos direto no telefone. Sem sinal, as fotos esperam na fila e sobem depois."],
  ["Equipe com papéis", "Quem administra, quem edita, quem só captura e quem só consulta."],
  ["Tabela de preços", "O preço de cada tratamento é do seu escritório, em m², metro ou unidade."],
  ["Laudo editável", "Cada texto tem um ponto de partida e você muda o que quiser antes de gerar o PDF."],
  ["Agenda de vistorias", "Marque a próxima visita e veja na lista o que está perto ou atrasado."],
  ["Desenho técnico", "Leve a vista para o editor de desenho do próprio HubScan e exporte em DXF."],
  ["Modelo 3D, em beta", "Abra modelos GLB e PLY no navegador e meça a partir de uma medida real."],
  ["Seus dados são seus", "Usar danos validados para treinar a IA depende de autorização, desligada por padrão."],
];

export default function PlataformaPage() {
  return (
    <>
      <PageHero eyebrow="Plataforma" title="Um projeto por imóvel, do começo ao laudo" text="Foto, medida, dano, preço e texto ficam ligados. Mudou um, os outros acompanham.">
        <div role="img" aria-label="Convento do Carmo com danos marcados na fachada" className="aspect-[4/3] overflow-hidden rounded-[20px]">
          <DamageImage view="convento" damages={CONVENTO} box={[1300, 560, 1700, 1275]} />
        </div>
      </PageHero>
      <section className="hub-wrap py-20 lg:py-28">
        <WorkSplits />
      </section>
      <Trust />
      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead title="E o que sustenta o dia a dia" />
        <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {MORE.map(([t, d]) => (
            <li key={t} className="border-t-[3px] border-(--hub-ink) pt-5">
              <h3 className="text-[21px] leading-tight font-semibold tracking-[-0.035em]">{t}</h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.5]">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-16 text-center text-[17px] font-medium">
          Quer ver cada tela com calma? <Link href="/docs" className="hub-link">Leia a documentação</Link>
        </p>
      </section>
    </>
  );
}
