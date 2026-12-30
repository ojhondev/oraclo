import Link from "next/link";
import { ArrowRight, Check, Quote, Sparkles } from "lucide-react";
import { IMG } from "@/lib/hub/demo";
import { PAINS } from "@/lib/hub/pains";
import { PROGRAMS } from "@/lib/hub/programs";
import { TESTIMONIALS } from "@/lib/hub/testimonials";
import { cn } from "@/lib/utils";
import { AiCards } from "./ai-cards";
import { Sticker } from "./art";
import { HubMark } from "./brand";
import { AppIcon, ProgramMarquee } from "./marquee";
import { PainDeck } from "./pain-deck";
import { PhoneCloud, PhoneFilm, PhoneMap } from "./phones";
import { PointCloud } from "./point-cloud";
import { FacadeDrawing, PanelBudget, PanelCompare, PanelCorners, PanelDetect, PanelDraw, PanelOutline } from "./screens";

/* eslint-disable @next/next/no-img-element */

const archicad = PROGRAMS[0]!;

/** "Eu uso Archicad": a objeção mais comum, respondida cedo na página. */
export function CadObjection() {
  return (
    <section className="bg-(--hub-sand)">
      <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-24">
        <div className="relative">
          <img src={IMG.notebook} alt="Profissional trabalhando em um notebook" loading="lazy" className="aspect-[5/4] w-full rounded-[20px] object-cover object-[40%_50%]" />
          <p aria-hidden className="absolute bottom-[12%] left-4 rounded-full border-[3px] border-(--hub-orange) bg-white px-5 py-3 text-[15.5px] font-semibold sm:left-8 sm:text-[17px]">
            Eu uso Archicad. Funciona?
          </p>
        </div>
        <div>
          <div aria-hidden className="flex items-center">
            <span className="grid size-16 place-items-center rounded-[14px] bg-(--hub-orange) text-white">
              <HubMark className="h-7 [--beam:#142127]" />
            </span>
            <span className="h-[2px] w-6 bg-(--hub-ink)" />
            <span className="grid size-16 place-items-center rounded-[14px] bg-white">
              <AppIcon p={archicad} className="size-9" />
            </span>
          </div>
          <p className="hub-eyebrow mt-8">Archicad, AutoCAD, Revit e outros</p>
          <h2 className="hub-serif hub-h2 mt-4">Funciona. O mapa abre no programa que você já usa.</h2>
          <p className="mt-5 max-w-[48ch] text-[17.5px] leading-[1.5] font-medium">
            O HubScan exporta em DXF, em metros, com a imagem da fachada e uma camada para cada tipo de dano. No Archicad, é só abrir ou mesclar no projeto.
          </p>
          <ul className="mt-6 grid gap-2.5 text-[16px] font-semibold">
            {["Camadas separadas por tipo de dano", "Hachuras, rótulos e legenda", "Escala 1:1, sem redesenhar"].map((t) => (
              <li key={t} className="flex gap-3">
                <Check aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={2.6} /> {t}
              </li>
            ))}
          </ul>
          <Link href="/integracoes" className="hub-btn mt-9">
            Ver como fica em cada programa
          </Link>
        </div>
      </div>
      <div className="overflow-hidden pb-16 lg:pb-20">
        <ProgramMarquee programs={PROGRAMS} />
      </div>
    </section>
  );
}

export function AiSection() {
  return (
    <section className="hub-dark bg-(--hub-ink) text-white">
      <div className="hub-wrap py-20 lg:py-28">
        <AiCards
          href="/recursos/inteligencia-artificial"
          link="Conhecer a IA"
          eyebrow="IA do HubScan"
          title="A IA faz a parte que cansa os seus olhos"
          text="Procurar mancha, contornar vértice, copiar janela. Entregue isso para ela e fique com o que pede experiência: decidir o que o imóvel precisa."
          items={[
            { title: "Acha os danos", text: "A IA percorre a fachada e sugere o que encontrou, com o grau de confiança.", color: "var(--hub-violet)", visual: <PanelDetect /> },
            { title: "Desenha o contorno", text: "Um clique na mancha basta. A área em m² e o custo aparecem junto.", color: "var(--hub-peach)", visual: <PanelOutline /> },
            { title: "Repete as janelas", text: "Indique uma e a IA procura as iguais no desenho técnico.", color: "var(--hub-sky)", visual: <PanelDraw /> },
            { title: "Prepara a comparação", text: "Os danos aceitos hoje viram a base para medir o que mudou na próxima vistoria.", color: "var(--hub-green)", visual: <PanelCompare /> },
          ]}
        />
      </div>
    </section>
  );
}

