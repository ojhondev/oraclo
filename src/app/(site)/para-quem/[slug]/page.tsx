import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, FileText } from "lucide-react";
import { AUDIENCES, audienceBy } from "@/lib/hub/audiences";
import { featureBy } from "@/lib/hub/features";
import { Faq, PageHero } from "@/components/hub/blocks";
import { FeatureVisual } from "@/components/hub/feature-visual";
import { Integrations, KeepExploring } from "@/components/hub/sections";

/* eslint-disable @next/next/no-img-element */

export const dynamicParams = false;
export const generateStaticParams = () => AUDIENCES.map((a) => ({ slug: a.id }));

export async function generateMetadata({ params }: PageProps<"/para-quem/[slug]">): Promise<Metadata> {
  const a = audienceBy((await params).slug);
  return a ? { title: `HubScan para ${a.title.toLowerCase()}`, description: a.short, alternates: { canonical: `/para-quem/${a.id}` } } : {};
}

const PANEL: Record<string, string> = { restauro: "prancha", arquitetura: "plana", engenharia: "contorno", inspecao: "prioridade", obra: "orcamento", pericia: "comparar" };

export default async function PublicoPage({ params }: PageProps<"/para-quem/[slug]">) {
  const a = audienceBy((await params).slug);
  if (!a) notFound();
  const others = AUDIENCES.filter((x) => x.id !== a.id).slice(0, 3);
  const ai = featureBy("inteligencia-artificial")!;
  return (
    <>
      <PageHero eyebrow={`HubScan para ${a.title}`} title={a.hero} text={a.lead}>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {a.strip.map((s, i) => (
            <li key={s.label} className={i === 4 ? "hidden lg:block" : undefined}>
              <img src={s.src} alt="" className="aspect-square w-full rounded-[20px] object-cover" style={{ objectPosition: s.pos }} />
              <p className="hub-serif mt-3 text-center text-[19px] tracking-[-0.02em]">{s.label}</p>
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="hub-wrap py-20 lg:py-28">
        <h2 className="hub-serif hub-h2 mx-auto max-w-[20ch] text-center">O que trava o dia e como destrava</h2>
        <ul className="mt-14 grid gap-4 lg:grid-cols-3">
          {a.pains.map(([p, fix]) => (
            <li key={p} className="flex flex-col overflow-hidden rounded-[20px] border border-(--hub-line)">
              <p className="flex-1 p-8 text-[21px] leading-[1.3] font-semibold tracking-[-0.03em]">{p}</p>
              <p className="min-h-[150px] p-8 text-[17px] leading-[1.45] font-medium" style={{ background: a.color }}>
                {fix}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-(--hub-sand)">
        <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <FeatureVisual panel={PANEL[a.id]!} color={a.color} />
          <div>
            <h2 className="hub-sans-h max-w-[16ch]">O que você usa e o que você entrega</h2>
            <div className="mt-9 grid gap-9 sm:grid-cols-2">
              <div>
                <p className="hub-serif text-[24px]">Na plataforma</p>
                <ul className="mt-4 grid gap-3 text-[16px] leading-[1.4] font-medium">
                  {a.does.map((d) => (
                    <li key={d} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-[18px] shrink-0" strokeWidth={2.8} /> {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="hub-serif text-[24px]">Para o cliente</p>
                <ul className="mt-4 grid gap-3 text-[16px] leading-[1.4] font-medium">
                  {a.docs.map((d) => (
                    <li key={d} className="flex gap-3">
                      <FileText aria-hidden className="mt-0.5 size-[18px] shrink-0" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hub-dark bg-(--hub-ink) text-white">
        <div className="hub-wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <div>
            <p className="hub-eyebrow">IA do HubScan</p>
            <h2 className="hub-sans-h mt-5 max-w-[17ch]">Menos contorno, mais diagnóstico</h2>
            <p className="mt-5 max-w-[46ch] text-[17.5px] leading-[1.5] font-medium text-white/90">{ai.lead}</p>
            <Link href="/recursos/inteligencia-artificial" className="hub-btn hub-btn-line mt-9">
              Conhecer a IA
            </Link>
          </div>
          <FeatureVisual panel="contorno" color="var(--hub-violet)" />
        </div>
      </section>

      <Integrations />
      <section className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:pt-28 lg:pb-10">
        <h2 className="hub-serif hub-h2">Perguntas da área</h2>
        <Faq items={a.faq} />
      </section>
      <KeepExploring title="Outras áreas" items={others.map((o) => ({ href: `/para-quem/${o.id}`, title: o.title, text: o.short, color: o.color }))} />
    </>
  );
}
