import Link from "next/link";
import { ArrowRight, Check, Quote } from "lucide-react";
import { IMG } from "@/lib/hub/demo";
import { PAINS } from "@/lib/hub/pains";
import { PROGRAMS } from "@/lib/hub/programs";
import { TESTIMONIALS } from "@/lib/hub/testimonials";
import { cn } from "@/lib/utils";
import { AiCards } from "./ai-cards";
import { Elevation, Phone, Squiggle, Sticker } from "./art";
import { HubMark } from "./brand";
import { AppIcon, ProgramMarquee } from "./marquee";
import { PanelCompare, PanelDetect, PanelOutline, PanelPriority } from "./screens";

/* eslint-disable @next/next/no-img-element */

const archicad = PROGRAMS[0]!;

/** "Eu uso Archicad": a objeção mais comum, respondida cedo na página. */
export function CadObjection() {
  return (
    <section className="bg-(--hub-sand)">
      <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-24">
        <div className="relative">
          <img src={IMG.cad} alt="Tela de computador com o desenho de uma fachada em CAD" loading="lazy" className="aspect-[5/4] w-full rounded-[20px] object-cover object-[80%_50%]" />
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
    </section>
  );
}

export function AiSection() {
  return (
    <section className="hub-dark bg-(--hub-ink) text-white">
      <div className="hub-wrap py-20 lg:py-28">
        <AiCards
          href="/recursos/inteligencia-artificial"
          items={[
            { title: "Contorno em um clique", text: "Aponte a mancha. O contorno e a área em m² aparecem juntos.", color: "var(--hub-violet)", visual: <PanelOutline /> },
            { title: "Primeira leitura", text: "A IA percorre a fachada e sugere danos. Você aceita ou rejeita.", color: "var(--hub-sky)", visual: <PanelDetect /> },
            { title: "O que mudou", text: "Duas vistorias alinhadas, com a situação de cada dano.", color: "var(--hub-green)", visual: <PanelCompare /> },
            { title: "Por onde começar", text: "Gravidade, urgência e tendência viram uma lista de prioridades.", color: "var(--hub-peach)", visual: <PanelPriority /> },
          ]}
        />
      </div>
    </section>
  );
}

/** Dores do escritório em mural. Não são depoimentos: não têm nome, cargo nem foto. */
export function PainWall({ limit }: { limit?: number }) {
  const tone = ["var(--hub-peach)", "var(--hub-sky)", "var(--hub-lilac)", "var(--hub-green)"];
  return (
    <section className="bg-(--hub-sand)">
      <div className="hub-wrap py-20 lg:py-28">
        <div className="relative mx-auto max-w-[820px] text-center">
          <Squiggle className="absolute -top-6 -left-24 hidden w-[150px] xl:block" />
          <h2 className="hub-serif hub-h2">Reconhece alguma dessas cenas?</h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-[17.5px] leading-[1.45] font-medium sm:text-[20px]">É o trabalho entre a vistoria e o laudo que consome a semana. Foi para isso que o HubScan nasceu.</p>
        </div>
        <ul className="mt-14 gap-4 sm:columns-2 lg:columns-3">
          {PAINS.slice(0, limit).map((p, i) => (
            <li key={p.scene} className="mb-4 break-inside-avoid rounded-[20px] bg-white p-7">
              <span className="rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: tone[i % 4] }}>
                {p.tag}
              </span>
              <p className="mt-5 text-[19px] leading-[1.35] font-semibold tracking-[-0.025em]">{p.scene}</p>
              <p className="mt-5 flex gap-3 border-t border-(--hub-line) pt-5 text-[15.5px] leading-[1.45]">
                <HubMark className="mt-1 h-3.5" />
                <span>{p.fix}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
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
          <p className="hub-eyebrow">Para restauro</p>
          <h2 className="hub-serif hub-h2 mt-5">Do mapa de danos ao desenho técnico</h2>
          <p className="mt-5 max-w-[44ch] text-[17.5px] leading-[1.5] font-medium">A vista em escala abre no editor de desenho do HubScan. Trace linhas, insira cotas e leve a fachada para o CAD em DXF.</p>
          <Link href="/para-quem/restauro" className="hub-btn mt-9">
            HubScan para restauro
          </Link>
        </div>
        <div aria-hidden className="relative rounded-[20px] bg-white p-6 sm:p-10">
          <Elevation layers />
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

/** Faixa verde: o HubScan no celular. */
export function MobileBand() {
  return (
    <section className="overflow-hidden bg-(--hub-green)">
      <div className="hub-wrap grid gap-10 lg:h-[460px] lg:grid-cols-2">
        <div className="relative order-2 h-[380px] lg:order-1 lg:h-auto">
          <Phone className="absolute top-0 left-1/2 -translate-x-1/2 rotate-[-14deg] lg:top-10 lg:left-[46%]" />
        </div>
        <div className="order-1 pt-16 lg:order-2 lg:self-center lg:pt-0">
          <h2 className="hub-sans-h">Vistoria com o celular na mão</h2>
          <p className="mt-5 max-w-[42ch] text-[17.5px] leading-[1.5] font-medium">Fotografe, marque danos e confira medidas em pé, na frente da fachada. Sem sinal, as fotos ficam na fila e sobem depois.</p>
          <ul className="mt-7 flex flex-wrap gap-2 text-[14.5px] font-semibold">
            {["Abre no navegador", "iPhone e Android", "Atalho na tela inicial"].map((t) => (
              <li key={t} className="rounded-full bg-white px-4 py-2.5">
                {t}
              </li>
            ))}
          </ul>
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
