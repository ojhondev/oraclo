import Link from "next/link";
import { ArrowRight, ArrowUpRight, Minus, Plus } from "lucide-react";
import { ACCESS } from "@/lib/hub/nav";
import { IMG } from "@/lib/hub/demo";
import { AUDIENCES } from "@/lib/hub/audiences";
import { CaseBand, Faq, PlanCards, SectionHead, WorkSplits } from "./blocks";
import { Carousel } from "./carousel";
import { HeroTabs } from "./hero-tabs";
import { ScreenBudget, ScreenMap, ScreenProject, ScreenReport, ScreenScale } from "./screens";

/* eslint-disable @next/next/no-img-element */

function Hero() {
  return (
    <section className="relative -mt-[14px] overflow-hidden bg-(--hub-orange) pt-[14px]">
      <img src={IMG.tablet} alt="" fetchPriority="high" className="absolute top-[250px] -left-16 hidden h-[250px] w-[250px] rotate-[8deg] rounded-[16px] object-cover object-[62%_50%] xl:block min-[1700px]:left-10" />
      <img src={IMG.campo} alt="" fetchPriority="high" className="absolute top-[78px] -right-14 hidden h-[290px] w-[240px] -rotate-[8deg] rounded-[16px] object-cover xl:block min-[1700px]:right-12" />
      <div className="hub-wrap">
        <div className="mx-auto max-w-[980px] pt-14 text-center sm:pt-[72px]">
          <p className="hub-eyebrow flex flex-wrap justify-center gap-x-8 gap-y-1">
            <span>Feito por quem faz restauro</span>
            <span>Roda no navegador</span>
          </p>
          <h1 className="hub-serif hub-h1 mt-4">Vistoria, mapa de danos e laudo num só lugar.</h1>
          <p className="mx-auto mt-6 max-w-[36ch] text-[19px] leading-[1.35] font-medium tracking-[-0.03em] sm:text-[24px]">
            A plataforma para arquitetos e engenheiros que diagnosticam fachadas e edificações
          </p>
          <Link href={ACCESS.href} className="hub-btn mt-9">
            {ACCESS.label}
          </Link>
          <p className="mt-3 text-[14px] font-semibold">Entrada por convite nesta fase</p>
        </div>
        <div className="mt-14 sm:mt-16">
          <HeroTabs
            tabs={[
              { label: "Projeto", screen: <ScreenProject /> },
              { label: "Vista em escala", screen: <ScreenScale /> },
              { label: "Mapa de danos", screen: <ScreenMap /> },
              { label: "Orçamento", screen: <ScreenBudget /> },
              { label: "Laudo", screen: <ScreenReport /> },
            ]}
          />
        </div>
      </div>
      <div className="h-0 sm:h-14" />
    </section>
  );
}

const TRUST: [string, string][] = [
  ["Revisão obrigatória", "Sugestão da IA não vira dano sozinha. Um profissional aceita, ajusta ou rejeita."],
  ["Origem registrada", "Cada dano guarda como nasceu: à mão, com contorno da IA ou por detecção."],
  ["Precisão à mostra", "Áreas e comprimentos vêm com a margem de erro da vista em que foram medidos."],
  ["Dito no laudo", "O documento informa quantos danos tiveram apoio da IA e que todos foram revisados."],
];

export function Trust() {
  return (
    <section id="confianca" className="hub-dark scroll-mt-20 bg-(--hub-ink) text-white">
      <div className="hub-wrap grid items-center gap-14 py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-28">
        <div>
          <p className="hub-eyebrow">IA no HubScan</p>
          <h2 className="hub-sans-h mt-5 max-w-[18ch]">A IA adianta o trabalho. Quem assina é você.</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {TRUST.map(([t, d]) => (
              <li key={t} className="rounded-[10px] border border-white/25 p-6">
                <h3 className="hub-serif hub-h3">{t}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.45] font-medium text-white/85">{d}</p>
              </li>
            ))}
          </ul>
        </div>
        <img src={IMG.tablet} alt="Arquiteta confere um mapa de danos no tablet" loading="lazy" className="aspect-[5/4] w-full rounded-[20px] object-cover lg:aspect-[4/5] lg:max-h-[620px]" />
      </div>
    </section>
  );
}