/** Home: do levantamento ao documento em quatro passos, com a IA no meio. O detalhe fica em /plataforma. */
export function FlowSection() {
  return (
    <section className="hub-dark bg-(--hub-ink) text-white">
      <div className="hub-wrap py-20 lg:py-28">
        <AiCards
          href="/plataforma"
          start={1}
          link="Conhecer a plataforma"
          eyebrow="Do prédio à igreja histórica"
          title="Da calçada ao laudo, com a IA na parte pesada"
          text="Ela procura as manchas e desenha os contornos. Você confere, decide e assina, sem trocar de programa."
          items={[
            { title: "Fotografe", text: "Marque quatro cantos e uma medida real. A foto torta vira fachada em escala.", color: "var(--hub-sky)", visual: <PanelCorners /> },
            { title: "Ache os danos", text: "A IA percorre a fachada e sugere o que encontrou, com o grau de confiança.", color: "var(--hub-violet)", ai: true, visual: <PanelDetect /> },
            { title: "Contorne", text: "Um clique na mancha e o contorno se desenha, já com a área em m² e o custo.", color: "var(--hub-peach)", ai: true, visual: <PanelOutline /> },
            { title: "Entregue", text: "O orçamento, a prancha e o laudo saem do mesmo mapa, com a sua marca.", color: "var(--hub-green)", visual: <PanelBudget /> },
          ]}
        />
      </div>
    </section>
  );
}

function PainCard({ i, className }: { i: number; className?: string }) {
  const tone = ["var(--hub-peach)", "var(--hub-sky)", "var(--hub-lilac)", "var(--hub-green)"];
  const p = PAINS[i]!;
  return (
    <div className={cn("flex flex-col rounded-[20px] bg-white p-7", className)}>
      <p className="flex flex-wrap gap-2 text-[13px] font-semibold">
        <span className="rounded-full px-3 py-1.5" style={{ background: tone[i % 4] }}>
          {p.tag}
        </span>
        {p.ai && (
          <span className="flex items-center gap-1.5 rounded-full bg-(--hub-ink) px-3 py-1.5 text-white">
            <Sparkles aria-hidden className="size-3.5" /> Com IA
          </span>
        )}
      </p>
      <p className="mt-5 text-[20px] leading-[1.3] font-semibold tracking-[-0.025em]">{p.scene}</p>
      <p className="mt-auto flex gap-3 border-t border-(--hub-line) pt-5 text-[16px] leading-[1.45] font-medium">
        <HubMark className="mt-1 h-3.5 shrink-0" />
        <span>{p.fix}</span>
      </p>
    </div>
  );
}

