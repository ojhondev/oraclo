import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { Faq, PageHero, SectionHead } from "@/components/hub/blocks";
import { ScreenCampo } from "@/components/hub/screens";
import { CAMPO_DOWNLOAD, CAMPO_VERSION } from "@/lib/campo/release";

export const metadata: Metadata = {
  title: "HubScan Campo para Windows",
  description: "O programa para Windows que leva a IA do HubScan para a obra: vista em escala, detecção e contorno de danos no notebook, sem internet.",
  alternates: { canonical: "/campo" },
};

const USES: [string, string, string][] = [
  ["Obra sem sinal", "Subsolo, torre, zona rural ou prédio fechado. O diagnóstico não espera a internet voltar.", "var(--hub-sky)"],
  ["Conferência no local", "Procure os danos ainda na frente da fachada e fotografe de novo o que faltou.", "var(--hub-peach)"],
  ["Fotos no seu notebook", "Tudo fica no computador até você decidir levar o arquivo para a plataforma.", "var(--hub-green)"],
];

const FLOW: [string, string][] = [
  ["Adicione as fotos", "Abra o projeto do imóvel e escolha as fotos das fachadas."],
  ["Marque uma medida", "Quatro cantos e uma medida real transformam a foto em vista em escala."],
  ["Deixe a IA procurar", "Ela sugere os danos e contorna a mancha que você clicar. Você confirma cada um."],
  ["Leve para a plataforma", "Salve um arquivo só e abra no HubScan: fotos, vistas e danos entram no projeto."],
];

const SPLIT: { label: string; items: string[]; color: string }[] = [
  { label: "No notebook, sem internet", items: ["Vista em escala a partir da foto", "Detecção de danos com IA", "Contorno com IA em um clique", "Área medida de cada dano", "Arquivo único com o levantamento"], color: "var(--hub-peach)" },
  { label: "Na plataforma, com internet", items: ["Orçamento com a sua tabela", "Laudo em PDF e prancha", "Desenho técnico e DXF", "Nuvem de pontos e 3D, em beta", "Trabalho em equipe"], color: "var(--hub-lilac)" },
];

const INSTALL: [string, string][] = [
  ["Baixe antes de ir a campo", "O instalador tem cerca de 340 MB, porque a IA vai junto."],
  ["Abra o arquivo baixado", "Se aparecer “O Windows protegeu o computador”, clique em “Mais informações” e em “Executar assim mesmo”. O programa ainda não tem assinatura digital."],
  ["Pode desligar a internet", "Nesta versão de teste, a janela ainda mostra o nome antigo, ArchRay Campo. É o mesmo programa."],
];

const FAQ: [string, string][] = [
  ["Precisa de internet em algum momento?", "Só para baixar o instalador e, depois, para levar o arquivo à plataforma. Foto, escala, detecção e contorno funcionam desligados da rede."],
  ["Qual computador eu preciso?", "Um notebook com Windows 10 ou 11, de 64 bits. Não existe versão para Mac por enquanto."],
  ["O laudo sai pelo programa?", "Não. O programa faz o levantamento e o mapa de danos. O orçamento, o laudo e as pranchas são gerados na plataforma, onde o acesso é por convite nesta fase."],
  ["E se eu importar o mesmo arquivo duas vezes?", "Nada duplica. A plataforma reconhece as vistas que já entraram e atualiza o projeto."],
  ["É igual a usar o HubScan no celular?", "São complementares. No celular você fotografa, filma para o 3D e usa a plataforma pelo navegador. No notebook, a IA trabalha sem conexão."],
];

const Get = ({ className = "" }: { className?: string }) => (
  <div className={className}>
    <a href={CAMPO_DOWNLOAD} className="hub-btn">
      <Download aria-hidden className="size-5" /> Baixar para Windows
    </a>
    <p className="mt-3 text-[14px] font-semibold">Versão de teste {CAMPO_VERSION}, Windows 10 ou 11 de 64 bits</p>
  </div>
);