function Facts() {
  const f: [string, string][] = [
    ["22", "tipos de dano prontos na biblioteca, com tratamento e preço de partida"],
    ["3", "documentos do mesmo mapa: laudo, prancha A3 e desenho em DXF"],
    ["0", "programas para instalar. Você abre no navegador, no computador ou no celular"],
  ];
  return (
    <section className="bg-(--hub-orange)">
      <div className="hub-wrap py-16 text-center sm:py-20">
        <h2 className="hub-serif hub-h2">Pronto para o próximo imóvel</h2>
        <dl className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {f.map(([n, l]) => (
            <div key={l} className="flex flex-col-reverse gap-2">
              <dt className="mx-auto max-w-[30ch] text-[16.5px] leading-[1.4] font-semibold">{l}</dt>
              <dd className="hub-serif text-[clamp(56px,5.6vw,88px)] leading-none">{n}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Audiences() {
  return (
    <section className="py-20 lg:py-28">
      <SectionHead className="hub-wrap" title="Para quem responde pelo diagnóstico" text="Do escritório de restauro à perícia: o mesmo mapa, com o documento que cada trabalho pede." />
      <Carousel label="Áreas de atuação">
        {AUDIENCES.map((a) => (
          <li key={a.id} className="w-[min(82vw,400px)] shrink-0 snap-start">
            <Link href={`/para-quem#${a.id}`} className="hub-card group flex h-full flex-col overflow-hidden">
              <span className="relative block aspect-[1/1] overflow-hidden bg-(--hub-mist)">
                <img src={a.img} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ objectPosition: a.pos }} />
                <span className="absolute top-4 left-4 rounded-full bg-(--hub-orange) px-4 py-2 text-[14px] font-semibold">{a.tag}</span>
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="hub-serif text-[32px] leading-[1.02]">{a.title}</span>
                <span className="mt-3 text-[15.5px] leading-[1.5] font-medium">{a.short}</span>
                <ArrowRight aria-hidden className="mt-auto size-5 self-end transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </Carousel>
    </section>
  );
}

function Formats() {
  const f: [string, string][] = [
    ["JPG", "Foto do celular"],
    ["MP4", "Vídeo da fachada"],
    ["PDF", "Laudo e prancha"],
    ["DXF", "Desenho em CAD"],
    ["GLB", "Modelo 3D"],
    ["LAS", "Nuvem de pontos"],
  ];
  return (
    <section className="bg-(--hub-sky)">
      <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <h2 className="hub-serif hub-h2">Conversa com o que o seu escritório já usa</h2>
          <p className="mt-5 max-w-[44ch] text-[17.5px] leading-[1.5] font-medium">
            Entra foto e vídeo de celular. Sai arquivo que abre no CAD, na impressora e no e-mail do cliente.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {f.map(([e, l]) => (
            <li key={e} className="rounded-[20px] bg-white p-6">
              <span className="block text-[34px] leading-none font-extrabold tracking-[-0.06em] sm:text-[40px]">{e}</span>
              <span className="mt-3 block text-[14px] font-semibold text-(--hub-mute)">{l}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Start() {
  const c: [string, string, string, string][] = [
    ["Veja um caso completo", "Da foto em perspectiva ao orçamento, com cada dano marcado na fachada.", "/historias/carmo-da-horta", "Abrir o caso"],
    ["Siga o passo a passo", "A documentação mostra cada tela, do cadastro do imóvel ao laudo pronto.", "/docs", "Ler a documentação"],
    ["Converse com quem usa", "O HubScan é usado no dia a dia do Estúdio Restaura. Quem responde conhece a obra.", ACCESS.href, "Falar com a gente"],
  ];
  return (
    <section className="hub-dark relative overflow-hidden bg-(--hub-ink)">
      <img src={IMG.escritorio} alt="" loading="lazy" className="absolute inset-0 size-full -scale-x-100 object-cover object-[100%_0%] opacity-60 lg:object-[50%_0%]" />
      <div className="hub-wrap relative grid gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:pt-14 lg:pb-28">
        <div className="text-white">
          <h2 className="hub-serif hub-h2 max-w-[13ch]">Comece sem mudar tudo de uma vez</h2>
          <p className="mt-5 max-w-[38ch] text-[17.5px] leading-[1.5] font-medium">Leve um imóvel só, com as fotos que você já tem, e compare com o jeito de hoje.</p>
        </div>
        <ul className="grid gap-4">
          {c.map(([t, d, href, l]) => (
            <li key={t}>
              <Link href={href} className="group block rounded-[14px] bg-(--hub-orange) p-6 text-(--hub-ink) transition-colors hover:bg-white">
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

function Versus() {
  const rows: [string, string, string][] = [
    ["Medir a fachada", "Trena, escada e croqui", "Uma foto e uma medida de referência"],
    ["Desenhar os danos", "Contorno ponto a ponto no CAD", "Um clique, com ajuste à mão"],
    ["Somar as áreas", "Planilha preenchida à parte", "Calculadas junto com o contorno"],
    ["Montar o orçamento", "Copiar quantidades para outra planilha", "Medida × preço da sua tabela, na hora"],
    ["Mudou um dano", "Refazer desenho, planilha e texto", "Mapa, orçamento e laudo mudam juntos"],
    ["Voltar um ano depois", "Procurar as fotos antigas", "Duas vistorias alinhadas lado a lado"],
  ];
  return (
    <section className="hub-wrap py-20 lg:py-28">
      <SectionHead title="O mesmo laudo, sem redigitar nada" />
      <div className="mt-12 overflow-hidden rounded-[20px] border border-(--hub-line)">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="text-[16px] sm:text-[20px]">
              <th scope="col" className="hidden w-[26%] p-5 sm:table-cell sm:p-7">
                <span className="sr-only">Etapa</span>
              </th>
              <th scope="col" className="w-1/2 p-5 font-semibold tracking-[-0.03em] sm:w-[37%] sm:p-7">Arquivos separados</th>
              <th scope="col" className="bg-(--hub-peach) p-5 font-extrabold tracking-[-0.045em] sm:p-7">HubScan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c]) => (
              <tr key={a} className="border-t border-(--hub-line) align-top text-[14.5px] leading-[1.45] font-medium sm:text-[16.5px]">
                <th scope="row" className="hidden p-5 font-semibold sm:table-cell sm:p-7">{a}</th>
                <td className="p-5 text-(--hub-mute) sm:p-7">
                  <span className="mb-1.5 block text-[13px] font-semibold text-(--hub-ink) sm:hidden">{a}</span>
                  <span className="flex gap-3">
                    <Minus aria-hidden className="mt-1 hidden size-4 shrink-0 sm:block" /> {b}
                  </span>
                </td>
                <td className="bg-(--hub-peach) p-5 sm:p-7">
                  <span className="flex gap-3 font-semibold">
                    <Plus aria-hidden className="mt-1 hidden size-4 shrink-0 sm:block" strokeWidth={3} /> {c}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export const FAQ: [string, string][] = [
  ["Preciso de drone ou laser scanner?", "Não. Uma foto de celular e uma medida real bastam para criar uma vista em escala. Se você já tem ortofoto de drone, ela entra direto."],
  ["O laudo sai assinado?", "O HubScan gera o documento com a sua marca, o seu registro e o campo de responsabilidade técnica. A análise e a assinatura são do profissional responsável."],
  ["A IA decide o que é dano?", "Não. Ela contorna o que você aponta e sugere o que encontrou na fachada. Cada item precisa ser aceito por uma pessoa antes de entrar no mapa."],
  ["De onde vêm os preços do orçamento?", "Da tabela do seu escritório. Os valores que já vêm preenchidos são só um ponto de partida e você troca pelos seus."],
  ["Consigo abrir o mapa no CAD?", "Sim. O DXF sai em metros, com a imagem da fachada e uma camada para cada tipo de dano."],
  ["Quando abre para todos?", "Ainda sem data. Nesta fase o acesso é por convite, para acompanhar de perto cada escritório que entra."],
];

export function HubHome() {
  return (
    <>
      <Hero />
      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead className="mb-16 lg:mb-24" title="Tudo o que acontece entre a vistoria e o laudo" />
        <WorkSplits />
      </section>
      <CaseBand />
      <Trust />
      <Facts />
      <Audiences />
      <Formats />
      <Versus />
      <Start />
      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead title="Um plano para cada tamanho de equipe" text="Os preços serão anunciados na abertura. Quem entra por convite agora ajuda a definir o que cada plano traz." />
        <div className="mt-14">
          <PlanCards />
        </div>
      </section>
      <section className="border-t border-(--hub-fog)">
        <div className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-28">
          <h2 className="hub-serif hub-h2">Perguntas que sempre aparecem</h2>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}
