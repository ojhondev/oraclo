import Link from "next/link";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { ACCESS } from "@/lib/hub/nav";
import { IMG } from "@/lib/hub/demo";
import { PROGRAMS } from "@/lib/hub/programs";
import { AUDIENCES } from "@/lib/hub/audiences";
import { Faq, PlanCards, SectionHead } from "./blocks";
import { Carousel } from "./carousel";
import { HeroTabs } from "./hero-tabs";
import { ProgramStrip } from "./marquee";
import { CadObjection, CloudBand, DrawingBand, FlowSection, MobileBand, PainWall, Testimonials } from "./sections";
import { Screen3D, ScreenAI, ScreenBudget, ScreenDraw, ScreenReport } from "./screens";

/* eslint-disable @next/next/no-img-element */

/** As cinco telas com abas. `light` = sobre fundo claro, com barras escuras. */
export function HeroScreens({ light = false }: { light?: boolean }) {
  return (
    <HeroTabs
      light={light}
      tabs={[
        { label: "Danos com IA", screen: <ScreenAI /> },
        { label: "Nuvem de pontos", screen: <Screen3D /> },
        { label: "Desenho técnico", screen: <ScreenDraw /> },
        { label: "Orçamento", screen: <ScreenBudget /> },
        { label: "Laudo", screen: <ScreenReport /> },
      ]}
    />
  );
}

function Hero() {
  return (
    <section className="relative -mt-[14px] overflow-hidden bg-white pt-[14px]">
      <img src={IMG.celular} alt="" fetchPriority="high" className="absolute top-[clamp(170px,14vw,230px)] left-[clamp(16px,calc(9vw-100px),40px)] hidden h-[clamp(200px,17vw,260px)] w-[clamp(190px,16.5vw,250px)] rotate-[8deg] rounded-[16px] object-cover object-[62%_40%] xl:block" />
      <img src={IMG.arquiteta} alt="" fetchPriority="high" className="absolute top-[70px] right-[clamp(16px,calc(9vw-100px),48px)] hidden h-[clamp(220px,19vw,290px)] w-[clamp(190px,16.5vw,250px)] -rotate-[8deg] rounded-[16px] object-cover object-[50%_18%] xl:block" />
      <div className="hub-wrap">
        <div className="relative mx-auto max-w-[980px] pt-14 text-center sm:pt-[72px]">
          <p className="hub-eyebrow hub-eyebrow-sm">Da foto da fachada ao laudo</p>
          <h1 className="hub-serif hub-h1 mx-auto mt-4 max-w-[9.5em]">IA para engenheiros e arquitetos</h1>
          <p className="mx-auto mt-6 max-w-[44ch] text-balance text-[19px] leading-[1.35] font-medium tracking-[-0.03em] sm:text-[23px]">
            A foto da fachada vira mapa de danos, orçamento e laudo. Com nuvem de pontos, modelo 3D e desenho técnico na mesma plataforma
          </p>
          <Link href={ACCESS.href} className="hub-btn mt-9 border-(--hub-orange)! bg-(--hub-orange)! hover:brightness-95">
            {ACCESS.label}
          </Link>
          <p className="mt-3 text-[15px] font-semibold">Entrada por convite nesta fase</p>
        </div>
        <div className="relative mt-14 sm:mt-16">
          <HeroScreens light />
        </div>
        <p className="py-4 text-center text-[14px] font-semibold sm:pt-5 sm:pb-0">Projeto de exemplo, com medidas e valores ilustrativos</p>
      </div>
      <ProgramStrip programs={PROGRAMS} />
      <div className="h-6 sm:h-10" />
    </section>
  );
}

