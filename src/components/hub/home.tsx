import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Sparkles, X } from "lucide-react";
import { ACCESS } from "@/lib/hub/nav";
import { IMG } from "@/lib/hub/demo";
import { AUDIENCES } from "@/lib/hub/audiences";
import { Faq, PlanCards, SectionHead, WorkSplits } from "./blocks";
import { Carousel } from "./carousel";
import { HeroTabs } from "./hero-tabs";
import { FacadeAccordion } from "./facade-accordion";
import { PointCloud } from "./point-cloud";
import { AiSection, CadObjection, CloudBand, DrawingBand, Integrations, MobileBand, PainWall, Testimonials } from "./sections";
import { CoverPage, DamageImage, FacadeDrawing, Screen3D, ScreenAI, ScreenBudget, ScreenDraw, ScreenReport } from "./screens";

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
    <section className="relative -mt-[14px] overflow-hidden hub-on-orange pt-[14px]">
      <img src={IMG.celular} alt="" fetchPriority="high" className="absolute top-[250px] -left-16 hidden h-[260px] w-[250px] rotate-[8deg] rounded-[16px] object-cover object-[50%_40%] xl:block min-[1700px]:left-10" />
      <img src={IMG.arquiteta} alt="" fetchPriority="high" className="absolute top-[78px] -right-14 hidden h-[290px] w-[250px] -rotate-[8deg] rounded-[16px] object-cover object-[50%_18%] xl:block min-[1700px]:right-12" />
      <div className="hub-wrap">
        <div className="mx-auto max-w-[980px] pt-14 text-center sm:pt-[72px]">
          <p className="hub-eyebrow hub-eyebrow-sm">IA para diagnóstico de edificações</p>
          <h1 className="hub-serif hub-h1 mt-4">A IA que transforma a foto da fachada em mapa de danos e laudo</h1>
          <p className="mx-auto mt-6 max-w-[44ch] text-[19px] leading-[1.35] font-medium tracking-[-0.03em] sm:text-[23px]">
            Com nuvem de pontos, modelo 3D, desenho técnico e orçamento na mesma plataforma, no computador e no celular
          </p>
          <Link href={ACCESS.href} className="hub-btn mt-9">
            {ACCESS.label}
          </Link>
          <p className="mt-3 text-[15px] font-semibold">Entrada por convite nesta fase</p>
        </div>
        <div className="mt-14 sm:mt-16">
          <HeroScreens />
        </div>
        <p className="py-4 text-center text-[14px] font-semibold sm:pt-5 sm:pb-0">Projeto de exemplo, com medidas e valores ilustrativos</p>
      </div>
      <div className="h-0 sm:h-14" />
    </section>
  );
}

/** A mesma fachada em cinco estados: tudo o que mora dentro da plataforma. */
function OneFacade() {
  return (
    <section className="overflow-hidden bg-(--hub-sand) py-20 lg:py-28">
      <SectionHead className="hub-wrap mb-12 lg:mb-16" title="Uma fachada. Tudo dentro da mesma plataforma." text="Foto, 3D, mapa de danos, desenho e laudo deixam de morar em cinco programas diferentes." />
      <div className="lg:mx-auto lg:w-[min(100%-2*clamp(20px,5vw,96px),1560px)]">
        <FacadeAccordion
          items={[
            { label: "Foto", title: "Comece pelo celular", text: "Uma foto da calçada ou um vídeo em volta do imóvel.", bg: "#33403f", visual: <img src={IMG.matrizFoto} alt="" loading="lazy" className="size-full object-cover object-[44%_50%]" /> },
            { label: "Mapa com IA", title: "A IA aponta os danos", text: "Cada mancha com contorno, área, prioridade e custo. Você confirma.", bg: "#142127", visual: <DamageImage box={[40, 200, 1270, 1750]} /> },
            { label: "Nuvem de pontos", title: "O imóvel em 3D", text: "Gire, meça e gere vistas em escala no navegador. Em beta.", bg: "#0d171c", visual: <PointCloud drag={false} zoom={1.9} /> },
            { label: "Desenho técnico", title: "A fachada na medida", text: "Camadas, cotas e blocos, com IA para achar as janelas iguais.", bg: "#fbfcfc", visual: <div className="hub-grid size-full p-5 pt-16 pb-6"><FacadeDrawing dims weight={1.2} /></div> },
            { label: "Laudo", title: "O documento montado", text: "PDF com a sua marca, prancha e DXF, todos com os mesmos números.", bg: "var(--hub-peri)", visual: <div className="grid size-full place-items-center pb-14"><CoverPage className="w-[290px]" /></div> },
          ]}
        />
      </div>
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

function Start() {
  const c: [string, string, string, string, string][] = [
    ["Veja o que a IA faz", "Como ela sugere, contorna e repete, e onde a decisão continua sendo sua.", "/recursos/inteligencia-artificial", "Conhecer a IA", "var(--hub-sky)"],
    ["Siga o passo a passo", "A documentação mostra cada tela, do cadastro do imóvel ao laudo pronto.", "/docs", "Ler a documentação", "var(--hub-lilac)"],
    ["Converse com quem usa", "O HubScan é usado no dia a dia do Estúdio Restaura. Quem responde conhece a obra.", ACCESS.href, "Falar com a gente", "var(--hub-green)"],
  ];
  return (
    <section className="hub-dark relative overflow-hidden bg-(--hub-ink)">
      <img src={IMG.equipe} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_30%] opacity-45" />
      <div className="hub-wrap relative grid gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:pt-14 lg:pb-28">
        <div className="text-white">
          <h2 className="hub-serif hub-h2 max-w-[13ch]">Comece sem mudar tudo de uma vez</h2>
        </div>
        <ul className="grid gap-4">
          {c.map(([t, d, href, l, bg]) => (
            <li key={t}>
              <Link href={href} style={{ background: bg }} className="group block rounded-[14px] p-6 text-(--hub-ink)">
                <h3 className="text-[26px] leading-tight tracking-[-0.045em]">{t}</h3>
                <p className="mt-2 max-w-[52ch] text-[15.5px] leading-[1.45] font-semibold">{d}</p>
                <span className="mt-5 flex items-center justify-between text-[15px] font-bold">
                  {l} <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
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
        {rows.map(([a, b, c, ai]) => (
          <div key={a} className="grid overflow-hidden rounded-[18px] lg:grid-cols-[0.62fr_1fr_1.1fr] lg:gap-3 lg:overflow-visible lg:rounded-none">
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
      <OneFacade />
      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead className="mb-16 lg:mb-24" title="Da calçada ao laudo, sem trocar de programa" text="Levantar, diagnosticar e entregar passam a acontecer no mesmo projeto, com a IA adiantando o trabalho repetitivo." />
        <WorkSplits />
      </section>
      <AiSection />
      <MobileBand />
      <CloudBand />
      <CadObjection />
      <Audiences />
      <PainWall />
      <Testimonials />
      <Integrations />
      <DrawingBand />
      <Start />
      <section id="planos" className="hub-wrap scroll-mt-24 py-20 lg:py-28">
        <SectionHead title="Um plano para cada tamanho de equipe" text="Os preços serão anunciados na abertura. Quem entra por convite agora ajuda a definir o que cada plano traz." />
        <div className="mt-14">
          <PlanCards />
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
