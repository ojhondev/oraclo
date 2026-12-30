import Link from "next/link";
import { ArrowRight, Check, Star } from "lucide-react";
import { ACCESS } from "@/lib/hub/nav";
import { PLANS } from "@/lib/hub/plans";
import { cn } from "@/lib/utils";
import { CONVENTO, FACHADA } from "@/lib/hub/demo";
import { BudgetBars, DamageImage, PanelBudget, PanelCompare, PanelCorners, PanelDetect, PanelFlat, PanelOutline, PanelPriority, PanelReport, PanelSheet, PanelVideo } from "./screens";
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
export function PageHero({ eyebrow, title, text, cta = true, children }: { eyebrow: string; title: [string, string]; text?: string; cta?: boolean; children?: React.ReactNode }) {
  return (
    <section>
      <div className="hub-wrap pt-16 text-center sm:pt-24">
        <p className="hub-eyebrow">{eyebrow}</p>
        <TwoVoice title={title} className="mx-auto mt-5 max-w-[18ch]" />
        {text && <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-[1.4] font-medium sm:text-[21px]">{text}</p>}
        {cta && (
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
      {text && <p className="mx-auto mt-5 max-w-[54ch] text-[17.5px] leading-[1.45] font-medium sm:text-[20px]">{text}</p>}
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
        title="Uma foto vira fachada em escala"
        color="var(--hub-sky)"
        tabs={[
          { label: "Marcar os cantos", text: "Fotografe do chão, marque os quatro cantos e informe uma medida. O HubScan corrige a perspectiva e a lente.", panel: <PanelCorners /> },
          { label: "Medir na imagem", text: "A vista fica plana, com milímetros por pixel e a precisão estimada à mostra. Dá para medir direto na tela.", panel: <PanelFlat /> },
          { label: "Trazer o que já tem", text: "Fotos de celular, vídeo, ortofoto de drone ou modelo 3D. Você começa com o que o imóvel já tem.", panel: <PanelVideo /> },
        ]}
      />
      <FeatureSplit
        id="diagnostico"
        flip
        eyebrow="Diagnosticar"
        title="Aponte o dano e ele já sai medido"
        color="var(--hub-peach)"
        tabs={[
          { label: "Contorno com IA", text: "Clique sobre a mancha. A IA desenha o contorno, e a área em m² aparece junto com o custo do tratamento.", panel: <PanelOutline /> },
          { label: "Detecção automática", text: "A IA percorre a fachada e sugere danos. Você aceita ou rejeita um por um, e nada entra no laudo sem revisão.", panel: <PanelDetect /> },
          { label: "Comparar vistorias", text: "Coloque duas datas da mesma fachada lado a lado e veja o que surgiu, cresceu ou foi tratado.", panel: <PanelCompare /> },
        ]}
      />
      <FeatureSplit
        id="entrega"
        eyebrow="Entregar"
        title="Orçamento e laudo saem do mapa"
        color="var(--hub-sand)"
        tabs={[
          { label: "Orçamento", text: "Cada dano multiplica a medida pelo preço da tabela do seu escritório. Mudou o preço, o total acompanha.", panel: <PanelBudget /> },
          { label: "Prioridade", text: "Gravidade, urgência e tendência viram uma nota só. O cliente entende por onde começar a obra.", panel: <PanelPriority /> },
          { label: "Laudo", text: "Texto editável, vistas, tabela de danos e recomendações num PDF com a marca do seu escritório.", panel: <PanelReport /> },
          { label: "Prancha e DXF", text: "Prancha A3 com legenda e carimbo, e um DXF em metros com uma camada para cada tipo de dano.", panel: <PanelSheet /> },
        ]}
      />
    </div>
  );
}

/** Cartões de plano. Os preços só aparecem quando existirem em src/lib/hub/plans.ts. */
export function PlanCards() {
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
            <p className="mt-8 border-t border-(--hub-line) pt-6 text-[14px] font-medium text-(--hub-mute)">{p.intro}</p>
            <ul className="mt-4 grid gap-3">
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

/** Um caso real de ponta a ponta. */
export function CaseBand() {
  return (
    <section className="bg-(--hub-sand)">
      <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-28">
        <div>
          <p className="hub-eyebrow">Caso com fotos públicas</p>
          <h2 className="hub-serif hub-h2 mt-5">Duas fotos de 2010 viraram um diagnóstico completo</h2>
          <p className="mt-6 max-w-[48ch] text-[17.5px] leading-[1.5] font-medium">
            Montamos o projeto da Igreja e do Convento do Carmo, nos Açores, só com imagens livres da internet: {CONVENTO.length + FACHADA.length} danos marcados, medidos e orçados sem ir a campo.
          </p>
          <Link href="/historias/carmo-da-horta" className="hub-btn hub-btn-ghost mt-9">
            Ver o caso <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="relative">
          <div role="img" aria-label="Fachada do Convento do Carmo com sete danos marcados" className="aspect-[4/3] overflow-hidden rounded-[20px]">
            <DamageImage view="convento" damages={CONVENTO} box={[380, 420, 2900, 2050]} />
          </div>
          <div aria-hidden className="mt-4 rounded-[20px] border border-(--hub-line) bg-white p-6 sm:absolute sm:-bottom-10 sm:-left-12 sm:mt-0 sm:w-[340px]">
            <BudgetBars limit={3} />
          </div>
        </div>
      </div>
    </section>
  );
}