/** Programa para Windows. Endereço curto de propósito, para digitar no notebook. */
export default function CampoPage() {
  return (
    <>
      <PageHero
        eyebrow="HubScan Campo para Windows"
        title={["A obra não tem sinal.", "A IA funciona assim mesmo."]}
        text="Um programa para o seu notebook que mede a fachada, procura os danos e desenha os contornos sem internet."
        action={<Get className="mt-9" />}
      >
        <div aria-hidden className="overflow-hidden rounded-[20px] bg-(--hub-peach) px-[4%] pt-[5%] lg:px-[9%]">
          <div className="rounded-t-[20px] bg-(--hub-ink) p-2.5 pb-0 sm:p-3.5 sm:pb-0">
            <div className="relative aspect-[1280/652] overflow-hidden rounded-t-[10px] max-sm:aspect-square">
              <ScreenCampo />
            </div>
          </div>
          <div className="-mx-[3%] h-4 rounded-t-[4px] bg-[#73162f] sm:h-5" />
        </div>
        <p className="mt-4 text-center text-[14px] font-medium text-(--hub-mute)">Tela do programa, com um projeto de exemplo</p>
      </PageHero>

      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead title="Para que ele serve" />
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {USES.map(([t, d, c]) => (
            <li key={t} className="rounded-[20px] p-8 md:min-h-[230px]" style={{ background: c }}>
              <h3 className="hub-serif text-[31px] leading-none">{t}</h3>
              <p className="mt-4 text-[17px] leading-[1.45] font-medium">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="hub-dark bg-(--hub-ink) text-white">
        <div className="hub-wrap grid gap-12 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:py-28">
          <h2 className="hub-serif hub-h2 max-w-[13ch]">Da foto ao arquivo pronto, no próprio local</h2>
          <ol className="grid gap-8">
            {FLOW.map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-t border-white/25 pt-7 first:border-0 first:pt-0">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--hub-orange) text-[16px] font-bold">{i + 1}</span>
                <span>
                  <h3 className="text-[23px] leading-tight font-semibold tracking-[-0.035em]">{t}</h3>
                  <p className="mt-2 max-w-[52ch] text-[17px] leading-[1.5] font-medium text-white/85">{d}</p>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="hub-wrap py-20 lg:py-28">
        <SectionHead title="O que fica em cada lugar" text="O programa cuida do levantamento. A plataforma transforma o levantamento em documento." />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {SPLIT.map((s) => (
            <div key={s.label} className="rounded-[20px] p-8 sm:p-10" style={{ background: s.color }}>
              <h3 className="hub-serif text-[30px] leading-[1.05]">{s.label}</h3>
              <ul className="mt-6 text-[17px] font-semibold">
                {s.items.map((t) => (
                  <li key={t} className="border-t border-(--hub-ink)/20 py-3">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="instalar" className="scroll-mt-20 bg-(--hub-sand)">
        <div className="hub-wrap grid gap-12 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:py-24">
          <div>
            <h2 className="hub-serif hub-h2">Como instalar</h2>
            <Get className="mt-8" />
          </div>
          <ol className="grid gap-4">
            {INSTALL.map(([t, d], i) => (
              <li key={t} className="flex gap-5 rounded-[20px] bg-white p-7">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--hub-ink) text-[16px] font-bold text-white">{i + 1}</span>
                <span>
                  <h3 className="text-[21px] leading-tight font-semibold tracking-[-0.03em]">{t}</h3>
                  <p className="mt-2 text-[16.5px] leading-[1.5] font-medium">{d}</p>
                </span>
              </li>
            ))}
            <li className="list-none px-1 pt-2 text-[16.5px] font-medium">
              Já tem acesso?{" "}
              <Link href="/bens/importar" className="hub-link">
                Abra o arquivo na plataforma
              </Link>
            </li>
          </ol>
        </div>
      </section>

      <section className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-28">
        <h2 className="hub-serif hub-h2">Dúvidas sobre o programa</h2>
        <Faq items={FAQ} />
      </section>
    </>
  );
}