function Audiences() {
  return (
    <section className="py-20 lg:py-28">
      <SectionHead className="hub-wrap" title="Para quem o HubScan foi feito" text="Do restauro à perícia: a mesma IA, com o documento que cada trabalho pede." />
      <Carousel label="Áreas de atuação">
        {AUDIENCES.map((a) => (
          <li key={a.id} className="w-[min(82vw,400px)] shrink-0 snap-start">
            <Link href={`/para-quem/${a.id}`} className="hub-card group flex h-full flex-col overflow-hidden">
              <span className="relative block aspect-[1/1] overflow-hidden bg-(--hub-mist)">
                <img src={a.img} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ objectPosition: a.pos }} />
                <span className="absolute top-4 left-4 rounded-full bg-(--hub-orange) px-4 py-2 text-[14.5px] font-bold text-white">{a.tag}</span>
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="hub-serif text-[32px] leading-[1.02]">{a.title}</span>
                <span className="mt-3 text-[15.5px] leading-[1.5] font-medium">{a.short}</span>
                <span className="mt-auto flex items-center justify-between pt-7 text-[17px] font-semibold">
                  Saiba mais <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </Carousel>
    </section>
  );
}

/** Como é e como será: a comparação vem logo depois da abertura. */
function Versus() {
  const rows: [string, string, string, boolean?][] = [
    ["Medir a fachada", "Trena, escada, croqui e o que não deu para alcançar", "Uma foto e uma medida real viram fachada em escala"],
    ["Levantar em 3D", "Laser scanner alugado, ou fica sem", "Um vídeo do celular vira nuvem de pontos, em beta"],
    ["Encontrar os danos", "Ampliar foto por foto e torcer para não esquecer nada", "A IA percorre a fachada e aponta. Você confirma", true],
    ["Desenhar os contornos", "Vértice por vértice no CAD", "Um clique na mancha e a IA contorna", true],
    ["Montar o orçamento", "Copiar área por área para a planilha", "A área já chega multiplicada pelo preço da sua tabela"],
    ["Mudou um dano", "Refazer desenho, planilha e texto", "Mapa, orçamento e laudo mudam juntos"],
  ];
  return (
    <section id="antes-e-depois" className="hub-wrap scroll-mt-20 py-20 lg:py-28">
      <SectionHead title="O mesmo laudo, sem redigitar nada" text="Compare como é hoje e como será com o HubScan." />
      <div className="mt-12 grid gap-3 lg:mt-16">
        <div aria-hidden className="hidden grid-cols-[0.62fr_1fr_1.1fr] items-end gap-3 text-[20px] font-semibold tracking-[-0.03em] lg:grid">
          <span />
          <span className="px-7 pb-2 text-(--hub-mute)">Como é hoje</span>
          <span className="px-7 pb-2">Como será com o HubScan</span>
        </div>
        {/* no celular cada cartão gruda no topo e o seguinte sobe por cima, deixando o título à mostra */}
        {rows.map(([a, b, c, ai], i) => (
          <div key={a} style={{ "--i": i } as React.CSSProperties} className="hub-stack grid overflow-hidden rounded-[18px] lg:grid-cols-[0.62fr_1fr_1.1fr] lg:gap-3 lg:overflow-visible lg:rounded-none">
            <h3 className="hub-serif flex items-center bg-(--hub-mist) px-6 pt-5 text-[25px] leading-[1.05] lg:bg-transparent lg:px-0 lg:pt-0 lg:text-[28px]">{a}</h3>
            <p className="flex gap-3.5 bg-(--hub-mist) px-6 py-4 text-[16.5px] leading-[1.4] font-medium text-(--hub-mute) lg:items-center lg:rounded-[18px] lg:px-7 lg:py-6 lg:text-[17.5px]">
              <X aria-hidden className="mt-0.5 size-5 shrink-0 lg:mt-0" strokeWidth={2.4} />
              <span>
                <span className="sr-only">Hoje: </span>
                {b}
              </span>
            </p>
            <p className="hub-on-orange flex gap-3.5 px-6 py-5 text-[17.5px] leading-[1.35] font-bold lg:items-center lg:rounded-[18px] lg:px-7 lg:py-6 lg:text-[19px]">
              <Check aria-hidden className="mt-0.5 size-5 shrink-0 lg:mt-0" strokeWidth={3} />
              <span className="flex-1">
                <span className="sr-only">Com o HubScan: </span>
                {c}
              </span>
              {ai && (
                <span className="flex h-fit shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] text-(--hub-ink)">
                  <Sparkles aria-hidden className="size-3.5" /> IA
                </span>
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export const FAQ: [string, string][] = [
  ["O que a IA faz de verdade?", "Ela sugere danos na fachada, desenha o contorno do que você aponta e encontra janelas parecidas no desenho técnico. Medida, preço e laudo saem de cálculo, não de palpite."],
  ["A IA decide o que é dano?", "Não. Ela sugere e você confirma. Cada item precisa ser aceito por uma pessoa antes de entrar no mapa."],
  ["Preciso de drone ou laser scanner?", "Não. Uma foto de celular e uma medida real criam a vista em escala, e um vídeo gera a nuvem de pontos, em beta. Se você já tem drone ou laser, os arquivos entram direto."],
  ["Dá para usar no celular?", "Sim. Você fotografa, filma para o 3D, marca danos e consulta o projeto pelo navegador do iPhone ou do Android, sem instalar nada."],
  ["O laudo sai assinado?", "O HubScan gera o documento com a sua marca, o seu registro e o campo de responsabilidade técnica. A análise e a assinatura são do profissional responsável."],
  ["De onde vêm os preços do orçamento?", "Da tabela do seu escritório. Os valores que já vêm preenchidos são só um ponto de partida e você troca pelos seus."],
  ["Eu uso Archicad. O HubScan exporta para ele?", "Sim, em DXF, que o Archicad abre ou mescla no projeto. O HubScan não grava o formato próprio .PLN, nem .RVT ou .DWG."],
  ["Preciso trocar o programa que eu uso para projetar?", "Não. O HubScan cuida do diagnóstico e entrega arquivos para o Archicad, AutoCAD, Revit, SketchUp e outros."],
  ["Quando abre para todos?", "Ainda sem data. Nesta fase o acesso é por convite, para acompanhar de perto cada escritório que entra."],
];

export function HubHome() {
  return (
    <>
      <Hero />
      <Versus />
      <FlowSection />
      <MobileBand />
      <CloudBand />
      <DrawingBand />
      <CadObjection />
      <Audiences />
      <PainWall />
      <Testimonials />
      <section id="planos" className="hub-wrap scroll-mt-24 py-20 lg:py-28">
        <SectionHead title="Um plano para cada tamanho de equipe" text="Os preços serão anunciados na abertura. Quem entra por convite agora ajuda a definir o que cada plano traz." />
        <div className="mt-14">
          <PlanCards compact />
        </div>
        <p className="mt-10 text-center">
          <Link href="/planos#comparar" className="hub-link text-[17px]">
            Comparar os planos
          </Link>
        </p>
      </section>
      <section className="hub-wrap grid gap-10 pb-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:pb-28">
        <h2 className="hub-serif hub-h2">Perguntas que sempre aparecem</h2>
        <Faq items={FAQ} />
      </section>
    </>
  );
}
