import type { Metadata } from "next";
import { Faq, PageHero } from "@/components/hub/blocks";
import { HubMark } from "@/components/hub/brand";
import { AppIcon } from "@/components/hub/marquee";
import { KeepExploring } from "@/components/hub/sections";
import { Shot } from "@/components/hub/shot";
import { EXPORTS, IMPORTS, PROGRAMS } from "@/lib/hub/programs";

export const metadata: Metadata = {
  title: "Archicad, AutoCAD, Revit e formatos",
  description: "O HubScan exporta em DXF para Archicad, AutoCAD, Revit, SketchUp e outros, com uma camada por tipo de dano. Veja formatos e passos.",
  alternates: { canonical: "/integracoes" },
};

const FAQ: [string, string][] = [
  ["O HubScan exporta em .PLN, o formato do Archicad?", "Não. O .PLN é um formato próprio do Archicad. Exportamos em DXF, que o Archicad abre como projeto novo ou mescla no projeto aberto."],
  ["E em .RVT ou .DWG?", "Também não. O Revit e o AutoCAD leem DXF, então o caminho é o mesmo: exportar em DXF e importar ou vincular."],
  ["A imagem da fachada vai junto?", "Vai. O download é um pacote com o DXF e a imagem. Deixe os dois na mesma pasta para o programa encontrar a imagem."],
  ["O desenho chega em escala?", "Sim, em metros e na escala 1:1. Se o programa perguntar a unidade na importação, escolha metros."],
  ["Os danos viram objetos BIM?", "Não. Chegam como linhas, hachuras e textos em camadas, prontos para servir de base ao projeto."],
  ["Existe uma conexão automática entre os programas?", "Ainda não. A passagem é por arquivo."],
];

export default function IntegracoesPage() {
  const float = [
    ["left-[4%] top-[14%]", 0],
    ["right-[4%] top-[12%]", 1],
    ["left-[4%] bottom-[16%]", 2],
    ["right-[5%] bottom-[12%]", 3],
      ] as const;
  return (
    <>
      <PageHero eyebrow="Integrações e formatos" title={["Use o HubScan.", "Continue no seu CAD."]} text="O mapa de danos abre no Archicad, no AutoCAD, no Revit e em outros programas, com cada tipo de dano na sua camada.">
        <div aria-hidden className="relative overflow-hidden rounded-[20px] bg-(--hub-peri) px-[8%] pt-[9%] lg:px-[17%]">
          {float.map(([pos, i]) => (
            <span key={i} className={`absolute z-10 hidden size-[92px] place-items-center rounded-full bg-white lg:grid ${pos}`}>
              <AppIcon p={PROGRAMS[i]!} className="size-11" />
            </span>
          ))}
          <div className="mx-auto max-w-[820px] rounded-t-[14px] bg-white p-5 sm:p-8">
            <div className="flex items-center gap-3 border-b border-(--hub-line) pb-4 text-[14px] font-semibold">
              <HubMark className="h-4" /> mapa-de-danos.dxf
            </div>
            <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_190px]">
              <div className="relative aspect-[720/615] overflow-hidden rounded-[10px]">
                <Shot name="mapa" outline k={0.95} align="center" />
              </div>
              <ul className="hidden content-start gap-2.5 text-[13px] font-semibold sm:grid">
                <li className="text-(--hub-mute)">Camadas</li>
                {[
                  ["BIO", "#1f9d6b"],
                  ["PRB", "#ff7a1a"],
                  ["SUJ", "#7c5cf0"],
                  ["RÓTULOS", "#142127"],
                  ["LEGENDA", "#142127"],
                ].map(([l, c]) => (
                  <li key={l} className="flex items-center gap-2.5 rounded-[8px] bg-(--hub-mist) px-3 py-2">
                    <span className="size-3 rounded-[3px]" style={{ background: c }} /> {l}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </PageHero>

      <section className="hub-wrap py-20 lg:py-28">
        <h2 className="hub-serif hub-h2 text-center">Como levar para cada programa</h2>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMS.map((p) => (
            <li key={p.id} className="rounded-[20px] border border-(--hub-line) p-7">
              <div className="flex items-center justify-between">
                <AppIcon p={p} className="size-11" />
                <span className="rounded-full bg-(--hub-mist) px-3.5 py-1.5 text-[13.5px] font-bold">{p.file}</span>
              </div>
              <h3 className="mt-6 text-[23px] font-semibold tracking-[-0.04em]">{p.name}</h3>
              <p className="mt-2 text-[16px] leading-[1.45]">{p.how}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-[14px] text-(--hub-mute)">Menus e opções mudam conforme a versão e a licença do programa.</p>
      </section>

      <section className="bg-(--hub-sand)">
        <div className="hub-wrap py-20 lg:py-28">
          <h2 className="hub-serif hub-h2">O que sai do HubScan</h2>
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {EXPORTS.map(([f, t, d]) => (
              <li key={f} className="grid grid-cols-[96px_1fr] gap-5 rounded-[20px] bg-white p-7 sm:grid-cols-[130px_1fr] sm:p-9">
                <span className="text-[34px] leading-none font-extrabold tracking-[-0.06em] sm:text-[44px]">{f}</span>
                <span>
                  <span className="block text-[20px] font-semibold tracking-[-0.03em]">{t}</span>
                  <span className="mt-2 block text-[16px] leading-[1.45]">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-(--hub-sky)">
        <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <div>
            <h2 className="hub-serif hub-h2">E o que entra</h2>
            <dl className="mt-9 border-t border-(--hub-ink)">
              {IMPORTS.map(([f, d]) => (
                <div key={f} className="grid gap-1 border-b border-(--hub-ink)/25 py-4 sm:grid-cols-[1fr_1.4fr]">
                  <dt className="text-[17px] font-semibold">{f}</dt>
                  <dd className="text-[16.5px]">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div aria-hidden className="-rotate-2">
            <div className="relative aspect-[1000/754] overflow-hidden rounded-[10px]">
              <Shot name="prancha" align="center" />
            </div>
          </div>
        </div>
      </section>

      <section className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:pt-28 lg:pb-10">
        <h2 className="hub-serif hub-h2">Sim, mas e o meu programa?</h2>
        <div>
          <Faq items={FAQ} />
          <p className="mt-6 text-[14px] text-(--hub-mute)">Nomes e marcas de programas pertencem aos seus donos e não indicam parceria.</p>
        </div>
      </section>
      <KeepExploring
        items={[
          { href: "/recursos/laudo-e-pranchas", title: "Laudo e pranchas", text: "Os documentos que saem do mesmo mapa.", color: "var(--hub-lilac)" },
          { href: "/recursos/vista-em-escala", title: "Vista em escala", text: "De onde vem a medida que chega no seu CAD.", color: "var(--hub-green)" },
          { href: "/planos", title: "Planos", text: "O que cada plano traz.", color: "var(--hub-peach)" },
        ]}
      />
    </>
  );
}