/** Dores do escritório. No celular viram um baralho que passa sozinho. Não são depoimentos. */
export function PainWall() {
  return (
    <section className="overflow-hidden bg-(--hub-sand)">
      <div className="hub-wrap py-20 lg:py-28">
        <div className="relative mx-auto max-w-[820px] text-center">
          <h2 className="hub-serif hub-h2">A rotina do engenheiro ou arquiteto</h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-[17.5px] leading-[1.45] font-medium sm:text-[20px]">Oito cenas de quem faz laudo e o que muda em cada uma com o HubScan.</p>
        </div>
        <div className="mt-10 sm:hidden">
          <PainDeck cards={PAINS.map((p, i) => <PainCard key={p.scene} i={i} className="h-full border border-(--hub-line)" />)} />
        </div>
        <ul className="mt-14 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {PAINS.map((p, i) => (
            <li key={p.scene} className="min-h-[310px]">
              <PainCard i={i} className="h-full" />
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/ferramentas#horas" className="hub-btn hub-btn-ghost">
            Calcular as horas do meu escritório
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Depoimentos: só aparece quando houver falas reais e autorizadas em src/lib/hub/testimonials.ts. */
export function Testimonials() {
  if (!TESTIMONIALS.length) return null;
  return (
    <section className="bg-(--hub-violet)">
      <div className="hub-wrap py-20 lg:py-28">
        <ul className="gap-4 sm:columns-2 lg:columns-3">
          {TESTIMONIALS.map((t) => (
            <li key={t.name} className="mb-4 break-inside-avoid rounded-[20px] bg-white p-7">
              <Quote aria-hidden className="size-5" />
              <blockquote className="mt-4 text-[18px] leading-[1.4] font-semibold">{t.quote}</blockquote>
              <p className="mt-5 text-[15px] font-semibold">
                {t.name}
                <span className="block font-normal text-(--hub-mute)">{t.role}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Integrations() {
  return (
    <section className="overflow-hidden bg-(--hub-peri) py-20">
      <div className="hub-wrap flex flex-wrap items-end justify-between gap-8">
        <div>
          <h2 className="hub-serif hub-h2 max-w-[20ch]">Combina com os programas do seu dia a dia</h2>
          <p className="mt-4 max-w-[56ch] text-[17.5px] leading-[1.45] font-medium">Você exporta em formatos abertos e continua o projeto onde já trabalha.</p>
        </div>
        <Link href="/integracoes" className="hub-btn hub-btn-ghost">
          Ver formatos
        </Link>
      </div>
      <div className="mt-12">
        <ProgramMarquee programs={PROGRAMS} />
      </div>
    </section>
  );
}

/** Faixa lilás: do mapa ao desenho técnico, com o selo do Estúdio Restaura. */
export function DrawingBand() {
  return (
    <section className="relative overflow-hidden bg-(--hub-lilac)">
      <div className="hub-wrap grid items-center gap-12 py-20 lg:min-h-[640px] lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <p className="hub-eyebrow">Desenho técnico na plataforma</p>
          <h2 className="hub-serif hub-h2 mt-5">A foto fica no fundo. O desenho sai na medida.</h2>
          <p className="mt-5 max-w-[44ch] text-[17.5px] leading-[1.5] font-medium">Trace a fachada em escala, insira cotas e deixe a IA sugerir as janelas iguais. No fim, exporte a prancha em PDF ou o DXF com camadas.</p>
          <Link href="/recursos/desenho-tecnico" className="hub-btn mt-9">
            Conhecer o editor
          </Link>
        </div>
        <div aria-hidden className="hub-grid relative aspect-[5/4] rounded-[20px] sm:aspect-[4/3]">
          <FacadeDrawing dims damage box={[-40, 740, 1420, 1245]} className="absolute inset-0 p-4 sm:p-7" />
        </div>
      </div>
      <a href="https://estudiorestaura.com.br" target="_blank" rel="noreferrer" className="relative flex w-fit items-center gap-4 rounded-r-[12px] bg-(--hub-orange) py-3 pr-7 pl-5 text-white lg:absolute lg:bottom-10 lg:left-0">
        <Sticker fill="#dcd4f8" className="size-11" />
        <span className="leading-tight">
          <span className="hub-serif block text-[20px]">Estúdio Restaura</span>
          <span className="text-[15px] font-semibold">usa o HubScan nos próprios projetos</span>
        </span>
      </a>
    </section>
  );
}

const FIELD: [string, string][] = [
  ["Filme", "Caminhe em volta do imóvel. A câmera orienta o ritmo e separa as imagens nítidas."],
  ["Gire em 3D", "O vídeo vira nuvem de pontos e modelo 3D, em beta, para medir na tela."],
  ["Toque no dano", "A IA contorna a mancha ali mesmo, com área e custo, antes de você ir embora."],
];

/** Faixa verde: o HubScan no celular, com três telas. */
export function MobileBand() {
  return (
    <section className="overflow-hidden bg-(--hub-green)">
      <div className="hub-wrap grid items-center gap-14 pt-20 lg:min-h-[760px] lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:pt-0">
        <div className="lg:py-20">
          <p className="hub-eyebrow">HubScan no celular</p>
          <h2 className="hub-serif hub-h2 mt-5">Levantamento 3D com o celular que está no seu bolso</h2>
          <ol className="mt-9 grid gap-5">
            {FIELD.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--hub-ink) text-[15px] font-bold text-white">{i + 1}</span>
                <span>
                  <span className="block text-[20px] font-semibold tracking-[-0.03em]">{t}</span>
                  <span className="mt-1 block max-w-[44ch] text-[16.5px] leading-[1.45] font-medium">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[46ch] text-[15.5px] leading-[1.45] font-medium">Abre no navegador do iPhone e do Android, sem loja de aplicativos. Sem sinal, as fotos esperam na fila e sobem depois.</p>
          <Link href="/recursos/app-no-celular" className="hub-btn mt-8">
            Ver o HubScan no celular
          </Link>
        </div>
        <div className="relative mx-auto h-[500px] w-full max-w-[720px] lg:h-[760px]">
          <PhoneFilm className="absolute top-14 -left-3 z-10 -rotate-6 max-sm:left-1/2 max-sm:-translate-x-[64%] lg:top-24" />
          <PhoneCloud className="absolute top-0 left-1/2 z-20 -translate-x-1/2 max-sm:hidden lg:top-14" />
          <PhoneMap className="absolute top-20 -right-3 z-10 rotate-6 max-sm:right-auto max-sm:left-1/2 max-sm:-translate-x-[22%] lg:top-28" />
        </div>
      </div>
    </section>
  );
}

/** Faixa escura com a nuvem de pontos ocupando a tela inteira. */
export function CloudBand() {
  return (
    <section className="hub-dark relative overflow-hidden bg-[#0d171c] text-white">
      <div className="relative h-[430px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[66%]">
        <PointCloud zoom={1.75} />
        <span className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-white/12 px-4 py-2 text-[13px] font-semibold">Arraste para girar</span>
      </div>
      <div className="hub-wrap pointer-events-none relative pt-6 pb-20 lg:flex lg:min-h-[720px] lg:items-center lg:py-24">
        <div className="pointer-events-auto lg:max-w-[470px]">
          <p className="hub-eyebrow flex items-center gap-3">
            Nuvem de pontos e 3D <span className="rounded-full bg-(--hub-orange) px-2.5 py-1 text-[11px]">Beta</span>
          </p>
          <h2 className="hub-serif hub-h2 mt-5">O imóvel inteiro aberto no seu navegador</h2>
          <p className="mt-5 text-[17.5px] leading-[1.5] font-medium text-white/85">Gire, aproxime e meça a nuvem de pontos sem instalar programa pesado. Três cliques numa parede geram a fachada plana, pronta para a IA procurar danos.</p>
          <ul className="mt-7 grid gap-3 text-[16px] font-semibold">
            {["Nuvem gerada pelo vídeo do celular", "Arquivos LAS, PLY e GLB de laser ou drone", "Escala por um marcador impresso em A4"].map((t) => (
              <li key={t} className="flex gap-3">
                <Check aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={2.6} /> {t}
              </li>
            ))}
          </ul>
          <Link href="/recursos/nuvem-de-pontos-e-3d" className="hub-btn hub-btn-white mt-9">
            Conhecer o 3D
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Lista "antes e com o HubScan" em dois cartões. */
export function BeforeAfter({ before, after, title = "O que muda na prática" }: { before: string[]; after: string[]; title?: string }) {
  const col = (label: string, items: string[], ok: boolean) => (
    <div className={cn("rounded-[20px] p-8 sm:p-10", ok ? "bg-(--hub-ink) text-white" : "bg-(--hub-mist)")}>
      <p className="hub-serif text-[30px] leading-none">{label}</p>
      <ul className="mt-7 grid gap-4 text-[17px] leading-[1.4] font-medium">
        {items.map((t) => (
          <li key={t} className="flex gap-3.5">
            {ok ? <Check aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={2.6} /> : <span aria-hidden className="mt-3 h-[2px] w-4 shrink-0 bg-current" />} {t}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div>
      <h2 className="hub-serif hub-h2 text-center">{title}</h2>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {col("Hoje", before, false)}
        {col("Com o HubScan", after, true)}
      </div>
    </div>
  );
}

/** Três cartões para continuar navegando. */
export function KeepExploring({ items, title = "Continue por aqui" }: { items: { href: string; title: string; text: string; color: string }[]; title?: string }) {
  return (
    <section className="hub-wrap py-20 lg:py-28">
      <h2 className="hub-serif hub-h2">{title}</h2>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {items.map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="group flex h-full min-h-[230px] flex-col rounded-[20px] p-8" style={{ background: x.color }}>
              <span className="hub-serif text-[32px] leading-[1.02]">{x.title}</span>
              <span className="mt-3 text-[16px] leading-[1.45] font-medium">{x.text}</span>
              <span className="mt-auto grid size-11 place-items-center self-end rounded-full bg-(--hub-ink) text-white">
                <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
