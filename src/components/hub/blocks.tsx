import Link from "next/link";
import { Check, Star } from "lucide-react";
import { ACCESS } from "@/lib/hub/nav";
import { PLANS } from "@/lib/hub/plans";
import { cn } from "@/lib/utils";
import { PanelBudget, PanelCloud, PanelCompare, PanelCorners, PanelDetect, PanelDraw, PanelFlat, PanelInputs, PanelOutline, PanelPriority, PanelReport, PanelSheet } from "./screens";
import { FeatureSplit } from "./feature-split";

/** Título em duas vozes: primeira linha sem serifa, segunda serifada. */
export function TwoVoice({ title, className, as: H = "h1" }: { title: [string, string]; className?: string; as?: "h1" | "h2" }) {
  return (
    <H className={cn("hub-h1", className)}>
      <span className="block tracking-[-0.055em]">{title[0]}</span>
      <span className="hub-serif block">{title[1]}</span>
    </H>
  );
}

/** Topo das páginas internas: branco e centralizado. O laranja fica para a home e os números. */
export function PageHero({ eyebrow, title, text, cta = true, action, children }: { eyebrow: string; title: [string, string]; text?: string; cta?: boolean; /** Troca o botão de acesso por outra ação. */ action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section>
      <div className="hub-wrap pt-16 text-center sm:pt-24">
        <p className="hub-eyebrow hub-eyebrow-sm">{eyebrow}</p>
        <TwoVoice title={title} className="mx-auto mt-5 max-w-[18ch]" />
        {text && <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-[1.4] font-medium sm:text-[21px]">{text}</p>}
        {action}
        {cta && !action && (
          <>
            <Link href={ACCESS.href} className="hub-btn mt-9">
              {ACCESS.label}
            </Link>
            <p className="mt-3 text-[14px] font-semibold">Entrada por convite nesta fase</p>
          </>
        )}
      </div>
      {children && <div className="hub-wrap mt-14 sm:mt-16">{children}</div>}
    </section>
  );
}

export function SectionHead({ title, text, className }: { title: string; text?: string; className?: string }) {
  return (
    <div className={cn("mx-auto max-w-[860px] text-center", className)}>
      <h2 className="hub-serif hub-h2">{title}</h2>
      {text && <p className="mx-auto mt-5 max-w-[54ch] text-balance text-[17.5px] leading-[1.45] font-medium sm:text-[20px]">{text}</p>}
    </div>
  );
}

/** Os três momentos do trabalho, com as telas. Usado na home e na página da plataforma. */
export function WorkSplits() {
  return (
    <div className="grid gap-24 lg:gap-32">
      <FeatureSplit
        id="levantamento"
        eyebrow="Levantar"
        title="Seu celular vira equipamento de levantamento"
        color="var(--hub-sky)"
        tabs={[
          { label: "Foto da calçada", text: "Fotografe de baixo mesmo. Marque quatro cantos, informe uma medida e o HubScan desfaz a perspectiva.", panel: <PanelCorners /> },
          { label: "Fachada em escala", text: "A mesma foto, agora plana. Meça janelas, vãos e panos de parede direto na tela, com a precisão à mostra.", panel: <PanelFlat /> },
          { label: "Nuvem de pontos", text: "Filme em volta do imóvel e gire o resultado em 3D no navegador. Três cliques na parede geram a vista em escala.", panel: <PanelCloud /> },
          { label: "Drone e laser", text: "Já tem ortofoto, modelo 3D ou nuvem de laser? Tudo entra no mesmo projeto.", panel: <PanelInputs /> },
        ]}
      />
      <FeatureSplit
        id="diagnostico"
        flip
        eyebrow="Diagnosticar"
        title="A IA lê a fachada. Você dá o diagnóstico."
        color="var(--hub-peach)"
        tabs={[
          { label: "Detecção com IA", text: "A IA percorre a fachada e aponta o que encontrou, com o grau de confiança. Você aceita ou rejeita.", panel: <PanelDetect /> },
          { label: "Contorno com IA", text: "Um clique na mancha e o contorno se desenha sozinho. A área e o custo do tratamento aparecem junto.", panel: <PanelOutline /> },
          { label: "Comparar vistorias", text: "Alinhe duas datas da mesma fachada e veja o que surgiu, cresceu ou foi tratado, dano por dano.", panel: <PanelCompare /> },
        ]}
      />
      <FeatureSplit
        id="entrega"
        eyebrow="Entregar"
        title="Do mapa saem o preço, o desenho e o laudo"
        color="var(--hub-sand)"
        tabs={[
          { label: "Orçamento", text: "Cada m² marcado já chega multiplicado pelo preço da sua tabela. Mudou o mapa, mudou o total.", panel: <PanelBudget /> },
          { label: "Prioridade", text: "Gravidade, urgência e tendência viram uma nota só. O cliente entende por onde começar a obra.", panel: <PanelPriority /> },
          { label: "Desenho técnico", text: "Desenhe sobre a fachada em escala, com camadas, cotas e blocos. A IA procura as janelas iguais para você.", panel: <PanelDraw /> },
          { label: "Laudo", text: "Texto editável, vistas, tabela de danos e recomendações num PDF com a marca do seu escritório.", panel: <PanelReport /> },
          { label: "Prancha e DXF", text: "Prancha A3 com legenda e carimbo, e um DXF em metros com uma camada para cada tipo de dano.", panel: <PanelSheet /> },
        ]}
      />
    </div>
  );
}

/** Cartões de plano. `compact` esconde a lista no celular (na home, o detalhe fica em /planos). Os preços só aparecem quando existirem em src/lib/hub/plans.ts. */
export function PlanCards({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
      {PLANS.map((p) => (
        <li key={p.id} className={cn("flex flex-col rounded-[20px] border bg-white", p.featured ? "border-(--hub-ink)" : "border-(--hub-line) lg:mt-[38px]")}>
          {p.featured && (
            <p className="flex h-[38px] items-center justify-center gap-2 rounded-t-[18px] bg-(--hub-ink) text-[14.5px] font-semibold text-white">
              <Star className="size-3.5 fill-current" /> Para a maioria dos escritórios
            </p>
          )}
          <div className="flex flex-1 flex-col p-7 sm:p-8">
            <h3 className="text-[27px] tracking-[-0.04em]">{p.name}</h3>
            <p className="mt-2 text-[15.5px] leading-6 font-medium lg:min-h-12">{p.for}</p>
            <p className="hub-serif mt-7 text-[34px] leading-none">{p.price ?? "Preço na abertura"}</p>
            <Link href={`${ACCESS.href}?plano=${p.id}`} className={cn("hub-btn mt-7 w-full", !p.featured && "hub-btn-ghost")}>
              {ACCESS.label}
            </Link>
            <p className={cn("mt-8 border-t border-(--hub-line) pt-6 text-[14px] font-medium text-(--hub-mute)", compact && "max-lg:hidden")}>{p.intro}</p>
            <ul className={cn("mt-4 grid gap-3", compact && "max-lg:hidden")}>
              {p.items.map((it) => (
                <li key={it} className="flex gap-3 text-[15px] leading-6 font-medium">
                  <Check className="mt-1 size-4 shrink-0" /> {it}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="border-t border-(--hub-ink)">
      {items.map(([q, a]) => (
        <details key={q} className="group border-b border-(--hub-line)">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[19px] leading-snug font-semibold tracking-[-0.025em] sm:text-[21px] [&::-webkit-details-marker]:hidden">
            {q}
            <span aria-hidden className="relative size-5 shrink-0 before:absolute before:top-[9px] before:left-0 before:h-[2px] before:w-5 before:bg-current after:absolute after:top-0 after:left-[9px] after:h-5 after:w-[2px] after:bg-current after:transition-transform group-open:after:scale-y-0" />
          </summary>
          <p className="max-w-[68ch] pb-7 text-[16.5px] leading-7">{a}</p>
        </details>
      ))}
    </div>
  );
}

